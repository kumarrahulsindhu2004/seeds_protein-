package com.ecommerce.ecommerce.order.dto;

import com.ecommerce.ecommerce.order.PaymentStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateCodStatusRequest(
		@NotNull(message = "must not be null") PaymentStatus paymentStatus) {
}
