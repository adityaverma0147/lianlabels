package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.AdminStatsDto;
import com.clothingbrand.ecommerce.repository.OrderRepository;
import com.clothingbrand.ecommerce.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;

@RestController
@RequestMapping("/api/admin/stats")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<AdminStatsDto> getDashboardStats() {
        AdminStatsDto stats = AdminStatsDto.builder()
                .totalSales(orderRepository.sumTotalSales())
                .activeOrders(orderRepository.countByStatusNotIn(Arrays.asList("DELIVERED", "CANCELLED")))
                .totalProducts(productRepository.count())
                .build();
        return ResponseEntity.ok(stats);
    }
}
