package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.CartItem;
import com.clothingbrand.ecommerce.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping("/{cartId}")
    public ResponseEntity<List<CartItem>> getCart(@PathVariable String cartId) {
        return ResponseEntity.ok(cartService.getCart(cartId));
    }

    @PostMapping("/{cartId}/items")
    public ResponseEntity<Void> addToCart(
            @PathVariable String cartId,
            @RequestBody CartItem item) {
        cartService.addToCart(cartId, item);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{cartId}/items/{variantId}")
    public ResponseEntity<Void> updateQuantity(
            @PathVariable String cartId,
            @PathVariable Long variantId,
            @RequestParam int quantity) {
        cartService.updateQuantity(cartId, variantId, quantity);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{cartId}/items/{variantId}")
    public ResponseEntity<Void> removeFromCart(
            @PathVariable String cartId,
            @PathVariable Long variantId) {
        cartService.removeFromCart(cartId, variantId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{cartId}")
    public ResponseEntity<Void> clearCart(@PathVariable String cartId) {
        cartService.clearCart(cartId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/merge")
    public ResponseEntity<Void> mergeCart(
            @RequestParam String guestCartId,
            @RequestParam String userCartId) {
        cartService.mergeCart(guestCartId, userCartId);
        return ResponseEntity.ok().build();
    }
}
