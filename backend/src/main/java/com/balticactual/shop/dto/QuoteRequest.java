package com.balticactual.shop.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record QuoteRequest(
        @NotEmpty @Size(max = 20) List<@Valid CartItemRequest> items) {
}
