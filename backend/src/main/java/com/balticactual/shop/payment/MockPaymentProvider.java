package com.balticactual.shop.payment;

import com.balticactual.shop.domain.ShopOrder;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Fake provider for development. Exists only when app.payment.provider=mock, which only the
 * dev profile sets. In a release this bean (and the mock pay endpoint) are not created at all.
 */
@Component
@ConditionalOnProperty(name = "app.payment.provider", havingValue = "mock")
public class MockPaymentProvider implements PaymentProvider {

    @Override
    public String id() {
        return "mock";
    }

    @Override
    public PaymentStart start(ShopOrder order) {
        // The frontend serves a fake payment page at this path (built in the next step).
        return new PaymentStart("mock-" + UUID.randomUUID(), "/checkout/pay/" + order.getPublicId());
    }
}
