package com.balticactual.shop.dto;

/** orderId is the unguessable public id; paymentUrl is where the browser goes to pay. */
public record CheckoutResponse(String orderId, String orderNumber, String paymentUrl) {
}
