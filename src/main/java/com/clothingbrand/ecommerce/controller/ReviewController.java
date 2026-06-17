package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.CreateReviewRequest;
import com.clothingbrand.ecommerce.dto.ReviewDto;
import com.clothingbrand.ecommerce.security.CustomUserDetails;
import com.clothingbrand.ecommerce.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    /**
     * Get reviews for a product (public).
     */
    @GetMapping("/api/products/{productId}/reviews")
    public ResponseEntity<Page<ReviewDto>> getReviews(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(reviewService.getReviewsForProduct(productId, pageable));
    }

    /**
     * Submit a review (authenticated, must have purchased).
     */
    @PostMapping("/api/products/{productId}/reviews")
    public ResponseEntity<?> addReview(
            @PathVariable Long productId,
            @Valid @RequestBody CreateReviewRequest request) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() instanceof String) {
            return ResponseEntity.status(401).body(Map.of("error", "You must be logged in to review"));
        }

        CustomUserDetails userDetails = (CustomUserDetails) auth.getPrincipal();

        try {
            ReviewDto review = reviewService.addReview(productId, userDetails.getId(), request);
            return ResponseEntity.ok(review);
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Delete own review (authenticated).
     */
    @DeleteMapping("/api/reviews/{reviewId}")
    public ResponseEntity<?> deleteReview(@PathVariable Long reviewId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() instanceof String) {
            return ResponseEntity.status(401).build();
        }

        CustomUserDetails userDetails = (CustomUserDetails) auth.getPrincipal();

        try {
            reviewService.deleteReview(reviewId, userDetails.getId());
            return ResponseEntity.ok().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Check if current user can review / has reviewed (authenticated).
     */
    @GetMapping("/api/products/{productId}/reviews/status")
    public ResponseEntity<?> getReviewStatus(@PathVariable Long productId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() instanceof String) {
            return ResponseEntity.ok(Map.of("canReview", false, "hasReviewed", false, "hasPurchased", false));
        }

        CustomUserDetails userDetails = (CustomUserDetails) auth.getPrincipal();
        boolean hasReviewed = reviewService.hasUserReviewed(productId, userDetails.getId());
        boolean hasPurchased = reviewService.hasUserPurchased(productId, userDetails.getId());

        return ResponseEntity.ok(Map.of(
                "canReview", !hasReviewed,
                "hasReviewed", hasReviewed,
                "hasPurchased", hasPurchased
        ));
    }
}
