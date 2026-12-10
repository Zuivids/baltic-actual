package com.balticactual.shop.web;

import com.balticactual.shop.dto.AdminOrderResponse;
import com.balticactual.shop.service.OrderService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Read-only for now. Requires ADMIN (enforced in SecurityConfig). */
@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orders;

    public AdminOrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping
    public List<AdminOrderResponse.Summary> list() {
        return orders.listForAdmin();
    }

    @GetMapping("/{id}")
    public AdminOrderResponse get(@PathVariable Long id) {
        return orders.getForAdmin(id);
    }
}
