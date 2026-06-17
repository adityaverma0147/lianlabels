package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.AddressDto;
import com.clothingbrand.ecommerce.security.CustomUserDetails;
import com.clothingbrand.ecommerce.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    /**
     * Get all addresses for the authenticated user
     */
    @GetMapping
    public ResponseEntity<List<AddressDto>> getUserAddresses() {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(addressService.getUserAddresses(userId));
    }

    /**
     * Get a specific address
     */
    @GetMapping("/{id}")
    public ResponseEntity<AddressDto> getAddress(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(addressService.getAddress(id, userId));
    }

    /**
     * Create a new address
     */
    @PostMapping
    public ResponseEntity<AddressDto> createAddress(@Valid @RequestBody AddressDto dto) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(addressService.createAddress(userId, dto));
    }

    /**
     * Update an existing address
     */
    @PutMapping("/{id}")
    public ResponseEntity<AddressDto> updateAddress(
            @PathVariable Long id,
            @Valid @RequestBody AddressDto dto) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(addressService.updateAddress(id, userId, dto));
    }

    /**
     * Delete an address
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        addressService.deleteAddress(id, userId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Set an address as default
     */
    @PostMapping("/{id}/set-default")
    public ResponseEntity<AddressDto> setDefaultAddress(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(addressService.setDefaultAddress(id, userId));
    }

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        return userDetails.getId();
    }
}
