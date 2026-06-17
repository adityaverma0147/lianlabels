package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.CartItem;
import com.clothingbrand.ecommerce.dto.CheckoutRequest;
import com.clothingbrand.ecommerce.dto.CheckoutResponse;
import com.clothingbrand.ecommerce.model.Order;
import com.clothingbrand.ecommerce.model.OrderItem;
import com.clothingbrand.ecommerce.model.User;
import com.clothingbrand.ecommerce.repository.OrderRepository;
import com.clothingbrand.ecommerce.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final MockPaymentService mockPaymentService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public CheckoutResponse createOrder(CheckoutRequest request, Optional<User> user) {
        try {
            // Process payment
            MockPaymentService.PaymentResult paymentResult = mockPaymentService.processPayment(
                    request.getPaymentMethod(),
                    request.getCardToken() != null ? request.getCardToken() : request.getUpiId(),
                    request.getTotal()
            );

            // Create order
            Order order = Order.builder()
                    .user(user.orElse(null)) // Null for guest checkout
                    .orderNumber("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .status("PENDING")
                    .subTotal(request.getSubtotal())
                    .taxTotal(request.getTax())
                    .shippingTotal(request.getShippingCost())
                    .grandTotal(request.getTotal())
                    .paymentIntentId(paymentResult.getPaymentIntentId())
                    .paymentStatus(paymentResult.getStatus())
                    .shippingAddressJson(serializeAddress(request))
                    .billingAddressJson(serializeAddress(request)) // Same for now
                    .discountTotal(BigDecimal.ZERO) // FIX [E-2]: properly initialize discount to zero instead of subtracting subtotal from itself
                    .build();

            // Add order items from cart
            if (request.getCartItems() != null && !request.getCartItems().isEmpty()) {
                List<OrderItem> orderItems = request.getCartItems().stream()
                        .map(cartItem -> OrderItem.builder()
                                .order(order)
                                .productVariant(com.clothingbrand.ecommerce.model.ProductVariant.builder().id(cartItem.getVariantId()).build()) // FIX: Map variant to ProductVariant entity
                                .productName(cartItem.getProductName())
                                .sku(cartItem.getSku())
                                .quantity(cartItem.getQuantity())
                                .unitPrice(cartItem.getPrice()) 
                                .totalPrice(cartItem.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()))) // FIX: Use totalPrice instead of subtotal
                                .build())
                        .collect(Collectors.toList());
                order.setOrderItems(orderItems);
            }

            Order savedOrder = orderRepository.save(order);

            log.info("Order created: orderId={}, orderNumber={}, paymentStatus={}",
                    savedOrder.getId(), savedOrder.getOrderNumber(), savedOrder.getPaymentStatus());

            return CheckoutResponse.builder()
                    .orderId(savedOrder.getId())
                    .orderNumber(savedOrder.getOrderNumber())
                    .status(savedOrder.getStatus())
                    .paymentStatus(savedOrder.getPaymentStatus())
                    .paymentIntentId(savedOrder.getPaymentIntentId())
                    .message(paymentResult.getMessage())
                    .requiresAction(paymentResult.isRequiresAction())
                    .build();

        } catch (Exception e) {
            log.error("Error creating order: {}", e.getMessage());
            return CheckoutResponse.builder()
                    .status("FAILED")
                    .paymentStatus("FAILED")
                    .message("Order creation failed: " + e.getMessage())
                    .build();
        }
    }

    @Transactional(readOnly = true)
    public Page<Order> getUserOrders(Long userId, Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable);
    }

    @Transactional(readOnly = true)
    public Optional<Order> getOrderById(Long orderId, Long userId) {
        Optional<Order> order = orderRepository.findById(orderId);
        // Verify ownership if user is provided (checking for null user to prevent NPE on guest orders)
        if (order.isPresent() && userId != null && order.get().getUser() != null && !order.get().getUser().getId().equals(userId)) { // FIX [E-3]: Added null check for getUser() to prevent NPE
            return Optional.empty();
        }
        return order;
    }

    @Transactional(readOnly = true)
    public Optional<Order> getOrderByNumber(String orderNumber, Long userId) {
        Optional<Order> order = orderRepository.findByOrderNumber(orderNumber);
        if (order.isPresent() && userId != null && order.get().getUser() != null && !order.get().getUser().getId().equals(userId)) {
            return Optional.empty();
        }
        return order;
    }

    private String serializeAddress(CheckoutRequest request) {
        try {
            var address = new java.util.HashMap<>();
            address.put("firstName", request.getFirstName());
            address.put("lastName", request.getLastName());
            address.put("email", request.getEmail());
            address.put("phone", request.getPhone());
            address.put("addressLine1", request.getAddressLine1());
            address.put("addressLine2", request.getAddressLine2());
            address.put("city", request.getCity());
            address.put("state", request.getState());
            address.put("postalCode", request.getPostalCode());
            address.put("country", request.getCountry());
            return objectMapper.writeValueAsString(address);
        } catch (Exception e) {
            log.warn("Failed to serialize address");
            return "{}";
        }
    }
}
