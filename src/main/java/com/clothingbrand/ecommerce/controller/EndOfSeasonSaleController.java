package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.EndOfSeasonSaleDto;
import com.clothingbrand.ecommerce.service.EndOfSeasonSaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/eoss")
@RequiredArgsConstructor
public class EndOfSeasonSaleController {

    private final EndOfSeasonSaleService endOfSeasonSaleService;

    @GetMapping
    public ResponseEntity<List<EndOfSeasonSaleDto>> getPublicEoss() {
        return ResponseEntity.ok(endOfSeasonSaleService.getAllEossProducts());
    }
}
