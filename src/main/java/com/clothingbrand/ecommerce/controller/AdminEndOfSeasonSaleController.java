package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.EndOfSeasonSaleDto;
import com.clothingbrand.ecommerce.service.EndOfSeasonSaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/eoss")
@RequiredArgsConstructor
public class AdminEndOfSeasonSaleController {

    private final EndOfSeasonSaleService endOfSeasonSaleService;

    @GetMapping
    public ResponseEntity<List<EndOfSeasonSaleDto>> getAllEoss() {
        return ResponseEntity.ok(endOfSeasonSaleService.getAllEossProducts());
    }

    @PostMapping("/{productId}")
    public ResponseEntity<EndOfSeasonSaleDto> addEoss(@PathVariable Long productId) {
        return ResponseEntity.ok(endOfSeasonSaleService.addEossProduct(productId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeEoss(@PathVariable Long id) {
        endOfSeasonSaleService.removeEossProduct(id);
        return ResponseEntity.ok().build();
    }
}
