package com.balticactual.shop.service;

import com.balticactual.shop.domain.*;
import com.balticactual.shop.dto.*;
import com.balticactual.shop.payment.PaymentProvider;
import com.balticactual.shop.repo.PaymentRepository;
import com.balticactual.shop.repo.ProductRepository;
import com.balticactual.shop.repo.ShopOrderRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * All order rules live here. Key guarantees:
 *  - prices and stock always come from the database, never from the browser;
 *  - stock is taken with an atomic UPDATE, so overselling is impossible even under load;
 *  - any failure rolls the whole checkout back, including the stock that was taken;
 *  - payment results are idempotent: a repeated "paid" message changes nothing.
 */
@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final Pattern UUID_PATTERN =
            Pattern.compile("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$");
    private static final int MAX_LINE_QTY = 20;
    private static final Pattern ORDER_NUMBER =
            Pattern.compile("^(?:BA-?)?0*([0-9]{1,15})$", Pattern.CASE_INSENSITIVE);
    /** Payment states are only ever set by the payment flow, never by hand. */
    private static final Map<OrderStatus, Set<OrderStatus>> ADMIN_TRANSITIONS = Map.of(
            OrderStatus.PAID, Set.of(OrderStatus.SHIPPED),
            OrderStatus.SHIPPED, Set.of(OrderStatus.DELIVERED, OrderStatus.PAID),
            OrderStatus.DELIVERED, Set.of(OrderStatus.SHIPPED));

    private final ProductRepository products;
    private final ShopOrderRepository orders;
    private final PaymentRepository payments;
    private final ObjectProvider<PaymentProvider> paymentProvider;
    private final OmnivaTerminalService terminals;
    private final int omnivaShippingCents;
    private final Duration paymentTimeout;

    public OrderService(ProductRepository products,
                        ShopOrderRepository orders,
                        PaymentRepository payments,
                        ObjectProvider<PaymentProvider> paymentProvider,
                        OmnivaTerminalService terminals,
                        @Value("${app.shipping.omniva-terminal-cents}") int omnivaShippingCents,
                        @Value("${app.orders.payment-timeout-minutes}") long paymentTimeoutMinutes) {
        this.products = products;
        this.orders = orders;
        this.payments = payments;
        this.paymentProvider = paymentProvider;
        this.terminals = terminals;
        this.omnivaShippingCents = omnivaShippingCents;
        this.paymentTimeout = Duration.ofMinutes(paymentTimeoutMinutes);
    }

    // ---------------------------------------------------------------- quote

    /** Prices the cart from the database and flags problems; never fails on bad items. */
    @Transactional(readOnly = true)
    public QuoteResponse quote(List<CartItemRequest> items) {
        Map<String, Integer> wanted = merge(items);
        Map<String, Product> found = new TreeMap<>();
        products.findBySlugInAndActiveTrue(wanted.keySet()).forEach(p -> found.put(p.getSlug(), p));

        List<QuoteResponse.Line> lines = new ArrayList<>();
        int subtotal = 0;
        boolean ok = true;
        for (Map.Entry<String, Integer> e : wanted.entrySet()) {
            Product p = found.get(e.getKey());
            int qty = e.getValue();
            if (p == null || p.getStock() <= 0) {
                lines.add(new QuoteResponse.Line(e.getKey(), p == null ? e.getKey() : p.getName(),
                        p == null ? null : p.getImageUrl(), p == null ? 0 : p.getPriceCents(),
                        qty, 0, 0, "UNAVAILABLE"));
                ok = false;
                continue;
            }
            int max = Math.min(p.getStock(), MAX_LINE_QTY);
            String problem = qty > p.getStock() ? "NOT_ENOUGH_STOCK" : null;
            int lineTotal = Math.multiplyExact(p.getPriceCents(), qty);
            lines.add(new QuoteResponse.Line(p.getSlug(), p.getName(), p.getImageUrl(),
                    p.getPriceCents(), qty, lineTotal, max, problem));
            if (problem != null) ok = false;
            subtotal = Math.addExact(subtotal, lineTotal);
        }
        int shipping = lines.isEmpty() ? 0 : omnivaShippingCents;
        return new QuoteResponse(lines, subtotal, shipping, Math.addExact(subtotal, shipping), "EUR",
                ok && !lines.isEmpty());
    }

    // ------------------------------------------------------------- checkout

    @Transactional
    public CheckoutResponse create(CheckoutRequest req) {
        PaymentProvider provider = paymentProvider.getIfAvailable();
        if (provider == null) {
            throw new PaymentsUnavailableException();
        }

        OmnivaTerminalService.Terminal terminal = terminals.find(req.shipping().terminalId());
        if (terminal == null) {
            throw new UnknownTerminalException();
        }

        ShopOrder order = new ShopOrder();
        order.setPublicId(UUID.randomUUID().toString());
        order.setStatus(OrderStatus.PENDING_PAYMENT);
        order.setCustomerName(req.customer().name().trim());
        order.setCustomerEmail(req.customer().email().trim().toLowerCase(Locale.ROOT));
        order.setCustomerPhone(req.customer().phone().trim());
        order.setShippingMethod(req.shipping().method());
        order.setTerminalId(terminal.id());
        order.setTerminalName(terminal.label());
        order.setTermsAcceptedAt(Instant.now());

        // TreeMap = stable slug order, so concurrent checkouts touch rows in the same order.
        Map<String, Integer> wanted = merge(req.items());
        Map<String, Product> found = new TreeMap<>();
        products.findBySlugInAndActiveTrue(wanted.keySet()).forEach(p -> found.put(p.getSlug(), p));

        int subtotal = 0;
        for (Map.Entry<String, Integer> e : wanted.entrySet()) {
            Product p = found.get(e.getKey());
            if (p == null) {
                throw new ConflictException("A product in your cart is no longer available");
            }
            int qty = e.getValue();
            // Check and take in one SQL statement: 0 rows changed = not enough stock.
            if (products.decrementStock(p.getId(), qty) == 0) {
                throw new ConflictException("Not enough stock for " + p.getName());
            }
            OrderItem item = new OrderItem(order, p.getId(), p.getName(), p.getPriceCents(), qty);
            order.addItem(item);
            subtotal = Math.addExact(subtotal, item.getLineTotalCents());
        }

        order.setSubtotalCents(subtotal);
        order.setShippingCents(omnivaShippingCents);
        order.setTotalCents(Math.addExact(subtotal, omnivaShippingCents));
        order.setCurrency("EUR");
        orders.save(order);

        PaymentProvider.PaymentStart start = provider.start(order);
        payments.save(new Payment(order, provider.id(), start.providerRef(), order.getTotalCents()));

        log.info("Order {} created, total {} cents, {} line(s)", order.getOrderNumber(),
                order.getTotalCents(), order.getItems().size());
        return new CheckoutResponse(order.getPublicId(), order.getOrderNumber(), start.redirectUrl());
    }

    // --------------------------------------------------------------- lookup

    @Transactional(readOnly = true)
    public OrderResponse getPublic(String publicId) {
        return OrderResponse.from(findDetail(publicId));
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminOrderResponse.Summary> listForAdmin(
            OrderStatus status, Instant from, Instant to, String query, int page, int size) {
        String q = query == null ? "" : query.trim();
        String text = null;
        Long orderId = null;
        if (!q.isEmpty()) {
            // "!" escapes the LIKE wildcards, so a typed % or _ is searched for literally
            text = "%" + q.toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
            Matcher number = ORDER_NUMBER.matcher(q);
            if (number.matches()) {
                orderId = Long.valueOf(number.group(1));
            }
        }
        PageRequest request = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "id"));
        Page<ShopOrder> result = orders.search(status, from, to, text, orderId, request);
        return new PageResponse<>(result.map(AdminOrderResponse.Summary::from).getContent(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    /** Admin moves a paid order along (or one step back, to undo a mistake). */
    @Transactional
    public AdminOrderResponse changeStatus(Long id, OrderStatus target) {
        ShopOrder o = orders.lockById(id).orElseThrow(() -> new NotFoundException("Order not found"));
        if (o.getStatus() != target) {
            if (!ADMIN_TRANSITIONS.getOrDefault(o.getStatus(), Set.of()).contains(target)) {
                throw new ConflictException("Order cannot change from " + o.getStatus() + " to " + target);
            }
            log.info("Order {} status {} -> {}", o.getOrderNumber(), o.getStatus(), target);
            o.setStatus(target);
        }
        return AdminOrderResponse.from(o, payments.findByOrderIdOrderByIdAsc(o.getId()));
    }

    @Transactional(readOnly = true)
    public AdminOrderResponse getForAdmin(Long id) {
        ShopOrder o = orders.findDetailById(id).orElseThrow(() -> new NotFoundException("Order not found"));
        return AdminOrderResponse.from(o, payments.findByOrderIdOrderByIdAsc(o.getId()));
    }

    // ------------------------------------------------------ payment results

    /** Payment confirmed. Safe to call twice. */
    @Transactional
    public OrderResponse markPaid(String publicId) {
        ShopOrder o = lock(publicId);
        switch (o.getStatus()) {
            case PAID, SHIPPED, DELIVERED -> { /* already paid: idempotent */ }
            case PENDING_PAYMENT -> {
                o.setStatus(OrderStatus.PAID);
                setPaymentStatus(o, PaymentStatus.SUCCEEDED);
                log.info("Order {} paid", o.getOrderNumber());
            }
            // Paid after the order expired or failed: stock was already released, so a person must decide.
            default -> throw new ConflictException("Order is " + o.getStatus() + " and cannot be marked paid");
        }
        return OrderResponse.from(o);
    }

    /** Payment declined. Releases the reserved stock. Safe to call twice. */
    @Transactional
    public OrderResponse markFailed(String publicId) {
        ShopOrder o = lock(publicId);
        switch (o.getStatus()) {
            case PAYMENT_FAILED -> { /* already done: idempotent */ }
            case PENDING_PAYMENT -> {
                o.setStatus(OrderStatus.PAYMENT_FAILED);
                setPaymentStatus(o, PaymentStatus.FAILED);
                restock(o);
                log.info("Order {} payment failed, stock released", o.getOrderNumber());
            }
            default -> throw new ConflictException("Order is " + o.getStatus() + " and cannot be marked failed");
        }
        return OrderResponse.from(o);
    }

    /** Cancels unpaid orders older than the timeout and releases their stock. Returns how many. */
    @Transactional
    public int expireStaleOrders() {
        Instant cutoff = Instant.now().minus(paymentTimeout);
        int count = 0;
        for (ShopOrder stale : orders.findByStatusAndCreatedAtBefore(OrderStatus.PENDING_PAYMENT, cutoff)) {
            ShopOrder o = lock(stale.getPublicId()); // re-check under lock: it may have just been paid
            if (o.getStatus() == OrderStatus.PENDING_PAYMENT) {
                o.setStatus(OrderStatus.CANCELLED);
                setPaymentStatus(o, PaymentStatus.FAILED);
                restock(o);
                count++;
                log.info("Order {} expired unpaid, stock released", o.getOrderNumber());
            }
        }
        return count;
    }

    // -------------------------------------------------------------- helpers

    private ShopOrder lock(String publicId) {
        if (publicId == null || !UUID_PATTERN.matcher(publicId).matches()) {
            throw new NotFoundException("Order not found");
        }
        return orders.lockByPublicId(publicId).orElseThrow(() -> new NotFoundException("Order not found"));
    }

    private ShopOrder findDetail(String publicId) {
        if (publicId == null || !UUID_PATTERN.matcher(publicId).matches()) {
            throw new NotFoundException("Order not found");
        }
        return orders.findDetailByPublicId(publicId).orElseThrow(() -> new NotFoundException("Order not found"));
    }

    private void restock(ShopOrder o) {
        for (OrderItem item : o.getItems()) {
            products.incrementStock(item.getProductId(), item.getQuantity());
        }
    }

    private void setPaymentStatus(ShopOrder o, PaymentStatus status) {
        payments.findByOrderIdOrderByIdAsc(o.getId()).forEach(p -> p.setStatus(status));
    }

    /** Merges duplicate slugs and sorts them. */
    private static Map<String, Integer> merge(List<CartItemRequest> items) {
        Map<String, Integer> merged = new TreeMap<>();
        for (CartItemRequest i : items) {
            merged.merge(i.slug(), i.quantity(), Integer::sum);
        }
        merged.replaceAll((slug, qty) -> Math.min(qty, MAX_LINE_QTY));
        return merged;
    }
}
