package com.ecommerce.ecommerce.auth;

import java.time.LocalDateTime;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class RevokedTokenCleanup {

	private final RevokedTokenRepository revokedTokenRepository;

	public RevokedTokenCleanup(RevokedTokenRepository revokedTokenRepository) {
		this.revokedTokenRepository = revokedTokenRepository;
	}

	@Scheduled(cron = "0 0 0 * * *")
	@Transactional
	public void deleteExpiredTokens() {
		revokedTokenRepository.deleteByExpiresAtBefore(LocalDateTime.now());
	}
}
