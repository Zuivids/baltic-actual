package com.balticactual.shop.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.text.Collator;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Omniva parcel terminals, read from Omniva's public location list and kept in memory.
 * The list is refreshed once a day; if Omniva cannot be reached the last good list stays in use.
 */
@Service
public class OmnivaTerminalService {

    public record Terminal(String id, String name, String country, String region, String address) {
        /** What is stored on the order, so it stays readable even if the terminal later closes. */
        public String label() {
            return Stream.of(name, address, country).filter(s -> !s.isBlank()).collect(Collectors.joining(", "));
        }
    }

    private static final Logger log = LoggerFactory.getLogger(OmnivaTerminalService.class);
    private static final Set<String> COUNTRIES = Set.of("EE", "LV", "LT");
    private static final String PARCEL_TERMINAL = "0"; // "1" is a post office
    private static final Duration MAX_AGE = Duration.ofHours(24);
    private static final Duration RETRY_AFTER_FAILURE = Duration.ofMinutes(1);

    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();
    private final ObjectMapper json;
    private final URI source;

    private volatile Map<String, Terminal> terminals = Map.of();
    private volatile Instant nextRefresh = Instant.EPOCH;

    public OmnivaTerminalService(ObjectMapper json,
                                 @Value("${app.shipping.omniva-locations-url}") String source) {
        this.json = json;
        this.source = URI.create(source);
    }

    /** All terminals, sorted by country, region and name. */
    public List<Terminal> list() {
        return List.copyOf(current().values());
    }

    /** The terminal with this id, or null if Omniva does not list it. */
    public Terminal find(String id) {
        return current().get(id);
    }

    private Map<String, Terminal> current() {
        if (terminals.isEmpty()) {
            refreshIfDue();
        }
        Map<String, Terminal> result = terminals;
        if (result.isEmpty()) {
            throw new TerminalsUnavailableException();
        }
        return result;
    }

    @Scheduled(fixedDelay = 60_000)
    public synchronized void refreshIfDue() {
        if (Instant.now().isBefore(nextRefresh)) {
            return;
        }
        try {
            HttpRequest request = HttpRequest.newBuilder(source).timeout(Duration.ofSeconds(20)).build();
            HttpResponse<byte[]> response = http.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() != 200) {
                throw new IOException("HTTP " + response.statusCode());
            }
            Map<String, Terminal> fresh = parse(json.readTree(response.body()));
            if (fresh.isEmpty()) {
                throw new IOException("no terminals in the response");
            }
            terminals = fresh;
            nextRefresh = Instant.now().plus(MAX_AGE);
            log.info("Loaded {} Omniva parcel terminals", fresh.size());
        } catch (IOException e) {
            nextRefresh = Instant.now().plus(RETRY_AFTER_FAILURE);
            log.warn("Could not load Omniva terminals: {}", e.toString());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static Map<String, Terminal> parse(JsonNode root) {
        List<Terminal> list = new ArrayList<>();
        for (JsonNode n : root) {
            String id = text(n, "ZIP");
            String name = text(n, "NAME");
            String country = text(n, "A0_NAME");
            if (!PARCEL_TERMINAL.equals(text(n, "TYPE")) || !COUNTRIES.contains(country)
                    || id.isEmpty() || name.isEmpty()) {
                continue;
            }
            String region = firstNonBlank(text(n, "A1_NAME"), text(n, "A2_NAME"));
            String street = (text(n, "A5_NAME") + " " + text(n, "A7_NAME")).trim();
            String town = firstNonBlank(text(n, "A3_NAME"), text(n, "A2_NAME"));
            String address = Stream.of(street, town).filter(s -> !s.isBlank()).collect(Collectors.joining(", "));
            list.add(new Terminal(id, name, country, region, address));
        }
        Collator alphabetical = Collator.getInstance(Locale.ROOT); // so that Ā sorts next to A, not after Z
        list.sort(Comparator.comparing(Terminal::country)
                .thenComparing(Terminal::region, alphabetical)
                .thenComparing(Terminal::name, alphabetical));
        Map<String, Terminal> byId = new LinkedHashMap<>();
        list.forEach(t -> byId.put(t.id(), t));
        return java.util.Collections.unmodifiableMap(byId);
    }

    /** Omniva marks some missing values with the text "NULL". */
    private static String text(JsonNode node, String field) {
        String value = node.path(field).asText("").trim();
        return value.equals("NULL") ? "" : value;
    }

    private static String firstNonBlank(String a, String b) {
        return a.isBlank() ? b : a;
    }
}
