package com.balticactual.shop.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

/** Limits sign-in attempts per client address, against password and code guessing. */
class RateLimitFilter extends OncePerRequestFilter {

    private static final Set<String> LIMITED = Set.of("/api/admin/login", "/api/admin/login/verify-mfa");
    private static final int REQUESTS = 10;
    private static final Duration PERIOD = Duration.ofMinutes(1);

    private final RateLimiter limiter;

    RateLimitFilter(RateLimiter limiter) {
        this.limiter = limiter;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String path = request.getServletPath() + (request.getPathInfo() == null ? "" : request.getPathInfo());
        if ("POST".equals(request.getMethod()) && LIMITED.contains(path)) {
            long retryAfter = limiter.tryAcquire("ip:" + path + ":" + request.getRemoteAddr(), REQUESTS, PERIOD);
            if (retryAfter > 0) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setHeader("Retry-After", Long.toString(retryAfter));
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.getWriter().write("{\"status\":429,\"message\":\"Too many requests, please try again later\"}");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
