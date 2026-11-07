package com.ecommerce.ecommerce.user;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.ecommerce.user.dto.AdminCustomerResponse;

@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController {

	private final AdminCustomerService adminCustomerService;

	public AdminCustomerController(AdminCustomerService adminCustomerService) {
		this.adminCustomerService = adminCustomerService;
	}

	@GetMapping
	public List<AdminCustomerResponse> list() {
		return adminCustomerService.listCustomers();
	}
}