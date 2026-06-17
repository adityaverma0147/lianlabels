package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.CreateProductRequest;
import com.clothingbrand.ecommerce.dto.ProductDto;
import com.clothingbrand.ecommerce.dto.UpdateProductRequest;
import com.clothingbrand.ecommerce.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminProductController {

    private final ProductService productService;

    // FIX [H2] — @Valid added to trigger bean validation on CreateProductRequest
    @PostMapping
    public ResponseEntity<ProductDto> createProduct(@Valid @RequestBody CreateProductRequest request) {
        return ResponseEntity.ok(productService.createProduct(request));
    }

    @GetMapping
    public ResponseEntity<org.springframework.data.domain.Page<ProductDto>> getAllProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        return ResponseEntity.ok(productService.getAllProductsAdmin(search, categoryId, org.springframework.data.domain.PageRequest.of(page, size)));
    }

    // FIX [F2] — new update endpoint
    @PutMapping("/{id}")
    public ResponseEntity<ProductDto> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductRequest request) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/stock")
    public ResponseEntity<ProductDto> toggleOutOfStock(@PathVariable Long id) {
        return ResponseEntity.ok(productService.toggleOutOfStock(id));
    }

    @PatchMapping("/{id}/publish")
    public ResponseEntity<ProductDto> togglePublished(@PathVariable Long id) {
        return ResponseEntity.ok(productService.togglePublished(id));
    }
}
