package com.ecommerce.ecommerce.user.dto;

import java.time.LocalDateTime;

public record AdminCustomerResponse(
		Long id,
		String name,
		String email,
		String phone,
		String role,
		boolean enabled,
		LocalDateTime createdAt,
		long orderCount) {
}
