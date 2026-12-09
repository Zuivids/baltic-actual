package com.balticactual.shop.dto;

import jakarta.validation.constraints.*;

/**
 * Input accepted from the admin panel. Only these fields can ever be set by a client:
 * id, slug and timestamps are server-controlled (no mass assignment).
 */
public record ProductRequest(
        @NotBlank @Size(max = 150) String name,
        @Size(max = 5000) String description,
        @NotNull @Min(0) @Max(10_000_000) Integer priceCents,
        @NotNull @Min(0) @Max(1_000_000) Integer stock,
        @Pattern(regexp = "^/(uploads|images)/[A-Za-z0-9._-]+$", message = "must be an uploaded or site image path")
        @Size(max = 255) String imageUrl,
        @NotNull Boolean active) {
}
