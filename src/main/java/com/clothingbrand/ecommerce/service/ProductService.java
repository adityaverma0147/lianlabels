package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.CreateProductRequest;
import com.clothingbrand.ecommerce.dto.ProductDto;
import com.clothingbrand.ecommerce.dto.ProductVariantDto;
import com.clothingbrand.ecommerce.dto.UpdateProductRequest;
import com.clothingbrand.ecommerce.exception.ResourceNotFoundException;
import com.clothingbrand.ecommerce.model.Category;
import com.clothingbrand.ecommerce.model.Product;
import com.clothingbrand.ecommerce.model.ProductVariant;
import com.clothingbrand.ecommerce.repository.CategoryRepository;
import com.clothingbrand.ecommerce.repository.ProductRepository;
import com.clothingbrand.ecommerce.repository.ProductSpecification;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository; // FIX [H1]
    private final HashidsService hashidsService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    // FIX [F1] — now uses findByIsPublishedTrue() instead of findAll()
    @Transactional(readOnly = true)
    public Page<ProductDto> getAllProducts(Pageable pageable) {
        return productRepository.findByIsPublishedTrue(pageable).map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> getAllProductsAdmin(String search, Long categoryId, Pageable pageable) {
        Specification<Product> spec = Specification.where((root, query, cb) -> cb.conjunction());
        if (StringUtils.hasText(search)) {
            spec = spec.and(ProductSpecification.searchByKeyword(search));
        }
        if (categoryId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("category").get("id"), categoryId));
        }
        return productRepository.findAll(spec, pageable).map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getRandomProducts(int limit, List<Long> excludeIds) {
        // If exclude list is null or empty, provide a dummy ID (-1L) to prevent SQL syntax error in native NOT IN query
        List<Long> safeExcludeIds = (excludeIds == null || excludeIds.isEmpty()) ? List.of(-1L) : excludeIds;
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(0, limit);
        List<Product> randomProducts = productRepository.findRandomProducts(safeExcludeIds, pageable);
        return randomProducts.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // FIX [F1] — category filtering using ProductSpecification (already built, now actually wired)
    @Transactional(readOnly = true)
    public Page<ProductDto> getAllProductsByCategory(String categoryName, Pageable pageable) {
        Specification<Product> spec = ProductSpecification.getProductsByCriteria(
                null, categoryName, null, null, null);
        return productRepository.findAll(spec, pageable).map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> getProductsAdvanced(String searchKeyword, String categoryName, List<Long> subcategories, List<String> colors, Double minPrice, Double maxPrice, Integer minDiscount, Pageable pageable) {
        Specification<Product> spec = Specification.where(ProductSpecification.isPublished());
        
        if (StringUtils.hasText(searchKeyword)) {
            spec = spec.and(ProductSpecification.searchByKeyword(searchKeyword));
        }
        
        if (StringUtils.hasText(categoryName)) {
            spec = spec.and(ProductSpecification.hasCategoryOrParent(categoryName));
        }
        if (subcategories != null && !subcategories.isEmpty()) {
            spec = spec.and(ProductSpecification.inSubcategories(subcategories));
        }
        if (colors != null && !colors.isEmpty()) {
            spec = spec.and(ProductSpecification.hasColors(colors));
        }
        if (minPrice != null || maxPrice != null) {
            spec = spec.and(ProductSpecification.priceBetween(minPrice, maxPrice));
        }
        if (minDiscount != null) {
            spec = spec.and(ProductSpecification.minDiscount(minDiscount));
        }
        
        return productRepository.findAll(spec, pageable).map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToDto(product);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getSimilarProducts(Long productId, int limit) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (product.getCategory() == null) {
            return Collections.emptyList();
        }

        List<Product> similar = productRepository.findSimilarProducts(
                product.getCategory().getId(), productId, PageRequest.of(0, limit));
        return similar.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public ProductDto createProduct(CreateProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setShortDescription(request.getShortDescription());
        product.setDescription(request.getDescription());
        product.setBasePrice(request.getBasePrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setDiscountPercent(request.getDiscountPercent());
        product.setBrand(request.getBrand());
        product.setGender(request.getGender());
        product.setCollection(request.getCollection());
        product.setPublished(true);

        try {
            product.setImagesJson(objectMapper.writeValueAsString(request.getImageUrls()));
        } catch (Exception e) {
            log.warn("Failed to serialize image list for product creation");
        }

        // FIX [H1] — load category properly instead of using a detached entity reference
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Category not found with id: " + request.getCategoryId()));
            product.setCategory(category);
        }

        if (request.getVariants() != null) {
            List<ProductVariant> variants = request.getVariants().stream().map(dto -> {
                ProductVariant variant = new ProductVariant();
                variant.setSku(dto.getSku());
                variant.setSize(dto.getSize());
                variant.setColor(dto.getColor());
                variant.setMaterial(dto.getMaterial());
                variant.setFitType(dto.getFitType());
                variant.setStockQuantity(dto.getStockQuantity() != null ? dto.getStockQuantity() : 0);
                variant.setProduct(product);
                return variant;
            }).collect(Collectors.toList());
            product.setVariants(variants);
        }

        return mapToDto(productRepository.save(product));
    }

    // FIX [F2] — product update implementation
    @Transactional
    public ProductDto updateProduct(Long id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        if (StringUtils.hasText(request.getName())) {
            product.setName(request.getName());
        }
        if (request.getShortDescription() != null) {
            product.setShortDescription(request.getShortDescription());
        }
        if (request.getDescription() != null) {
            product.setDescription(request.getDescription());
        }
        if (request.getBasePrice() != null) {
            product.setBasePrice(request.getBasePrice());
        }
        if (request.getDiscountPrice() != null) {
            product.setDiscountPrice(request.getDiscountPrice());
        }
        if (request.getDiscountPercent() != null) {
            product.setDiscountPercent(request.getDiscountPercent());
        }
        if (request.getBrand() != null) {
            product.setBrand(request.getBrand());
        }
        if (request.getGender() != null) {
            product.setGender(request.getGender());
        }
        if (request.getCollection() != null) {
            product.setCollection(request.getCollection());
        }
        if (request.getPublished() != null) {
            product.setPublished(request.getPublished());
        }
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Category not found with id: " + request.getCategoryId()));
            product.setCategory(category);
        }
        if (request.getImageUrls() != null) {
            try {
                product.setImagesJson(objectMapper.writeValueAsString(request.getImageUrls()));
            } catch (Exception e) {
                log.warn("Failed to serialize image list for product update");
            }
        }

        // Update variants if provided
        if (request.getVariants() != null) {
            syncVariants(product, request.getVariants());
        }

        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto toggleOutOfStock(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        // Set all variant stock quantities to 0
        if (product.getVariants() != null) {
            product.getVariants().forEach(v -> v.setStockQuantity(0));
        }
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto togglePublished(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setPublished(!product.isPublished());
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }

    /**
     * Sync variants: update existing, add new, remove missing.
     */
    private void syncVariants(Product product, List<ProductVariantDto> variantDtos) {
        List<ProductVariant> existingVariants = product.getVariants();

        // Collect IDs from the request to determine which to keep
        List<Long> incomingIds = variantDtos.stream()
                .filter(dto -> dto.getId() != null)
                .map(ProductVariantDto::getId)
                .collect(Collectors.toList());

        // Remove variants not in the incoming list
        existingVariants.removeIf(v -> v.getId() != null && !incomingIds.contains(v.getId()));

        for (ProductVariantDto dto : variantDtos) {
            if (dto.getId() != null) {
                // Update existing variant
                existingVariants.stream()
                        .filter(v -> v.getId().equals(dto.getId()))
                        .findFirst()
                        .ifPresent(v -> {
                            v.setSku(dto.getSku());
                            v.setSize(dto.getSize());
                            v.setColor(dto.getColor());
                            v.setMaterial(dto.getMaterial());
                            v.setFitType(dto.getFitType());
                            v.setStockQuantity(dto.getStockQuantity() != null ? dto.getStockQuantity() : 0);
                        });
            } else {
                // Add new variant
                ProductVariant newVariant = new ProductVariant();
                newVariant.setSku(dto.getSku());
                newVariant.setSize(dto.getSize());
                newVariant.setColor(dto.getColor());
                newVariant.setMaterial(dto.getMaterial());
                newVariant.setFitType(dto.getFitType());
                newVariant.setStockQuantity(dto.getStockQuantity() != null ? dto.getStockQuantity() : 0);
                newVariant.setProduct(product);
                existingVariants.add(newVariant);
            }
        }
    }

    private ProductDto mapToDto(Product product) {
        // Parse all images
        List<String> imageUrls = new ArrayList<>();
        String primaryImage = null;
        if (product.getImagesJson() != null) {
            try {
                imageUrls = objectMapper.readValue(
                        product.getImagesJson(), new TypeReference<List<String>>() {});
                if (!imageUrls.isEmpty()) primaryImage = imageUrls.get(0);
            } catch (Exception e) {
                log.warn("Failed to parse images JSON for product {}", product.getId());
            }
        }

        List<ProductVariantDto> variantDtos = null;
        int totalStock = 0;
        if (product.getVariants() != null) {
            variantDtos = product.getVariants().stream()
                    .map(this::mapVariantToDto)
                    .collect(Collectors.toList());
            totalStock = product.getVariants().stream()
                    .mapToInt(v -> v.getStockQuantity() != null ? v.getStockQuantity() : 0)
                    .sum();
        }

        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(hashidsService.generateSlug(product.getName(), product.getId()))
                .shortDescription(product.getShortDescription())
                .description(product.getDescription())
                .basePrice(product.getBasePrice())
                .discountPrice(product.getDiscountPrice())
                .discountPercent(product.getDiscountPercent())
                .imageUrl(primaryImage)
                .imageUrls(imageUrls)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .brand(product.getBrand())
                .gender(product.getGender())
                .averageRating(product.getAverageRating())
                .reviewCount(product.getReviewCount())
                .totalStockQuantity(totalStock)
                .published(product.isPublished())
                .variants(variantDtos)
                .build();
    }

    private ProductVariantDto mapVariantToDto(ProductVariant variant) {
        return ProductVariantDto.builder()
                .id(variant.getId())
                .sku(variant.getSku())
                .size(variant.getSize())
                .color(variant.getColor())
                .material(variant.getMaterial())
                .fitType(variant.getFitType())
                .stockQuantity(variant.getStockQuantity())
                .priceAdjustment(BigDecimal.ZERO)
                .build();
    }
}
