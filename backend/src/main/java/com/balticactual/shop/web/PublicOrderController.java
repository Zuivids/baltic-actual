package com.balticactual.shop.web;

import com.balticactual.shop.dto.CheckoutRequest;
import com.balticactual.shop.dto.CheckoutResponse;
import com.balticactual.shop.dto.OrderResponse;
import com.balticactual.shop.dto.QuoteRequest;
import com.balticactual.shop.dto.QuoteResponse;
import com.balticactual.shop.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/** Guest checkout. No login: the cart lives in the browser and only slugs and quantities are sent. */
@RestController
@RequestMapping("/api")
public class PublicOrderController {

    private final OrderService orders;

    public PublicOrderController(OrderService orders) {
        this.orders = orders;
    }

    /** Prices a cart from the database so the page can show real totals and stock problems. */
    @PostMapping("/cart/quote")
    public QuoteResponse quote(@Valid @RequestBody QuoteRequest req) {
        return orders.quote(req.items());
    }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public CheckoutResponse checkout(@Valid @RequestBody CheckoutRequest req) {
        return orders.create(req);
    }

    /** Status page lookup. The id is an unguessable UUID; the response holds no personal data. */
    @GetMapping("/orders/{orderId}")
    public OrderResponse get(@PathVariable String orderId) {
        return orders.getPublic(orderId);
    }
}
