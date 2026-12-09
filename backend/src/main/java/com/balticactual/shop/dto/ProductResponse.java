package com.balticactual.shop.dto;

import com.balticactual.shop.domain.Product;

/**
 * Public view of a product. Deliberately omits internal fields
 * (id, exact stock count, timestamps, active flag).
 */
public record ProductResponse(
        String slug,
        String name,
        String description,
        int priceCents,
        String currency,
        boolean inStock,
        String imageUrl) {

    public static ProductResponse from(Product p) {
        return new ProductResponse(
                p.getSlug(), p.getName(), p.getDescription(),
                p.getPriceCents(), p.getCurrency(), p.getStock() > 0, p.getImageUrl());
    }
}
