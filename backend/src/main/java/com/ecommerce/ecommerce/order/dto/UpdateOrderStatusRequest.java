package com.ecommerce.ecommerce.order.dto;

import com.ecommerce.ecommerce.order.OrderStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateOrderStatusRequest(
		@NotNull(message = "must not be null") OrderStatus status) {
}
