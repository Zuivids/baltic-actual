package com.balticactual.shop.service;

/** The request is valid but clashes with current state (out of stock, wrong order status). HTTP 409. */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
