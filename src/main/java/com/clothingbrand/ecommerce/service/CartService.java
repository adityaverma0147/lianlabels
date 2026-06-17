package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.CartItem;
import com.clothingbrand.ecommerce.model.Cart;
import com.clothingbrand.ecommerce.model.CartItemEntity;
import com.clothingbrand.ecommerce.repository.CartRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CartService {

    private final CartRepository cartRepository;
    private final HashidsService hashidsService;

    @Transactional
    public void addToCart(String cartId, CartItem item) {
        Cart cart = getOrCreateCart(cartId);
        
        Optional<CartItemEntity> existingItem = cart.getItems().stream()
                .filter(i -> i.getVariantId().equals(item.getVariantId()))
                .findFirst();

        if (existingItem.isPresent()) {
            existingItem.get().setQuantity(existingItem.get().getQuantity() + item.getQuantity());
        } else {
            CartItemEntity newItem = new CartItemEntity(null, cart, item.getProductId(), item.getVariantId(),
                    item.getProductName(), item.getSku(), item.getQuantity(), item.getPrice(), item.getImageUrl());
            cart.getItems().add(newItem);
        }

        cartRepository.save(cart);
    }

    @Transactional
    public void updateQuantity(String cartId, Long variantId, int quantity) {
        Cart cart = getOrCreateCart(cartId);

        cart.getItems().stream()
                .filter(i -> i.getVariantId().equals(variantId))
                .findFirst()
                .ifPresent(i -> i.setQuantity(quantity));

        cartRepository.save(cart);
    }

    @Transactional
    public void removeFromCart(String cartId, Long variantId) {
        Cart cart = getOrCreateCart(cartId);
        cart.getItems().removeIf(i -> i.getVariantId().equals(variantId));
        cartRepository.save(cart);
    }

    @Transactional(readOnly = true)
    public List<CartItem> getCart(String cartId) {
        return cartRepository.findById(cartId)
                .map(cart -> cart.getItems().stream()
                        .map(i -> new CartItem(i.getProductId(), i.getVariantId(), i.getProductName(),
                                hashidsService.generateSlug(i.getProductName(), i.getProductId()),
                                i.getSku(), i.getQuantity(), i.getPrice(), i.getImageUrl()))
                        .collect(Collectors.toList()))
                .orElse(new ArrayList<>());
    }

    @Transactional
    public void clearCart(String cartId) {
        cartRepository.deleteById(cartId);
    }

    private Cart getOrCreateCart(String cartId) {
        return cartRepository.findById(cartId)
                .orElse(new Cart(cartId, new ArrayList<>(), null));
    }

    @Transactional
    public void mergeCart(String guestCartId, String userCartId) {
        if (guestCartId == null || guestCartId.equals(userCartId)) return;

        Optional<Cart> guestCartOpt = cartRepository.findById(guestCartId);
        if (guestCartOpt.isEmpty()) return;

        Cart guestCart = guestCartOpt.get();
        if (guestCart.getItems().isEmpty()) return;

        Cart userCart = getOrCreateCart(userCartId);

        for (CartItemEntity guestItem : guestCart.getItems()) {
            Optional<CartItemEntity> existingItem = userCart.getItems().stream()
                    .filter(i -> i.getVariantId().equals(guestItem.getVariantId()))
                    .findFirst();

            if (existingItem.isPresent()) {
                existingItem.get().setQuantity(existingItem.get().getQuantity() + guestItem.getQuantity());
            } else {
                CartItemEntity newItem = new CartItemEntity(null, userCart, guestItem.getProductId(), guestItem.getVariantId(),
                        guestItem.getProductName(), guestItem.getSku(), guestItem.getQuantity(), guestItem.getPrice(), guestItem.getImageUrl());
                userCart.getItems().add(newItem);
            }
        }

        cartRepository.save(userCart);
        cartRepository.delete(guestCart);
    }
}
