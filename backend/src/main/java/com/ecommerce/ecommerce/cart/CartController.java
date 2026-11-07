package com.ecommerce.ecommerce.cart;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.ecommerce.cart.dto.CartItemRequest;
import com.ecommerce.ecommerce.cart.dto.CartQuantityRequest;
import com.ecommerce.ecommerce.cart.dto.CartResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/cart")
public class CartController {

	private final CartService cartService;

	public CartController(CartService cartService) {
		this.cartService = cartService;
	}

	@GetMapping
	public CartResponse getCart() {
		return cartService.getCart();
	}

	@PostMapping
	public CartResponse add(@Valid @RequestBody CartItemRequest request) {
		return cartService.add(request);
	}

	@PutMapping("/{id}")
	public CartResponse update(@PathVariable Long id, @Valid @RequestBody CartQuantityRequest request) {
		return cartService.updateQuantity(id, request);
	}

	@DeleteMapping("/{id}")
	public CartResponse remove(@PathVariable Long id) {
		return cartService.remove(id);
	}
}
