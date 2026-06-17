package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.CategoryDto;
import com.clothingbrand.ecommerce.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// FIX [F1] — public read-only categories endpoint used by the storefront
// SecurityConfig already permits /api/categories/**
@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<CategoryDto>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }
}
