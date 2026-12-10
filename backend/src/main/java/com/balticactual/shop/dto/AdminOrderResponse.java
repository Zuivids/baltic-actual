package com.balticactual.shop.dto;

import com.balticactual.shop.domain.OrderStatus;
import com.balticactual.shop.domain.Payment;
import com.balticactual.shop.domain.PaymentStatus;
import com.balticactual.shop.domain.ShippingMethod;
import com.balticactual.shop.domain.ShopOrder;
import java.time.Instant;
import java.util.List;

/** Admin-only view including the buyer's contact and shipping details. */
public record AdminOrderResponse(
        Long id,
        String orderNumber,
        String publicId,
        OrderStatus status,
        String customerName,
        String customerEmail,
        String customerPhone,
        ShippingMethod shippingMethod,
        String terminalId,
        String terminalName,
        List<OrderResponse.Line> items,
        int subtotalCents,
        int shippingCents,
        int totalCents,
        String currency,
        List<PaymentView> payments,
        Instant termsAcceptedAt,
        Instant createdAt,
        Instant updatedAt) {

    public record PaymentView(String provider, String providerRef, PaymentStatus status, int amountCents) {
    }

    /** Summary row for the order list (no items, so listing never loads child rows). */
    public record Summary(
            Long id, String orderNumber, OrderStatus status, String customerName, String customerEmail,
            int totalCents, String currency, Instant createdAt) {
        public static Summary from(ShopOrder o) {
            return new Summary(o.getId(), o.getOrderNumber(), o.getStatus(), o.getCustomerName(),
                    o.getCustomerEmail(), o.getTotalCents(), o.getCurrency(), o.getCreatedAt());
        }
    }

    public static AdminOrderResponse from(ShopOrder o, List<Payment> payments) {
        return new AdminOrderResponse(
                o.getId(), o.getOrderNumber(), o.getPublicId(), o.getStatus(),
                o.getCustomerName(), o.getCustomerEmail(), o.getCustomerPhone(),
                o.getShippingMethod(), o.getTerminalId(), o.getTerminalName(),
                o.getItems().stream()
                        .map(i -> new OrderResponse.Line(i.getProductName(), i.getUnitPriceCents(), i.getQuantity(), i.getLineTotalCents()))
                        .toList(),
                o.getSubtotalCents(), o.getShippingCents(), o.getTotalCents(), o.getCurrency(),
                payments.stream().map(p -> new PaymentView(p.getProvider(), p.getProviderRef(), p.getStatus(), p.getAmountCents())).toList(),
                o.getTermsAcceptedAt(), o.getCreatedAt(), o.getUpdatedAt());
    }
}
