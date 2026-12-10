package com.balticactual.shop.service;

/** The Omniva terminal list could not be loaded. HTTP 503. */
public class TerminalsUnavailableException extends RuntimeException {
    public TerminalsUnavailableException() {
        super("Parcel terminals are not available right now");
    }
}
