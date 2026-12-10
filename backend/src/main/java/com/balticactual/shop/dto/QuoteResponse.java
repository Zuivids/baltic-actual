package com.balticactual.shop.dto;

import java.util.List;

/** Server-calculated cart: the only prices the customer ever sees come from here. */
public record QuoteResponse(
        List<Line> lines,
        int subtotalCents,
        int shippingCents,
        int totalCents,
        String currency,
        boolean checkoutAllowed) {

    /**
     * problem is null when the line is fine, otherwise UNAVAILABLE (missing/hidden/out of stock)
     * or NOT_ENOUGH_STOCK. maxQuantity is capped at 20, so exact stock levels are not revealed.
     */
    public record Line(
            String slug,
            String name,
            String imageUrl,
            int unitPriceCents,
            int quantity,
            int lineTotalCents,
            int maxQuantity,
            String problem) {
    }
}
