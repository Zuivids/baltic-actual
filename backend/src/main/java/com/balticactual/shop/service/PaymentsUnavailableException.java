package com.balticactual.shop.service;

/** No payment provider is configured, so orders cannot be taken. HTTP 503. */
public class PaymentsUnavailableException extends RuntimeException {
    public PaymentsUnavailableException() {
        super("Online payments are not available right now");
    }
}
