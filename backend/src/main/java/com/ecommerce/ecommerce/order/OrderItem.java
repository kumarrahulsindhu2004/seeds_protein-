package com.ecommerce.ecommerce.order;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "order_items")
public class OrderItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "order_id", nullable = false)
	private ShopOrder order;

	@Column(name = "product_id")
	private Long productId;

	@Column(name = "variant_id")
	private Long variantId;

	@Column(name = "product_name", nullable = false, length = 255)
	private String productName;

	@Column(name = "image_url", length = 255)
	private String imageUrl;

	@Column(name = "category_name", length = 100)
	private String categoryName;

	@Column(name = "weight_label", nullable = false, length = 64)
	private String weightLabel;

	@Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
	private BigDecimal unitPrice;

	@Column(nullable = false)
	private int quantity;

	@Column(name = "line_total", nullable = false, precision = 10, scale = 2)
	private BigDecimal lineTotal;

	protected OrderItem() {
	}

	public OrderItem(
			Long productId,
			Long variantId,
			String productName,
			String imageUrl,
			String categoryName,
			String weightLabel,
			BigDecimal unitPrice,
			int quantity,
			BigDecimal lineTotal) {
		this.productId = productId;
		this.variantId = variantId;
		this.productName = productName;
		this.imageUrl = imageUrl;
		this.categoryName = categoryName;
		this.weightLabel = weightLabel;
		this.unitPrice = unitPrice;
		this.quantity = quantity;
		this.lineTotal = lineTotal;
	}

	void setOrder(ShopOrder order) {
		this.order = order;
	}

	public Long getId() {
		return id;
	}

	public ShopOrder getOrder() {
		return order;
	}

	public Long getProductId() {
		return productId;
	}

	public Long getVariantId() {
		return variantId;
	}

	public String getProductName() {
		return productName;
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public String getCategoryName() {
		return categoryName;
	}

	public String getWeightLabel() {
		return weightLabel;
	}

	public BigDecimal getUnitPrice() {
		return unitPrice;
	}

	public int getQuantity() {
		return quantity;
	}

	public BigDecimal getLineTotal() {
		return lineTotal;
	}
}
