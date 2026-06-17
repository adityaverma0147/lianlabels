package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.repository.OtpTokenRepository;
import com.clothingbrand.ecommerce.repository.PasswordResetTokenRepository;
import com.clothingbrand.ecommerce.repository.PendingUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class TokenCleanupService {

    private final OtpTokenRepository otpTokenRepository;
    private final PendingUserRepository pendingUserRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;

    // Run every hour
    @Scheduled(fixedRate = 3600000)
    public void cleanupExpiredTokens() {
        log.info("Running scheduled cleanup of expired tokens and pending users...");
        LocalDateTime now = LocalDateTime.now();

        try {
            otpTokenRepository.deleteByExpiresAtBefore(now);
            pendingUserRepository.deleteByOtpExpiryBefore(now);
            passwordResetTokenRepository.deleteByExpiryDateBefore(now);
            log.info("Cleanup successful.");
        } catch (Exception e) {
            log.error("Failed to run cleanup task", e);
        }
    }
}
