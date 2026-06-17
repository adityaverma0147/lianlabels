package com.clothingbrand.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantDto {
    private Long id;
    private String sku;
    private String size;
    private String color;
    private String material;
    private String fitType;
    private Integer stockQuantity;
    private BigDecimal priceAdjustment;
}
