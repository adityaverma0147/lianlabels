package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.WishlistItem;
import com.clothingbrand.ecommerce.model.Product;
import com.clothingbrand.ecommerce.model.Wishlist;
import com.clothingbrand.ecommerce.model.WishlistItemEntity;
import com.clothingbrand.ecommerce.repository.ProductRepository;
import com.clothingbrand.ecommerce.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final HashidsService hashidsService;

    @Transactional(readOnly = true)
    public List<WishlistItem> getWishlist(String wishlistId) {
        return wishlistRepository.findById(wishlistId)
                .map(wishlist -> wishlist.getItems().stream()
                        .map(this::mapToDto)
                        .collect(Collectors.toList()))
                .orElse(List.of());
    }

    @Transactional
    public void addToWishlist(String wishlistId, WishlistItem itemDto) {
        Wishlist wishlist = wishlistRepository.findById(wishlistId).orElseGet(() -> {
            Wishlist newWishlist = new Wishlist();
            newWishlist.setWishlistId(wishlistId);
            return newWishlist;
        });

        // Check if item already exists
        boolean exists = wishlist.getItems().stream()
                .anyMatch(item -> item.getProductId().equals(itemDto.getProductId()));

        if (!exists) {
            WishlistItemEntity entity = new WishlistItemEntity();
            entity.setWishlist(wishlist);
            entity.setProductId(itemDto.getProductId());
            entity.setProductName(itemDto.getProductName());
            entity.setPrice(itemDto.getPrice());
            entity.setImageUrl(itemDto.getImageUrl());
            wishlist.getItems().add(entity);
            wishlistRepository.save(wishlist);
        }
    }

    @Transactional
    public void removeFromWishlist(String wishlistId, Long productId) {
        wishlistRepository.findById(wishlistId).ifPresent(wishlist -> {
            boolean removed = wishlist.getItems().removeIf(item -> item.getProductId().equals(productId));
            if (removed) {
                wishlistRepository.save(wishlist);
            }
        });
    }

    @Transactional
    public void clearWishlist(String wishlistId) {
        wishlistRepository.findById(wishlistId).ifPresent(wishlist -> {
            wishlist.getItems().clear();
            wishlistRepository.save(wishlist);
        });
    }

    private WishlistItem mapToDto(WishlistItemEntity entity) {
        WishlistItem dto = new WishlistItem();
        dto.setProductId(entity.getProductId());
        dto.setProductName(entity.getProductName());
        dto.setProductSlug(hashidsService.generateSlug(entity.getProductName(), entity.getProductId()));
        dto.setPrice(entity.getPrice());
        dto.setImageUrl(entity.getImageUrl());
        
        // Calculate outOfStock
        productRepository.findById(entity.getProductId()).ifPresent(product -> {
            boolean isOutOfStock = product.getVariants().isEmpty() || 
                product.getVariants().stream().allMatch(v -> v.getStockQuantity() <= 0);
            dto.setIsOutOfStock(isOutOfStock);
        });
        
        return dto;
    }

    @Transactional
    public void mergeWishlist(String guestWishlistId, String userWishlistId) {
        if (guestWishlistId == null || guestWishlistId.equals(userWishlistId)) return;

        Optional<Wishlist> guestWishlistOpt = wishlistRepository.findById(guestWishlistId);
        if (guestWishlistOpt.isEmpty()) return;

        Wishlist guestWishlist = guestWishlistOpt.get();
        if (guestWishlist.getItems().isEmpty()) return;

        Wishlist userWishlist = wishlistRepository.findById(userWishlistId).orElseGet(() -> {
            Wishlist newWishlist = new Wishlist();
            newWishlist.setWishlistId(userWishlistId);
            return newWishlist;
        });

        for (WishlistItemEntity guestItem : guestWishlist.getItems()) {
            boolean exists = userWishlist.getItems().stream()
                    .anyMatch(item -> item.getProductId().equals(guestItem.getProductId()));

            if (!exists) {
                WishlistItemEntity entity = new WishlistItemEntity();
                entity.setWishlist(userWishlist);
                entity.setProductId(guestItem.getProductId());
                entity.setProductName(guestItem.getProductName());
                entity.setPrice(guestItem.getPrice());
                entity.setImageUrl(guestItem.getImageUrl());
                userWishlist.getItems().add(entity);
            }
        }

        wishlistRepository.save(userWishlist);
        wishlistRepository.delete(guestWishlist);
    }
}
