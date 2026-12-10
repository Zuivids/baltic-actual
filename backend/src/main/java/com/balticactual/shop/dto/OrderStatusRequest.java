package com.balticactual.shop.dto;

import com.balticactual.shop.domain.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusRequest(@NotNull OrderStatus status) {
}
