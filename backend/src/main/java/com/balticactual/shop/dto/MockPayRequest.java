package com.balticactual.shop.dto;

import jakarta.validation.constraints.NotNull;

/** Dev-only: lets the fake payment page report success or failure. */
public record MockPayRequest(@NotNull Outcome outcome) {
    public enum Outcome { SUCCESS, FAILURE }
}
