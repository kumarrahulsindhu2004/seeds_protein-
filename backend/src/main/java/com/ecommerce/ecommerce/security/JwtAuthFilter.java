package com.ecommerce.ecommerce.security;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.ecommerce.ecommerce.auth.RevokedTokenRepository;
import com.ecommerce.ecommerce.user.User;
import com.ecommerce.ecommerce.user.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

	private final JwtService jwtService;
	private final UserRepository userRepository;
	private final RevokedTokenRepository revokedTokenRepository;

	public JwtAuthFilter(
			JwtService jwtService,
			UserRepository userRepository,
			RevokedTokenRepository revokedTokenRepository) {
		this.jwtService = jwtService;
		this.userRepository = userRepository;
		this.revokedTokenRepository = revokedTokenRepository;
	}

	@Override
	protected void doFilterInternal(
			HttpServletRequest request,
			HttpServletResponse response,
			FilterChain filterChain) throws ServletException, IOException {
		String header = request.getHeader(HttpHeaders.AUTHORIZATION);
		if (header != null && header.startsWith("Bearer ")) {
			String token = header.substring(7).trim();
			if (!token.isEmpty()) {
				authenticate(token);
			}
		}
		filterChain.doFilter(request, response);
	}

	private void authenticate(String token) {
		try {
			String email = jwtService.extractEmail(token);
			if (email == null || revokedTokenRepository.existsByTokenHash(jwtService.sha256Hex(token))) {
				return;
			}
			User user = userRepository.findByEmail(email).orElse(null);
			if (user == null || !user.isEnabled()) {
				return;
			}
			UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
					user.getEmail(),
					null,
					List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
			SecurityContextHolder.getContext().setAuthentication(authentication);
		}
		catch (RuntimeException ex) {
			SecurityContextHolder.clearContext();
		}
	}
}
