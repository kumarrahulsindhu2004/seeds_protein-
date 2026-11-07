package com.ecommerce.ecommerce.order;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.ecommerce.ecommerce.user.User;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "orders")
public class ShopOrder {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "order_number", nullable = false, unique = true, length = 32)
	private String orderNumber;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 32)
	private OrderStatus status = OrderStatus.PENDING;

	@Enumerated(EnumType.STRING)
	@Column(name = "payment_method", nullable = false, length = 16)
	private PaymentMethod paymentMethod = PaymentMethod.COD;

	@Enumerated(EnumType.STRING)
	@Column(name = "payment_status", nullable = false, length = 16)
	private PaymentStatus paymentStatus = PaymentStatus.PENDING;

	@Column(nullable = false, precision = 10, scale = 2)
	private BigDecimal subtotal;

	@Column(name = "shipping_fee", nullable = false, precision = 10, scale = 2)
	private BigDecimal shippingFee = BigDecimal.ZERO;

	@Column(nullable = false, precision = 10, scale = 2)
	private BigDecimal total;

	@Column(name = "ship_full_name", nullable = false, length = 255)
	private String shipFullName;

	@Column(name = "ship_phone", nullable = false, length = 20)
	private String shipPhone;

	@Column(name = "ship_address_line1", nullable = false, length = 255)
	private String shipAddressLine1;

	@Column(name = "ship_address_line2", length = 255)
	private String shipAddressLine2;

	@Column(name = "ship_city", nullable = false, length = 100)
	private String shipCity;

	@Column(name = "ship_state", nullable = false, length = 100)
	private String shipState;

	@Column(name = "ship_pincode", nullable = false, length = 10)
	private String shipPincode;

	@Column(name = "ship_landmark", length = 255)
	private String shipLandmark;

	@Column(name = "created_at", nullable = false)
	private LocalDateTime createdAt;

	@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<OrderItem> items = new ArrayList<>();

	@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("changedAt ASC, id ASC")
	private List<OrderStatusHistory> statusHistory = new ArrayList<>();

	protected ShopOrder() {
	}

	public ShopOrder(
			String orderNumber,
			User user,
			BigDecimal subtotal,
			BigDecimal shippingFee,
			BigDecimal total,
			String shipFullName,
			String shipPhone,
			String shipAddressLine1,
			String shipAddressLine2,
			String shipCity,
			String shipState,
			String shipPincode,
			String shipLandmark) {
		this.orderNumber = orderNumber;
		this.user = user;
		this.status = OrderStatus.PENDING;
		this.paymentMethod = PaymentMethod.COD;
		this.paymentStatus = PaymentStatus.PENDING;
		this.subtotal = subtotal;
		this.shippingFee = shippingFee;
		this.total = total;
		this.shipFullName = shipFullName;
		this.shipPhone = shipPhone;
		this.shipAddressLine1 = shipAddressLine1;
		this.shipAddressLine2 = shipAddressLine2;
		this.shipCity = shipCity;
		this.shipState = shipState;
		this.shipPincode = shipPincode;
		this.shipLandmark = shipLandmark;
		this.createdAt = LocalDateTime.now();
	}

	@PrePersist
	void onCreate() {
		if (createdAt == null) {
			createdAt = LocalDateTime.now();
		}
		if (status == null) {
			status = OrderStatus.PENDING;
		}
		if (paymentMethod == null) {
			paymentMethod = PaymentMethod.COD;
		}
		if (paymentStatus == null) {
			paymentStatus = PaymentStatus.PENDING;
		}
	}

	public void addItem(OrderItem item) {
		items.add(item);
		item.setOrder(this);
	}

	public void addStatusHistory(OrderStatus status, String note) {
		OrderStatusHistory entry = new OrderStatusHistory(status, note);
		entry.setOrder(this);
		statusHistory.add(entry);
	}

	public void setTotals(BigDecimal subtotal, BigDecimal shippingFee, BigDecimal total) {
		this.subtotal = subtotal;
		this.shippingFee = shippingFee;
		this.total = total;
	}

	public Long getId() {
		return id;
	}

	public String getOrderNumber() {
		return orderNumber;
	}

	public User getUser() {
		return user;
	}

	public OrderStatus getStatus() {
		return status;
	}

	public void setStatus(OrderStatus status) {
		this.status = status;
	}

	public PaymentMethod getPaymentMethod() {
		return paymentMethod;
	}

	public PaymentStatus getPaymentStatus() {
		return paymentStatus;
	}

	public void setPaymentStatus(PaymentStatus paymentStatus) {
		this.paymentStatus = paymentStatus;
	}

	public BigDecimal getSubtotal() {
		return subtotal;
	}

	public BigDecimal getShippingFee() {
		return shippingFee;
	}

	public BigDecimal getTotal() {
		return total;
	}

	public String getShipFullName() {
		return shipFullName;
	}

	public String getShipPhone() {
		return shipPhone;
	}

	public String getShipAddressLine1() {
		return shipAddressLine1;
	}

	public String getShipAddressLine2() {
		return shipAddressLine2;
	}

	public String getShipCity() {
		return shipCity;
	}

	public String getShipState() {
		return shipState;
	}

	public String getShipPincode() {
		return shipPincode;
	}

	public String getShipLandmark() {
		return shipLandmark;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public List<OrderItem> getItems() {
		return items;
	}

	public List<OrderStatusHistory> getStatusHistory() {
		return statusHistory;
	}
}
