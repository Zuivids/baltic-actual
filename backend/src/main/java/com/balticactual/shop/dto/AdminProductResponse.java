package com.balticactual.shop.dto;

import com.balticactual.shop.domain.Product;
import java.time.Instant;

/** Admin-only view of a product, including stock and status. */
public record AdminProductResponse(
        Long id,
        String slug,
        String name,
        String description,
        int priceCents,
        String currency,
        int stock,
        String imageUrl,
        boolean active,
        Instant createdAt,
        Instant updatedAt) {

    public static AdminProductResponse from(Product p) {
        return new AdminProductResponse(
                p.getId(), p.getSlug(), p.getName(), p.getDescription(),
                p.getPriceCents(), p.getCurrency(), p.getStock(), p.getImageUrl(),
                p.isActive(), p.getCreatedAt(), p.getUpdatedAt());
    }
}
