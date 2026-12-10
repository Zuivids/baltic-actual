package com.balticactual.shop.domain;

public enum OrderStatus {
    /** Created, stock reserved, waiting for the customer to pay. */
    PENDING_PAYMENT,
    /** Payment confirmed. */
    PAID,
    /** Parcel handed to Omniva. Set by the admin. */
    SHIPPED,
    /** Parcel received by the customer. Set by the admin. */
    DELIVERED,
    /** Payment was declined or abandoned by the provider. Stock released. */
    PAYMENT_FAILED,
    /** Not paid in time (or cancelled). Stock released. */
    CANCELLED
}
