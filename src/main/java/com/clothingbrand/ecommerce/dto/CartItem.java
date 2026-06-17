package com.clothingbrand.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CartItem implements Serializable {
    private Long productId;
    private Long variantId;
    private String productName;
    private String productSlug;
    private String sku;
    private int quantity;
    private BigDecimal price;
    private String imageUrl;
}
