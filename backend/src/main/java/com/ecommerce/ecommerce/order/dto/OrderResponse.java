package com.ecommerce.ecommerce.order.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.ecommerce.ecommerce.order.OrderStatus;
import com.ecommerce.ecommerce.order.PaymentMethod;
import com.ecommerce.ecommerce.order.PaymentStatus;

public record OrderResponse(
		Long id,
		String orderNumber,
		OrderStatus status,
		PaymentMethod paymentMethod,
		PaymentStatus paymentStatus,
		int itemCount,
		BigDecimal subtotal,
		BigDecimal shippingFee,
		BigDecimal total,
		OrderAddressResponse shippingAddress,
		List<OrderItemResponse> items,
		List<OrderStatusHistoryResponse> statusHistory,
		LocalDateTime createdAt,
		String customerName,
		String customerEmail) {
}
