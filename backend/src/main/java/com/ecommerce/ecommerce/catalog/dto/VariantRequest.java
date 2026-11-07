package com.ecommerce.ecommerce.catalog.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VariantRequest(
		Long id,
		@NotBlank(message = "must not be blank") @Size(max = 255) String weightLabel,
		@NotNull(message = "must not be null")
		@DecimalMin(value = "0.0", message = "must be zero or greater")
		@Digits(integer = 8, fraction = 2, message = "must be a valid price") BigDecimal price,
		@NotNull(message = "must not be null") @Min(value = 0, message = "must be zero or greater") Integer stock) {
}
