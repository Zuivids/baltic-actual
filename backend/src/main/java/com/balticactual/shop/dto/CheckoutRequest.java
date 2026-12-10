package com.balticactual.shop.dto;

import com.balticactual.shop.domain.ShippingMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

/** Everything a guest sends to place an order. Prices are deliberately absent. */
public record CheckoutRequest(
        @NotEmpty @Size(max = 20) List<@Valid CartItemRequest> items,
        @NotNull @Valid Customer customer,
        @NotNull @Valid Shipping shipping,
        @AssertTrue(message = "You must accept the terms") boolean termsAccepted) {

    public record Customer(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Pattern(regexp = "^\\+?[0-9 ()-]{6,20}$", message = "invalid phone number") String phone) {
    }

    public record Shipping(
            @NotNull ShippingMethod method,
            @NotBlank @Size(max = 64) @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "invalid terminal id") String terminalId) {
    }
}
