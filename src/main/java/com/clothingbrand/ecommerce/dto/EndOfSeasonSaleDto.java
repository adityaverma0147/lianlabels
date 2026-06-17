package com.clothingbrand.ecommerce.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EndOfSeasonSaleDto {
    private Long id;
    private Long productId;
    private String productName;
    private String productSlug;
    private String productCategory;
    private String productMainImage;
    private BigDecimal productBasePrice;
    private BigDecimal productDiscountPrice;
}
