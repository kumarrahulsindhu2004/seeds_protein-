package com.ecommerce.ecommerce.order;

import java.time.LocalDateTime;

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
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "order_status_history")
public class OrderStatusHistory {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "order_id", nullable = false)
	private ShopOrder order;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 32)
	private OrderStatus status;

	@Column(length = 255)
	private String note;

	@Column(name = "changed_at", nullable = false)
	private LocalDateTime changedAt;

	protected OrderStatusHistory() {
	}

	public OrderStatusHistory(OrderStatus status, String note) {
		this.status = status;
		this.note = note;
		this.changedAt = LocalDateTime.now();
	}

	@PrePersist
	void onCreate() {
		if (changedAt == null) {
			changedAt = LocalDateTime.now();
		}
	}

	void setOrder(ShopOrder order) {
		this.order = order;
	}

	public Long getId() {
		return id;
	}

	public OrderStatus getStatus() {
		return status;
	}

	public String getNote() {
		return note;
	}

	public LocalDateTime getChangedAt() {
		return changedAt;
	}
}
