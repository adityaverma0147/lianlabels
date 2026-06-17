package com.clothingbrand.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HeroImageDto {
    private Long id;
    private String imageUrl;
    private String title;
    private String subtitle;
    private String linkUrl;
    private Integer displayOrder;
    private boolean active;
}
