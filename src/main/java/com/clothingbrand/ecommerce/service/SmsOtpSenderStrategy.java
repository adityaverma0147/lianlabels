package com.clothingbrand.ecommerce.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class SmsOtpSenderStrategy implements OtpSenderStrategy {

    @Override
    public void sendOtp(String recipient, String otp) {
        // Placeholder for future SMS integration (e.g., Twilio, Vonage)
        log.info("Sending OTP via SMS to {}: {}", recipient, otp);
        log.warn("SMS integration is currently running in mock mode. Real SMS was not sent.");
    }

    @Override
    public boolean supports(String type) {
        return "SMS".equalsIgnoreCase(type);
    }
}
