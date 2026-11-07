package com.ecommerce.ecommerce.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.account.Address;
import com.ecommerce.ecommerce.account.AddressRepository;
import com.ecommerce.ecommerce.account.CurrentUserService;
import com.ecommerce.ecommerce.cart.CartItem;
import com.ecommerce.ecommerce.cart.CartItemRepository;
import com.ecommerce.ecommerce.catalog.Product;
import com.ecommerce.ecommerce.catalog.ProductVariant;
import com.ecommerce.ecommerce.catalog.ProductVariantRepository;
import com.ecommerce.ecommerce.exception.BadRequestException;
import com.ecommerce.ecommerce.exception.NotFoundException;
import com.ecommerce.ecommerce.order.dto.OrderAddressResponse;
import com.ecommerce.ecommerce.order.dto.OrderItemResponse;
import com.ecommerce.ecommerce.order.dto.OrderResponse;
import com.ecommerce.ecommerce.order.dto.OrderStatusHistoryResponse;
import com.ecommerce.ecommerce.order.dto.PlaceOrderRequest;
import com.ecommerce.ecommerce.user.User;

@Service
public class OrderService {

	private static final BigDecimal FREE_SHIPPING = BigDecimal.ZERO;

	private final ShopOrderRepository orderRepository;
	private final CartItemRepository cartItemRepository;
	private final ProductVariantRepository variantRepository;
	private final AddressRepository addressRepository;
	private final CurrentUserService currentUserService;

	public OrderService(
			ShopOrderRepository orderRepository,
			CartItemRepository cartItemRepository,
			ProductVariantRepository variantRepository,
			AddressRepository addressRepository,
			CurrentUserService currentUserService) {
		this.orderRepository = orderRepository;
		this.cartItemRepository = cartItemRepository;
		this.variantRepository = variantRepository;
		this.addressRepository = addressRepository;
		this.currentUserService = currentUserService;
	}

	@Transactional
	public OrderResponse placeOrder(PlaceOrderRequest request) {
		User user = currentUserService.requireCurrentUser();
		List<CartItem> cartItems = cartItemRepository.findByUserIdWithDetails(user.getId());
		if (cartItems.isEmpty()) {
			throw new BadRequestException("Your cart is empty");
		}

		Address address = addressRepository.findByIdAndUserId(request.addressId(), user.getId())
				.orElseThrow(() -> new NotFoundException("Address not found"));

		ShopOrder order = new ShopOrder(
				nextOrderNumber(),
				user,
				BigDecimal.ZERO,
				FREE_SHIPPING,
				BigDecimal.ZERO,
				address.getFullName(),
				address.getPhone(),
				address.getAddressLine1(),
				address.getAddressLine2(),
				address.getCity(),
				address.getState(),
				address.getPincode(),
				address.getLandmark());

		BigDecimal subtotal = BigDecimal.ZERO;
		for (CartItem cartItem : cartItems) {
			ProductVariant variant = variantRepository.findWithProductByIdForUpdate(cartItem.getVariant().getId())
					.orElseThrow(() -> new BadRequestException("A product in your cart is no longer available"));
			ensureSellable(variant);
			if (variant.getStock() < cartItem.getQuantity()) {
				throw new BadRequestException(
						variant.getProduct().getName() + " (" + variant.getWeightLabel() + "): only "
								+ variant.getStock() + " item(s) in stock");
			}

			Product product = variant.getProduct();
			BigDecimal unitPrice = variant.getPrice();
			BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
			subtotal = subtotal.add(lineTotal);

			order.addItem(new OrderItem(
					product.getId(),
					variant.getId(),
					product.getName(),
					product.getImageUrl(),
					product.getCategory().getName(),
					variant.getWeightLabel(),
					unitPrice,
					cartItem.getQuantity(),
					lineTotal));

			variant.setStock(variant.getStock() - cartItem.getQuantity());
		}

		replaceTotals(order, subtotal);
		order.addStatusHistory(OrderStatus.PENDING, "Order placed");
		ShopOrder saved = orderRepository.save(order);
		cartItemRepository.deleteAll(cartItems);
		return toResponse(saved);
	}

	@Transactional(readOnly = true)
	public List<OrderResponse> listMyOrders() {
		User user = currentUserService.requireCurrentUser();
		return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
				.map(this::toResponse)
				.toList();
	}

	@Transactional(readOnly = true)
	public OrderResponse getOrder(Long id) {
		User user = currentUserService.requireCurrentUser();
		ShopOrder order = orderRepository.findByIdAndUserIdWithItems(id, user.getId())
				.orElseThrow(() -> new NotFoundException("Order not found"));
		return toResponse(order);
	}

