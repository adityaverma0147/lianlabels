package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.FeaturedDealDto;
import com.clothingbrand.ecommerce.service.FeaturedDealService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/featured-deals")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminFeaturedDealController {

    private final FeaturedDealService featuredDealService;

    @GetMapping
    public ResponseEntity<List<FeaturedDealDto>> getAllDeals() {
        return ResponseEntity.ok(featuredDealService.getAllFeaturedDeals());
    }

    @PostMapping
    public ResponseEntity<FeaturedDealDto> addDeal(@RequestBody Map<String, Object> payload) {
        Long productId = Long.valueOf(payload.get("productId").toString());
        int displayOrder = payload.containsKey("displayOrder") ? Integer.parseInt(payload.get("displayOrder").toString()) : 0;
        return ResponseEntity.ok(featuredDealService.addFeaturedDeal(productId, displayOrder));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FeaturedDealDto> updateDeal(@PathVariable Long id, @RequestBody Map<String, Integer> payload) {
        int displayOrder = payload.get("displayOrder");
        return ResponseEntity.ok(featuredDealService.updateDisplayOrder(id, displayOrder));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeDeal(@PathVariable Long id) {
        featuredDealService.removeFeaturedDeal(id);
        return ResponseEntity.ok().build();
    }
}
