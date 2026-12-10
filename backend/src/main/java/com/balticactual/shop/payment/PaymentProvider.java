package com.balticactual.shop.payment;

import com.balticactual.shop.domain.ShopOrder;

/**
 * Seam between the shop and a payment system. Today there is only the mock (dev profile);
 * the Klix integration will be a second implementation. The shop never talks to a
 * payment system directly, so swapping providers does not touch order logic.
 */
public interface PaymentProvider {

    /** Short stable id stored with each payment, e.g. "mock" or "klix". */
    String id();

    /** Starts a payment for a saved order and says where the customer should be sent. */
    PaymentStart start(ShopOrder order);

    record PaymentStart(String providerRef, String redirectUrl) {
    }
}
