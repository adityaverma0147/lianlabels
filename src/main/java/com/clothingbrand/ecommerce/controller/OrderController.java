package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.CheckoutRequest;
import com.clothingbrand.ecommerce.dto.CheckoutResponse;
import com.clothingbrand.ecommerce.model.Order;
import com.clothingbrand.ecommerce.model.User;
import com.clothingbrand.ecommerce.repository.UserRepository;
import com.clothingbrand.ecommerce.security.CustomUserDetails;
import com.clothingbrand.ecommerce.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    /**
     * Checkout endpoint: Creates an order with payment processing.
     * Works for both authenticated and guest users.
     */
    @PostMapping("/checkout")
    public ResponseEntity<CheckoutResponse> checkout(@Valid @RequestBody CheckoutRequest request) {
        // Get authenticated user if exists
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Optional<User> user = Optional.empty();

        if (authentication != null && authentication.isAuthenticated() && 
            !(authentication.getPrincipal() instanceof String)) {
            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            user = userRepository.findById(userDetails.getId());
        }

        CheckoutResponse response = orderService.createOrder(request, user);
        return ResponseEntity.ok(response);
    }

    /**
     * Get order history for authenticated user.
     */
    @GetMapping
    public ResponseEntity<Page<Order>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Pageable pageable = PageRequest.of(page, size);

        Page<Order> orders = orderService.getUserOrders(userDetails.getId(), pageable);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get specific order by ID or Order Number (verified ownership).
     */
    @GetMapping("/{orderIdentifier}")
    public ResponseEntity<Order> getOrder(@PathVariable String orderIdentifier) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Optional<Order> order;

        if (orderIdentifier.startsWith("ORD-")) {
            order = orderService.getOrderByNumber(orderIdentifier, userDetails.getId());
        } else {
            try {
                Long orderId = Long.parseLong(orderIdentifier);
                order = orderService.getOrderById(orderId, userDetails.getId());
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest().build();
            }
        }

        return order.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
