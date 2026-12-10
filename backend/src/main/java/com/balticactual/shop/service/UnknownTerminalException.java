package com.balticactual.shop.service;

/** The chosen parcel terminal is not on Omniva's list. HTTP 400. */
public class UnknownTerminalException extends RuntimeException {
    public UnknownTerminalException() {
        super("Choose a parcel terminal from the list");
    }
}
