package com.balticactual.shop.web;

import com.balticactual.shop.dto.MockPayRequest;
import com.balticactual.shop.dto.OrderResponse;
import com.balticactual.shop.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.web.bind.annotation.*;

/**
 * Development-only fake payment result. This controller does not exist unless
 * app.payment.provider=mock (dev profile), so a release has no such endpoint.
 */
@RestController
@RequestMapping("/api/payments/mock")
@ConditionalOnProperty(name = "app.payment.provider", havingValue = "mock")
public class MockPaymentController {

    private final OrderService orders;

    public MockPaymentController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping("/{orderId}/pay")
    public OrderResponse pay(@PathVariable String orderId, @Valid @RequestBody MockPayRequest req) {
        return req.outcome() == MockPayRequest.Outcome.SUCCESS
                ? orders.markPaid(orderId)
                : orders.markFailed(orderId);
    }
}
