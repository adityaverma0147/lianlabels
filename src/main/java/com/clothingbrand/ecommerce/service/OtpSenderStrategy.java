package com.clothingbrand.ecommerce.service;

public interface OtpSenderStrategy {
    void sendOtp(String recipient, String otp);
    boolean supports(String type);
}
