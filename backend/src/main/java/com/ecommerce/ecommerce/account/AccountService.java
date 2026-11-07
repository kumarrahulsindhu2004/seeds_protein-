package com.ecommerce.ecommerce.account;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.account.dto.UpdateProfileRequest;
import com.ecommerce.ecommerce.auth.dto.UserResponse;
import com.ecommerce.ecommerce.user.User;
import com.ecommerce.ecommerce.user.UserRepository;

@Service
public class AccountService {

	private final CurrentUserService currentUserService;
	private final UserRepository userRepository;

	public AccountService(CurrentUserService currentUserService, UserRepository userRepository) {
		this.currentUserService = currentUserService;
		this.userRepository = userRepository;
	}

	@Transactional(readOnly = true)
	public UserResponse getProfile() {
		return toResponse(currentUserService.requireCurrentUser());
	}

	@Transactional
	public UserResponse updateProfile(UpdateProfileRequest request) {
		User user = currentUserService.requireCurrentUser();
		user.setName(request.name().trim());
		user.setPhone(blankToNull(request.phone()));
		return toResponse(userRepository.save(user));
	}

	private UserResponse toResponse(User user) {
		return new UserResponse(
				user.getId(),
				user.getName(),
				user.getEmail(),
				user.getPhone(),
				user.getRole().name());
	}

	private String blankToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}