	@Transactional(readOnly = true)
	public List<OrderResponse> listAllOrders() {
		return orderRepository.findAllWithCustomer().stream()
				.map(this::toResponse)
				.toList();
	}

	@Transactional(readOnly = true)
	public OrderResponse getAdminOrder(Long id) {
		ShopOrder order = orderRepository.findByIdWithDetails(id)
				.orElseThrow(() -> new NotFoundException("Order not found"));
		return toResponse(order);
	}

	@Transactional
	public OrderResponse updateStatus(Long id, OrderStatus status) {
		ShopOrder order = requireAdminOrder(id);
		OrderStatus previous = order.getStatus();
		order.setStatus(status);
		if (previous != status) {
			order.addStatusHistory(status, statusNote(status));
		}
		return toResponse(orderRepository.save(order));
	}

	@Transactional
	public OrderResponse updateCodStatus(Long id, PaymentStatus paymentStatus) {
		if (paymentStatus != PaymentStatus.PENDING && paymentStatus != PaymentStatus.COLLECTED
				&& paymentStatus != PaymentStatus.PAID) {
			throw new BadRequestException("COD status must be PENDING or COLLECTED");
		}
		ShopOrder order = requireAdminOrder(id);
		order.setPaymentStatus(paymentStatus == PaymentStatus.PAID ? PaymentStatus.COLLECTED : paymentStatus);
		return toResponse(orderRepository.save(order));
	}

	private ShopOrder requireAdminOrder(Long id) {
		return orderRepository.findByIdWithDetails(id)
				.orElseThrow(() -> new NotFoundException("Order not found"));
	}

	private void ensureSellable(ProductVariant variant) {
		Product product = variant.getProduct();
		if (product == null || !product.isActive()) {
			throw new BadRequestException("A product in your cart is no longer available");
		}
	}

	private String nextOrderNumber() {
		return "SKY" + Instant.now().toEpochMilli() + ThreadLocalRandom.current().nextInt(10, 99);
	}

	private void replaceTotals(ShopOrder order, BigDecimal subtotal) {
		order.setTotals(subtotal, FREE_SHIPPING, subtotal.add(FREE_SHIPPING));
	}

	private String statusNote(OrderStatus status) {
		return switch (status) {
			case PENDING -> "Order placed";
			case CONFIRMED -> "Order confirmed";
			case PROCESSING -> "Order is being prepared";
			case SHIPPED -> "Order shipped";
			case DELIVERED -> "Order delivered";
			case CANCELLED -> "Order cancelled";
		};
	}

	private List<OrderStatusHistoryResponse> toHistory(ShopOrder order) {
		List<OrderStatusHistoryResponse> history = order.getStatusHistory().stream()
				.map(entry -> new OrderStatusHistoryResponse(
						entry.getStatus(),
						entry.getNote(),
						entry.getChangedAt()))
				.toList();
		if (!history.isEmpty()) {
			return history;
		}
		List<OrderStatusHistoryResponse> fallback = new java.util.ArrayList<>();
		fallback.add(new OrderStatusHistoryResponse(
				OrderStatus.PENDING,
				"Order placed",
				order.getCreatedAt()));
		if (order.getStatus() != OrderStatus.PENDING) {
			fallback.add(new OrderStatusHistoryResponse(
					order.getStatus(),
					statusNote(order.getStatus()),
					order.getCreatedAt()));
		}
		return fallback;
	}

	private OrderResponse toResponse(ShopOrder order) {
		List<OrderItemResponse> items = order.getItems().stream().map(this::toItem).toList();
		int itemCount = items.stream().mapToInt(OrderItemResponse::quantity).sum();
		return new OrderResponse(
				order.getId(),
				order.getOrderNumber(),
				order.getStatus(),
				order.getPaymentMethod(),
				order.getPaymentStatus(),
				itemCount,
				order.getSubtotal(),
				order.getShippingFee(),
				order.getTotal(),
				new OrderAddressResponse(
						order.getShipFullName(),
						order.getShipPhone(),
						order.getShipAddressLine1(),
						order.getShipAddressLine2(),
						order.getShipCity(),
						order.getShipState(),
						order.getShipPincode(),
						order.getShipLandmark()),
				items,
				toHistory(order),
				order.getCreatedAt(),
				order.getUser() != null ? order.getUser().getName() : null,
				order.getUser() != null ? order.getUser().getEmail() : null);
	}

	private OrderItemResponse toItem(OrderItem item) {
		return new OrderItemResponse(
				item.getId(),
				item.getProductId(),
				item.getVariantId(),
				item.getProductName(),
				item.getImageUrl(),
				item.getCategoryName(),
				item.getWeightLabel(),
				item.getUnitPrice(),
				item.getQuantity(),
				item.getLineTotal());
	}
}
