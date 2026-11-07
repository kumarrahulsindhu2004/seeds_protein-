package com.ecommerce.ecommerce.catalog.dto;

import java.util.List;

public record ProductResponse(
		Long id,
		String name,
		String description,
		String imageUrl,
		boolean active,
		Long categoryId,
		String categoryName,
		List<VariantResponse> variants) {
}
