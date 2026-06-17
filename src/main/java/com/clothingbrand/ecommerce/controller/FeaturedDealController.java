package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.FeaturedDealDto;
import com.clothingbrand.ecommerce.service.FeaturedDealService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/featured-deals")
@RequiredArgsConstructor
public class FeaturedDealController {

    private final FeaturedDealService featuredDealService;

    @GetMapping
    public ResponseEntity<List<FeaturedDealDto>> getFeaturedDeals() {
        return ResponseEntity.ok(featuredDealService.getAllFeaturedDeals());
    }
}
