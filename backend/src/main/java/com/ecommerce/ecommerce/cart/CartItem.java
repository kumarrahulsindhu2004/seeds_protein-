package com.ecommerce.ecommerce.cart;

import com.ecommerce.ecommerce.catalog.ProductVariant;
import com.ecommerce.ecommerce.user.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
		name = "cart_items",
		uniqueConstraints = @UniqueConstraint(name = "uk_cart_user_variant", columnNames = { "user_id", "variant_id" }))
public class CartItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "variant_id", nullable = false)
	private ProductVariant variant;

	@Column(nullable = false)
	private int quantity;

	protected CartItem() {
	}

	public CartItem(User user, ProductVariant variant, int quantity) {
		this.user = user;
		this.variant = variant;
		this.quantity = quantity;
	}

	public Long getId() {
		return id;
	}

	public User getUser() {
		return user;
	}

	public ProductVariant getVariant() {
		return variant;
	}

	public int getQuantity() {
		return quantity;
	}

	public void setQuantity(int quantity) {
		this.quantity = quantity;
	}
}
