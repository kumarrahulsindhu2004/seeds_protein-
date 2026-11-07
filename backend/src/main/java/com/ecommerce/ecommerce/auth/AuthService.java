package com.ecommerce.ecommerce.auth;

import java.time.LocalDateTime;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.ecommerce.auth.dto.AuthResponse;
import com.ecommerce.ecommerce.auth.dto.LoginRequest;
import com.ecommerce.ecommerce.auth.dto.RegisterRequest;
import com.ecommerce.ecommerce.auth.dto.UserResponse;
import com.ecommerce.ecommerce.exception.EmailAlreadyExistsException;
import com.ecommerce.ecommerce.exception.UnauthorizedException;
import com.ecommerce.ecommerce.security.JwtService;
import com.ecommerce.ecommerce.user.Role;
import com.ecommerce.ecommerce.user.User;
import com.ecommerce.ecommerce.user.UserRepository;

@Service
public class AuthService {

	private static final String INVALID_CREDENTIALS = "Invalid email or password";

	private final UserRepository userRepository;
	private final RevokedTokenRepository revokedTokenRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;

	public AuthService(
			UserRepository userRepository,
			RevokedTokenRepository revokedTokenRepository,
			PasswordEncoder passwordEncoder,
			JwtService jwtService) {
		this.userRepository = userRepository;
		this.revokedTokenRepository = revokedTokenRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
	}

	@Transactional
	public AuthResponse register(RegisterRequest request) {
		String email = normalizeEmail(request.email());
		if (userRepository.existsByEmail(email)) {
			throw new EmailAlreadyExistsException();
		}
		String phone = blankToNull(request.phone());
		User user = new User(
				request.name().trim(),
				email,
				passwordEncoder.encode(request.password()),
				phone,
				Role.USER);
		user = userRepository.save(user);
		return toAuthResponse(user);
	}

	public AuthResponse login(LoginRequest request) {
		String email = normalizeEmail(request.email());
		User user = userRepository.findByEmail(email).orElse(null);
		if (user == null || !user.isEnabled() || !passwordEncoder.matches(request.password(), user.getPassword())) {
			throw new UnauthorizedException(INVALID_CREDENTIALS);
		}
		return toAuthResponse(user);
	}

	@Transactional
	public void logout(String authorizationHeader) {
		String token = bearerToken(authorizationHeader);
		String tokenHash = jwtService.sha256Hex(token);
		if (revokedTokenRepository.existsByTokenHash(tokenHash)) {
			return;
		}
		revokedTokenRepository.save(new RevokedToken(
				tokenHash,
				jwtService.extractExpiration(token),
				LocalDateTime.now()));
	}

	public UserResponse me() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication == null || authentication.getName() == null) {
			throw new UnauthorizedException("Unauthorized");
		}
		User user = userRepository.findByEmail(authentication.getName())
				.orElseThrow(() -> new UnauthorizedException("Unauthorized"));
		return new UserResponse(
				user.getId(),
				user.getName(),
				user.getEmail(),
				user.getPhone(),
				user.getRole().name());
	}

	private AuthResponse toAuthResponse(User user) {
		String token = jwtService.generateToken(user.getEmail(), user.getRole());
		return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole().name());
	}

	private String bearerToken(String authorizationHeader) {
		if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
			throw new UnauthorizedException("Unauthorized");
		}
		String token = authorizationHeader.substring(7).trim();
		if (token.isEmpty()) {
			throw new UnauthorizedException("Unauthorized");
		}
		return token;
	}

	private String normalizeEmail(String email) {
		return email.trim().toLowerCase();
	}

	private String blankToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}
