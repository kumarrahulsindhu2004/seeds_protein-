package com.ecommerce.ecommerce.catalog.dto;

import java.math.BigDecimal;

public record VariantResponse(Long id, String weightLabel, BigDecimal price, int stock, boolean available) {
}
