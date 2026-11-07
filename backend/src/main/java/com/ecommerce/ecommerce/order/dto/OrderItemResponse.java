package com.ecommerce.ecommerce.order.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
		Long id,
		Long productId,
		Long variantId,
		String productName,
		String imageUrl,
		String categoryName,
		String weightLabel,
		BigDecimal unitPrice,
		int quantity,
		BigDecimal lineTotal) {
}
