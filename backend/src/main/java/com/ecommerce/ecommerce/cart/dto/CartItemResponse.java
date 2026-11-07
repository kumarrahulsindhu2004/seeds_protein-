package com.ecommerce.ecommerce.cart.dto;

import java.math.BigDecimal;

public record CartItemResponse(
		Long id,
		Long productId,
		String productName,
		String imageUrl,
		String categoryName,
		Long variantId,
		String weightLabel,
		BigDecimal unitPrice,
		int quantity,
		int stock,
		BigDecimal lineTotal,
		boolean available) {
}
