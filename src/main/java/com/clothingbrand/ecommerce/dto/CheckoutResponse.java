package com.clothingbrand.ecommerce.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CheckoutResponse {

    private Long orderId;
    private String orderNumber;
    private String status; // PENDING, CONFIRMED, PROCESSING
    private String paymentStatus; // PENDING, PAID, FAILED
    private String message;

    // These would normally come from payment gateway
    private String paymentIntentId;
    private boolean requiresAction; // For 3D Secure or other verification
}
