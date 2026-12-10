package com.balticactual.shop.web;

import com.balticactual.shop.domain.OrderStatus;
import com.balticactual.shop.dto.AdminOrderResponse;
import com.balticactual.shop.dto.OrderStatusRequest;
import com.balticactual.shop.dto.PageResponse;
import com.balticactual.shop.service.OrderService;
import jakarta.validation.Valid;
import java.time.Instant;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Requires ADMIN (enforced in SecurityConfig). */
@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orders;

    public AdminOrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    public PageResponse<AdminOrderResponse.Summary> list(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return orders.listForAdmin(status, from, to, q, page, size);
    }

    @PutMapping("/{id}/status")
    public AdminOrderResponse changeStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequest request) {
        return orders.changeStatus(id, request.status());
    }

    @GetMapping("/{id}")
    public AdminOrderResponse get(@PathVariable Long id) {
        return orders.getForAdmin(id);
    }
}
