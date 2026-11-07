package com.ecommerce.ecommerce.order.dto;

public record OrderAddressResponse(
		String fullName,
		String phone,
		String addressLine1,
		String addressLine2,
		String city,
		String state,
		String pincode,
		String landmark) {
}
