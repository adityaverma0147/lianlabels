package com.clothingbrand.ecommerce.dto;

import lombok.Data;

@Data
public class CollectionBannerDto {
    private Long id;
    private String collectionName;
    private String imageUrl;
    private String linkUrl;
    private Integer sortOrder;
}
