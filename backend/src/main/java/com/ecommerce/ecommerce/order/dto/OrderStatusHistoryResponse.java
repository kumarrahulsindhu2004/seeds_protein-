package com.ecommerce.ecommerce.order.dto;

import java.time.LocalDateTime;

import com.ecommerce.ecommerce.order.OrderStatus;

public record OrderStatusHistoryResponse(
		OrderStatus status,
		String note,
		LocalDateTime changedAt) {
}
