package com.ecommerce.ecommerce.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
		@NotBlank(message = "must not be blank") @Size(max = 255) String name,
		@Size(max = 20, message = "must be at most 20 characters") String phone) {
}
