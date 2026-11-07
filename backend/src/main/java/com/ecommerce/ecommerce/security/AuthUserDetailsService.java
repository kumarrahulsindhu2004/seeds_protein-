package com.ecommerce.ecommerce.security;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.ecommerce.ecommerce.user.UserRepository;

@Service
public class AuthUserDetailsService implements UserDetailsService {

	private final UserRepository userRepository;

	public AuthUserDetailsService(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	@Override
	public UserDetails loadUserByUsername(String username) {
		String email = username == null ? "" : username.trim().toLowerCase();
		return userRepository.findByEmail(email)
				.map(AuthUserDetails::new)
				.orElseThrow(() -> new UsernameNotFoundException("Invalid email or password"));
	}
}
