package com.ecommerce.ecommerce.account.dto;

public record AddressResponse(
		Long id,
		String fullName,
		String phone,
		String addressLine1,
		String addressLine2,
		String city,
		String state,
		String pincode,
		String landmark,
		boolean isDefault) {
}
