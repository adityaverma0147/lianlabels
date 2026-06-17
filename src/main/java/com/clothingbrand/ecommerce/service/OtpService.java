package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.model.OtpToken;
import com.clothingbrand.ecommerce.repository.OtpTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OtpService {

    private final OtpTokenRepository otpTokenRepository;
    private final List<OtpSenderStrategy> otpSenders;
    private static final long OTP_TTL_MINUTES = 10;

    public void generateAndSendOtp(String identifier, String type) {
        String otp = generateNumericOtp(6);
        
        OtpToken otpToken = new OtpToken(identifier, otp, LocalDateTime.now().plusMinutes(OTP_TTL_MINUTES));
        otpTokenRepository.save(otpToken);

        OtpSenderStrategy strategy = otpSenders.stream()
                .filter(s -> s.supports(type))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unsupported OTP strategy type: " + type));

        strategy.sendOtp(identifier, otp);
    }

    public boolean validateOtp(String identifier, String otp) {
        Optional<OtpToken> optionalToken = otpTokenRepository.findById(identifier);
        
        if (optionalToken.isPresent()) {
            OtpToken storedToken = optionalToken.get();
            if (storedToken.getOtp().equals(otp) && storedToken.getExpiresAt().isAfter(LocalDateTime.now())) {
                otpTokenRepository.delete(storedToken);
                return true;
            }
        }
        return false;
    }

    private String generateNumericOtp(int length) {
        SecureRandom random = new SecureRandom();
        StringBuilder otp = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            otp.append(random.nextInt(10));
        }
        return otp.toString();
    }
}
