package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.WishlistItem;
import com.clothingbrand.ecommerce.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping("/{wishlistId}")
    public ResponseEntity<List<WishlistItem>> getWishlist(@PathVariable String wishlistId) {
        return ResponseEntity.ok(wishlistService.getWishlist(wishlistId));
    }

    @PostMapping("/{wishlistId}/items")
    public ResponseEntity<Void> addToWishlist(
            @PathVariable String wishlistId,
            @RequestBody WishlistItem item) {
        wishlistService.addToWishlist(wishlistId, item);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{wishlistId}/items/{productId}")
    public ResponseEntity<Void> removeFromWishlist(
            @PathVariable String wishlistId,
            @PathVariable Long productId) {
        wishlistService.removeFromWishlist(wishlistId, productId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{wishlistId}")
    public ResponseEntity<Void> clearWishlist(@PathVariable String wishlistId) {
        wishlistService.clearWishlist(wishlistId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/merge")
    public ResponseEntity<Void> mergeWishlist(
            @RequestParam String guestWishlistId,
            @RequestParam String userWishlistId) {
        wishlistService.mergeWishlist(guestWishlistId, userWishlistId);
        return ResponseEntity.ok().build();
    }
}
