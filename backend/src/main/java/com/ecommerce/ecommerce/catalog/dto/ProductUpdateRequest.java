package com.ecommerce.ecommerce.catalog.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductUpdateRequest(
		@NotBlank(message = "must not be blank") @Size(max = 255) String name,
		@Size(max = 2000) String description,
		@Size(max = 255) String imageUrl,
		@NotNull(message = "must not be null") Long categoryId,
		Boolean active,
		@Valid List<VariantRequest> variants) {
}
