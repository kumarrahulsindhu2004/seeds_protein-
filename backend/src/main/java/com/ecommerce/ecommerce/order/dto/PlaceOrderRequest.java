package com.ecommerce.ecommerce.order.dto;

import jakarta.validation.constraints.NotNull;

public record PlaceOrderRequest(
		@NotNull(message = "must not be null") Long addressId) {
}
