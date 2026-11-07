package com.ecommerce.ecommerce.cart;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.account.CurrentUserService;
import com.ecommerce.ecommerce.cart.dto.CartItemRequest;
import com.ecommerce.ecommerce.cart.dto.CartItemResponse;
import com.ecommerce.ecommerce.cart.dto.CartQuantityRequest;
import com.ecommerce.ecommerce.cart.dto.CartResponse;
import com.ecommerce.ecommerce.catalog.Product;
import com.ecommerce.ecommerce.catalog.ProductVariant;
import com.ecommerce.ecommerce.catalog.ProductVariantRepository;
import com.ecommerce.ecommerce.exception.BadRequestException;
import com.ecommerce.ecommerce.exception.NotFoundException;
import com.ecommerce.ecommerce.user.User;

@Service
public class CartService {

	private final CartItemRepository cartItemRepository;
	private final ProductVariantRepository variantRepository;
	private final CurrentUserService currentUserService;

	public CartService(
			CartItemRepository cartItemRepository,
			ProductVariantRepository variantRepository,
			CurrentUserService currentUserService) {
		this.cartItemRepository = cartItemRepository;
		this.variantRepository = variantRepository;
		this.currentUserService = currentUserService;
	}

	@Transactional(readOnly = true)
	public CartResponse getCart() {
		User user = currentUserService.requireCurrentUser();
		return toCart(cartItemRepository.findByUserIdWithDetails(user.getId()));
	}

	@Transactional
	public CartResponse add(CartItemRequest request) {
		User user = currentUserService.requireCurrentUser();
		ProductVariant variant = requireSellableVariant(request.variantId());
		CartItem item = cartItemRepository.findByUserIdAndVariantId(user.getId(), variant.getId())
				.orElse(null);
		int nextQty = request.quantity();
		if (item != null) {
			nextQty = item.getQuantity() + request.quantity();
		}
		ensureStock(variant, nextQty);
		if (item == null) {
			item = new CartItem(user, variant, nextQty);
		}
		else {
			item.setQuantity(nextQty);
		}
		cartItemRepository.saveAndFlush(item);
		return getCart();
	}

	@Transactional
	public CartResponse updateQuantity(Long id, CartQuantityRequest request) {
		User user = currentUserService.requireCurrentUser();
		CartItem item = cartItemRepository.findByIdAndUserId(id, user.getId())
				.orElseThrow(() -> new NotFoundException("Cart item not found"));
		ProductVariant variant = item.getVariant();
		ensureSellable(variant);
		ensureStock(variant, request.quantity());
		item.setQuantity(request.quantity());
		cartItemRepository.save(item);
		return getCart();
	}

	@Transactional
	public CartResponse remove(Long id) {
		User user = currentUserService.requireCurrentUser();
		CartItem item = cartItemRepository.findByIdAndUserId(id, user.getId())
				.orElseThrow(() -> new NotFoundException("Cart item not found"));
		cartItemRepository.delete(item);
		return getCart();
	}

	private ProductVariant requireSellableVariant(Long variantId) {
		ProductVariant variant = variantRepository.findWithProductById(variantId)
				.orElseThrow(() -> new NotFoundException("Variant not found"));
		ensureSellable(variant);
		return variant;
	}

	private void ensureSellable(ProductVariant variant) {
		Product product = variant.getProduct();
		if (product == null || !product.isActive()) {
			throw new BadRequestException("This product is not available");
		}
	}

	private void ensureStock(ProductVariant variant, int quantity) {
		if (variant.getStock() < quantity) {
			throw new BadRequestException("Only " + variant.getStock() + " item(s) in stock");
		}
	}

	private CartResponse toCart(List<CartItem> items) {
		List<CartItemResponse> lines = items.stream().map(this::toItem).toList();
		int itemCount = lines.stream().mapToInt(CartItemResponse::quantity).sum();
		BigDecimal subtotal = lines.stream()
				.map(CartItemResponse::lineTotal)
				.reduce(BigDecimal.ZERO, BigDecimal::add);
		return new CartResponse(lines, itemCount, subtotal);
	}

	private CartItemResponse toItem(CartItem item) {
		ProductVariant variant = item.getVariant();
		Product product = variant.getProduct();
		BigDecimal unitPrice = variant.getPrice();
		BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
		return new CartItemResponse(
				item.getId(),
				product.getId(),
				product.getName(),
				product.getImageUrl(),
				product.getCategory().getName(),
				variant.getId(),
				variant.getWeightLabel(),
				unitPrice,
				item.getQuantity(),
				variant.getStock(),
				lineTotal,
				variant.getStock() >= item.getQuantity());
	}
}
