package com.ecommerce.ecommerce.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.ecommerce.ecommerce.user.Role;
import com.ecommerce.ecommerce.user.User;
import com.ecommerce.ecommerce.user.UserRepository;

@Component
public class AdminSeeder implements CommandLineRunner {

	private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final String name;
	private final String email;
	private final String password;

	public AdminSeeder(
			UserRepository userRepository,
			PasswordEncoder passwordEncoder,
			@Value("${app.admin.name}") String name,
			@Value("${app.admin.email}") String email,
			@Value("${app.admin.password}") String password) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.name = name;
		this.email = email;
		this.password = password;
	}

	@Override
	public void run(String... args) {
		String adminEmail = email.trim().toLowerCase();
		if (userRepository.existsByEmail(adminEmail)) {
			return;
		}
		userRepository.save(new User(
				name.trim(),
				adminEmail,
				passwordEncoder.encode(password),
				null,
				Role.ADMIN));
		log.info("Created admin user {}", adminEmail);
	}
}
