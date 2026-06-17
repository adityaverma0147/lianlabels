package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.CreateReviewRequest;
import com.clothingbrand.ecommerce.dto.ReviewDto;
import com.clothingbrand.ecommerce.exception.ResourceNotFoundException;
import com.clothingbrand.ecommerce.model.Order;
import com.clothingbrand.ecommerce.model.Product;
import com.clothingbrand.ecommerce.model.Review;
import com.clothingbrand.ecommerce.model.User;
import com.clothingbrand.ecommerce.repository.OrderRepository;
import com.clothingbrand.ecommerce.repository.ProductRepository;
import com.clothingbrand.ecommerce.repository.ReviewRepository;
import com.clothingbrand.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    @Transactional(readOnly = true)
    public Page<ReviewDto> getReviewsForProduct(Long productId, Pageable pageable) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId, pageable)
                .map(this::mapToDto);
    }

    @Transactional
    public ReviewDto addReview(Long productId, Long userId, CreateReviewRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // Check if user already reviewed this product
        if (reviewRepository.existsByProductIdAndUserId(productId, userId)) {
            throw new IllegalStateException("You have already reviewed this product");
        }

        // Verify purchase — removed per user request: logged in customers can write reviews
        // boolean hasPurchased = verifyPurchase(userId, productId);
        // if (!hasPurchased) {
        //     throw new IllegalStateException("You can only review products you have purchased");
        // }

        Review review = Review.builder()
                .product(product)
                .user(user)
                .rating(request.getRating())
                .title(request.getTitle())
                .comment(request.getComment())
                .build();

        review = reviewRepository.save(review);

        // Update cached rating stats on Product
        updateProductRatingStats(productId);

        return mapToDto(review);
    }

    @Transactional
    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + reviewId));

        if (!review.getUser().getId().equals(userId)) {
            throw new IllegalStateException("You can only delete your own reviews");
        }

        Long productId = review.getProduct().getId();
        reviewRepository.delete(review);

        // Update cached rating stats on Product
        updateProductRatingStats(productId);
    }

    @Transactional(readOnly = true)
    public boolean hasUserReviewed(Long productId, Long userId) {
        return reviewRepository.existsByProductIdAndUserId(productId, userId);
    }

    @Transactional(readOnly = true)
    public boolean hasUserPurchased(Long productId, Long userId) {
        return verifyPurchase(userId, productId);
    }

    private boolean verifyPurchase(Long userId, Long productId) {
        // Check if user has any order with status DELIVERED/CONFIRMED that contains
        // an OrderItem whose ProductVariant belongs to this Product
        Page<Order> userOrders = orderRepository.findByUserId(userId,
                org.springframework.data.domain.PageRequest.of(0, 100));

        return userOrders.getContent().stream()
                .filter(order -> "DELIVERED".equals(order.getStatus()) ||
                        "CONFIRMED".equals(order.getStatus()) ||
                        "SHIPPED".equals(order.getStatus()))
                .flatMap(order -> order.getOrderItems().stream())
                .anyMatch(item -> item.getProductVariant() != null &&
                        item.getProductVariant().getProduct() != null &&
                        item.getProductVariant().getProduct().getId().equals(productId));
    }

    private void updateProductRatingStats(Long productId) {
        Product product = productRepository.findById(productId).orElse(null);
        if (product == null) return;

        Double avgRating = reviewRepository.averageRatingByProductId(productId);
        long count = reviewRepository.countByProductId(productId);

        product.setAverageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0);
        product.setReviewCount((int) count);
        productRepository.save(product);
    }

    private ReviewDto mapToDto(Review review) {
        String userName = "Anonymous";
        if (review.getUser() != null) {
            String first = review.getUser().getFirstName();
            String last = review.getUser().getLastName();
            if (first != null && last != null) {
                userName = first + " " + last.charAt(0) + ".";
            } else if (first != null) {
                userName = first;
            }
        }

        return ReviewDto.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .userName(userName)
                .rating(review.getRating())
                .title(review.getTitle())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
