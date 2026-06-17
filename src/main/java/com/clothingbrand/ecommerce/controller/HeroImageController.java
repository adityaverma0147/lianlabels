package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.HeroImageDto;
import com.clothingbrand.ecommerce.service.HeroImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/hero-images")
@RequiredArgsConstructor
public class HeroImageController {

    private final HeroImageService heroImageService;

    @GetMapping
    public ResponseEntity<List<HeroImageDto>> getActiveHeroImages() {
        return ResponseEntity.ok(heroImageService.getActiveHeroImages());
    }
}
