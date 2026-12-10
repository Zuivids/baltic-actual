package com.balticactual.shop.dto;

import java.util.List;

/** One page of a list; page numbers start at 0. */
public record PageResponse<T>(List<T> items, int page, int size, long totalItems, int totalPages) {
}
