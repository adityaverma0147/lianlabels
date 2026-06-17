package com.clothingbrand.ecommerce.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

// FIX [H2] — added bean validation to all required fields
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateProductRequest {

    @NotBlank(message = "Product name is required")
    private String name;

    private String shortDescription;

    private String description;

    @NotNull(message = "Base price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
    private BigDecimal basePrice;

    private BigDecimal discountPrice;

    private Integer discountPercent;

    @NotNull(message = "Category is required")
    private Long categoryId;

    private String brand;
    private String gender;
    private String collection;

    private List<String> imageUrls;

    private List<ProductVariantDto> variants;
}
