package com.ecommerce.ecommerce.order;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.ecommerce.order.dto.OrderResponse;
import com.ecommerce.ecommerce.order.dto.UpdateCodStatusRequest;
import com.ecommerce.ecommerce.order.dto.UpdateOrderStatusRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

	private final OrderService orderService;

	public AdminOrderController(OrderService orderService) {
		this.orderService = orderService;
	}

	@GetMapping
	public List<OrderResponse> list() {
		return orderService.listAllOrders();
	}

	@GetMapping("/{id}")
	public OrderResponse get(@PathVariable Long id) {
		return orderService.getAdminOrder(id);
	}

	@PatchMapping("/{id}/status")
	public OrderResponse updateStatus(
			@PathVariable Long id,
			@Valid @RequestBody UpdateOrderStatusRequest request) {
		return orderService.updateStatus(id, request.status());
	}

	@PatchMapping("/{id}/cod")
	public OrderResponse updateCod(
			@PathVariable Long id,
			@Valid @RequestBody UpdateCodStatusRequest request) {
		return orderService.updateCodStatus(id, request.paymentStatus());
	}
}
