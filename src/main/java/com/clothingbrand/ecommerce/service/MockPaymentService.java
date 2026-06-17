package com.clothingbrand.ecommerce.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@Slf4j
public class MockPaymentService {

    /**
     * Simulates a payment processing with mock logic.
     * In production, this would integrate with Stripe, PayPal, etc.
     */
    public PaymentResult processPayment(String paymentMethod, String token, java.math.BigDecimal amount) {
        String paymentIntentId = "mock_" + UUID.randomUUID().toString();

        // Simulate 95% success rate for demo
        boolean success = Math.random() > 0.05;

        log.info("Processing mock payment: method={}, amount={}, success={}", paymentMethod, amount, success);

        return PaymentResult.builder()
                .paymentIntentId(paymentIntentId)
                .success(success)
                .status(success ? "PAID" : "FAILED")
                .message(success ? "Payment processed successfully" : "Payment declined (simulated)")
                .requiresAction(false)
                .build();
    }

    @lombok.Getter
    @lombok.Setter
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    @lombok.Builder
    public static class PaymentResult {
        private String paymentIntentId;
        private boolean success;
        private String status;
        private String message;
        private boolean requiresAction;
    }
}
