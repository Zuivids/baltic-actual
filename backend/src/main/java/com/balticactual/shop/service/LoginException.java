package com.balticactual.shop.service;

import org.springframework.http.HttpStatus;

/** A refused sign-in. The message is shown on the login screen. */
public class LoginException extends RuntimeException {

    private final HttpStatus status;

    public LoginException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus status() { return status; }
}
