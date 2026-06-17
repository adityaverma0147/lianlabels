package com.clothingbrand.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDto {
    private Long id;
    private String name;
    private String slug;
    private String shortDescription;
    private String description;
    private BigDecimal basePrice;
    private BigDecimal discountPrice;
    private Integer discountPercent;
    private String imageUrl;          // primary thumbnail (first image)
    private List<String> imageUrls;   // all images (1-3)
    private String categoryName;
    private Long categoryId;
    private String brand;
    private String gender;
    private Double averageRating;
    private Integer reviewCount;
    private Integer totalStockQuantity;
    private boolean published;
    private List<ProductVariantDto> variants;
}
