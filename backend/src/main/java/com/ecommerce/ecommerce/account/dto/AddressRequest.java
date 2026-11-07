package com.ecommerce.ecommerce.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AddressRequest(
		@NotBlank(message = "must not be blank") @Size(max = 255) String fullName,
		@NotBlank(message = "must not be blank") @Size(max = 20) String phone,
		@NotBlank(message = "must not be blank") @Size(max = 255) String addressLine1,
		@Size(max = 255) String addressLine2,
		@NotBlank(message = "must not be blank") @Size(max = 100) String city,
		@NotBlank(message = "must not be blank") @Size(max = 100) String state,
		@NotBlank(message = "must not be blank")
		@Pattern(regexp = "^[1-9][0-9]{5}$", message = "must be a valid 6-digit pincode") String pincode,
		@Size(max = 255) String landmark,
		Boolean isDefault) {
}
