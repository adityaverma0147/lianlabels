package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.ProductDto;
import com.clothingbrand.ecommerce.service.ProductService;
import com.clothingbrand.ecommerce.service.HashidsService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final HashidsService hashidsService;

    // FIX [F1] — added optional ?category= query param to filter by category name
    // (slug)
    @org.springframework.cache.annotation.Cacheable("products")
    @GetMapping
    public ResponseEntity<Page<ProductDto>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String category) {

        Pageable pageable = PageRequest.of(page, size);

        if (StringUtils.hasText(category)) {
            return ResponseEntity.ok(productService.getAllProductsByCategory(category, pageable));
        }
        return ResponseEntity.ok(productService.getAllProducts(pageable));
    }

    @GetMapping("/advanced-search")
    public ResponseEntity<Page<ProductDto>> getProductsAdvanced(
            @RequestParam(required = false) String searchKeyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) java.util.List<Long> subcategories,
            @RequestParam(required = false) java.util.List<String> colors,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer minDiscount,
            @RequestParam(required = false) String sort) {
        
        org.springframework.data.domain.Sort sortObj = org.springframework.data.domain.Sort.unsorted();
        if (sort != null && !sort.isEmpty()) {
            String[] parts = sort.split(",");
            if (parts.length == 2) {
                sortObj = org.springframework.data.domain.Sort.by(
                    parts[1].equalsIgnoreCase("desc") ? org.springframework.data.domain.Sort.Direction.DESC : org.springframework.data.domain.Sort.Direction.ASC, 
                    parts[0]);
            } else {
                sortObj = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, parts[0]);
            }
        }
        
        Pageable pageable = PageRequest.of(page, size, sortObj);
        return ResponseEntity.ok(productService.getProductsAdvanced(
                searchKeyword, category, subcategories, colors, minPrice, maxPrice, minDiscount, pageable));
    }

    @GetMapping("/random")
    public ResponseEntity<java.util.List<ProductDto>> getRandomProducts(
            @RequestParam(defaultValue = "4") int count,
            @RequestParam(required = false) java.util.List<Long> exclude) {
        return ResponseEntity.ok(productService.getRandomProducts(count, exclude));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDto> getProductById(@PathVariable String id) {
        Long productId = hashidsService.extractIdFromSlug(id);
        if (productId == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(productService.getProductById(productId));
    }

    @GetMapping("/{id}/similar")
    public ResponseEntity<java.util.List<ProductDto>> getSimilarProducts(
            @PathVariable String id,
            @RequestParam(defaultValue = "8") int limit) {
        Long productId = hashidsService.extractIdFromSlug(id);
        if (productId == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(productService.getSimilarProducts(productId, limit));
    }
}
