package com.ecommerce.ecommerce.user;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.order.ShopOrderRepository;
import com.ecommerce.ecommerce.user.dto.AdminCustomerResponse;

@Service
public class AdminCustomerService {

	private final UserRepository userRepository;
	private final ShopOrderRepository orderRepository;

	public AdminCustomerService(UserRepository userRepository, ShopOrderRepository orderRepository) {
		this.userRepository = userRepository;
		this.orderRepository = orderRepository;
	}

	@Transactional(readOnly = true)
	public List<AdminCustomerResponse> listCustomers() {
		Map<Long, Long> orderCounts = new HashMap<>();
		for (Object[] row : orderRepository.countGroupedByUserId()) {
			orderCounts.put((Long) row[0], (Long) row[1]);
		}

		return userRepository.findByRoleOrderByCreatedAtDesc(Role.USER).stream()
				.map(user -> new AdminCustomerResponse(
						user.getId(),
						user.getName(),
						user.getEmail(),
						user.getPhone(),
						user.getRole().name(),
						user.isEnabled(),
						user.getCreatedAt(),
						orderCounts.getOrDefault(user.getId(), 0L)))
				.toList();
	}
}