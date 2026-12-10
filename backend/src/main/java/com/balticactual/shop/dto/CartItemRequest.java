package com.balticactual.shop.dto;

import jakarta.validation.constraints.*;

/** One cart line as sent by the browser. Only a product slug and a quantity: never a price. */
public record CartItemRequest(
        @NotBlank @Size(max = 160) @Pattern(regexp = "^[a-z0-9-]+$") String slug,
        @NotNull @Min(1) @Max(20) Integer quantity) {
}
