package com.balticactual.shop.config;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory fixed-window counters, keyed by any string (client IP, username, ...).
 * Kept in memory, so the limits are per backend instance and reset on restart.
 */
@Component
public class RateLimiter {

    private static final int CLEANUP_THRESHOLD = 10_000;

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;

    public RateLimiter() {
        this(Clock.systemUTC());
    }

    RateLimiter(Clock clock) {
        this.clock = clock;
    }

    /**
     * Counts one attempt for the key.
     *
     * @return 0 when allowed, otherwise the seconds until the key is allowed again
     */
    public long tryAcquire(String key, int limit, Duration period) {
        long now = clock.millis();
        cleanUpIfLarge(now);
        Window window = windows.compute(key, (k, w) ->
                (w == null || now >= w.resetAt) ? new Window(now + period.toMillis(), 1) : w.increment());
        return window.count <= limit ? 0 : secondsUntil(window.resetAt, now);
    }

    /** Seconds until the key is allowed again, without counting an attempt; 0 when allowed. */
    public long blockedFor(String key, int limit) {
        long now = clock.millis();
        Window window = windows.get(key);
        if (window == null || now >= window.resetAt || window.count < limit) {
            return 0;
        }
        return secondsUntil(window.resetAt, now);
    }

    public void reset(String key) {
        windows.remove(key);
    }

    private static long secondsUntil(long resetAt, long now) {
        return Math.max(1, (resetAt - now + 999) / 1000);
    }

    private void cleanUpIfLarge(long now) {
        if (windows.size() > CLEANUP_THRESHOLD) {
            windows.values().removeIf(w -> now >= w.resetAt);
        }
    }

    private record Window(long resetAt, int count) {
        Window increment() {
            return new Window(resetAt, count + 1);
        }
    }
}
