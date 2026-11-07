package com.ecommerce.ecommerce.auth;

import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RevokedTokenRepository extends JpaRepository<RevokedToken, Long> {

	boolean existsByTokenHash(String tokenHash);

	int deleteByExpiresAtBefore(LocalDateTime dateTime);
}
