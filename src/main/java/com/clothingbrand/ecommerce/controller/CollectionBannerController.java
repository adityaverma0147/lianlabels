package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.CollectionBannerDto;
import com.clothingbrand.ecommerce.service.CollectionBannerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collection-banners")
@RequiredArgsConstructor
public class CollectionBannerController {

    private final CollectionBannerService service;

    @GetMapping
    public ResponseEntity<List<CollectionBannerDto>> getAllBanners() {
        return ResponseEntity.ok(service.getAllBanners());
    }

    @GetMapping("/collection/{collectionName}")
    public ResponseEntity<List<CollectionBannerDto>> getBannersByCollection(@PathVariable String collectionName) {
        return ResponseEntity.ok(service.getBannersByCollection(collectionName));
    }

    @PostMapping
    public ResponseEntity<CollectionBannerDto> createBanner(@RequestBody CollectionBannerDto dto) {
        return ResponseEntity.ok(service.createBanner(dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBanner(@PathVariable Long id) {
        service.deleteBanner(id);
        return ResponseEntity.noContent().build();
    }
}
