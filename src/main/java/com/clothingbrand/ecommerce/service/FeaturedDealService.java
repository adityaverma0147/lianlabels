package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.FeaturedDealDto;
import com.clothingbrand.ecommerce.dto.ProductDto;
import com.clothingbrand.ecommerce.model.FeaturedDeal;
import com.clothingbrand.ecommerce.model.Product;
import com.clothingbrand.ecommerce.repository.FeaturedDealRepository;
import com.clothingbrand.ecommerce.repository.ProductRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class FeaturedDealService {

    private final FeaturedDealRepository featuredDealRepository;
    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional(readOnly = true)
    @Cacheable("featuredDeals")
    public List<FeaturedDealDto> getAllFeaturedDeals() {
        return featuredDealRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    @CacheEvict(value = "featuredDeals", allEntries = true)
    public FeaturedDealDto addFeaturedDeal(Long productId, int displayOrder) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        FeaturedDeal deal = FeaturedDeal.builder()
                .product(product)
                .displayOrder(displayOrder)
                .build();

        return mapToDto(featuredDealRepository.save(deal));
    }

    @Transactional
    @CacheEvict(value = "featuredDeals", allEntries = true)
    public void removeFeaturedDeal(Long id) {
        featuredDealRepository.deleteById(id);
    }

    @Transactional
    @CacheEvict(value = "featuredDeals", allEntries = true)
    public FeaturedDealDto updateDisplayOrder(Long id, int displayOrder) {
        FeaturedDeal deal = featuredDealRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Featured deal not found"));
        deal.setDisplayOrder(displayOrder);
        return mapToDto(featuredDealRepository.save(deal));
    }

    private FeaturedDealDto mapToDto(FeaturedDeal deal) {
        Product product = deal.getProduct();
        
        String imageUrl = null;
        if (product.getImagesJson() != null) {
            try {
                List<String> images = objectMapper.readValue(
                        product.getImagesJson(), new TypeReference<List<String>>() {});
                if (!images.isEmpty()) imageUrl = images.get(0);
            } catch (Exception e) {
                log.warn("Failed to parse images JSON for product {}", product.getId());
            }
        }

        ProductDto productDto = ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .basePrice(product.getBasePrice())
                .discountPrice(product.getDiscountPrice())
                .imageUrl(imageUrl)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .build();

        return FeaturedDealDto.builder()
                .id(deal.getId())
                .displayOrder(deal.getDisplayOrder())
                .product(productDto)
                .build();
    }
}
