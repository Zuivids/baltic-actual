package com.balticactual.shop.dto;

import com.balticactual.shop.domain.OrderStatus;
import com.balticactual.shop.domain.ShopOrder;
import java.time.Instant;
import java.util.List;

/**
 * Public order view, looked up by the unguessable public id. Contains no personal data
 * (no name, email, phone or terminal), so a leaked link reveals nothing about the buyer.
 */
public record OrderResponse(
        String orderId,
        String orderNumber,
        OrderStatus status,
        List<Line> items,
        int subtotalCents,
        int shippingCents,
        int totalCents,
        String currency,
        Instant createdAt) {

    public record Line(String name, int unitPriceCents, int quantity, int lineTotalCents) {
    }

    public static OrderResponse from(ShopOrder o) {
        return new OrderResponse(
                o.getPublicId(), o.getOrderNumber(), o.getStatus(),
                o.getItems().stream()
                        .map(i -> new Line(i.getProductName(), i.getUnitPriceCents(), i.getQuantity(), i.getLineTotalCents()))
                        .toList(),
                o.getSubtotalCents(), o.getShippingCents(), o.getTotalCents(), o.getCurrency(), o.getCreatedAt());
    }
}
