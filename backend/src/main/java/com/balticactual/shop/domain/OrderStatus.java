package com.balticactual.shop.domain;

public enum OrderStatus {
    /** Created, stock reserved, waiting for the customer to pay. */
    PENDING_PAYMENT,
    /** Payment confirmed. */
    PAID,
    /** Payment was declined or abandoned by the provider. Stock released. */
    PAYMENT_FAILED,
    /** Not paid in time (or cancelled). Stock released. */
    CANCELLED
}
