package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.HeroImageDto;
import com.clothingbrand.ecommerce.service.HeroImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/hero-images")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminHeroImageController {

    private final HeroImageService heroImageService;

    @GetMapping
    public ResponseEntity<List<HeroImageDto>> getAllHeroImages() {
        return ResponseEntity.ok(heroImageService.getAllHeroImages());
    }

    @PostMapping
    public ResponseEntity<HeroImageDto> createHeroImage(@RequestBody HeroImageDto dto) {
        return ResponseEntity.ok(heroImageService.createHeroImage(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HeroImageDto> updateHeroImage(@PathVariable Long id, @RequestBody HeroImageDto dto) {
        return ResponseEntity.ok(heroImageService.updateHeroImage(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHeroImage(@PathVariable Long id) {
        heroImageService.deleteHeroImage(id);
        return ResponseEntity.noContent().build();
    }
}
