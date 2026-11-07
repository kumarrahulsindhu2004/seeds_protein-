package com.ecommerce.ecommerce.catalog.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
		@NotBlank(message = "must not be blank") @Size(max = 255) String name,
		@Size(max = 255) String description,
		@Size(max = 255) String imageUrl) {
}
