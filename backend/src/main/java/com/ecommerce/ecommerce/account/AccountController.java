package com.ecommerce.ecommerce.account;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.ecommerce.account.dto.UpdateProfileRequest;
import com.ecommerce.ecommerce.auth.dto.UserResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/account")
public class AccountController {

	private final AccountService accountService;

	public AccountController(AccountService accountService) {
		this.accountService = accountService;
	}

	@GetMapping("/profile")
	public UserResponse getProfile() {
		return accountService.getProfile();
	}

	@PutMapping("/profile")
	public UserResponse updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
		return accountService.updateProfile(request);
	}
}
