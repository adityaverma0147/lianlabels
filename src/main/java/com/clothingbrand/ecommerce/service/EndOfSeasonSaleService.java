package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.EndOfSeasonSaleDto;
import com.clothingbrand.ecommerce.model.EndOfSeasonSale;
import com.clothingbrand.ecommerce.model.Product;
import com.clothingbrand.ecommerce.repository.EndOfSeasonSaleRepository;
import com.clothingbrand.ecommerce.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
public class EndOfSeasonSaleService {

    private final EndOfSeasonSaleRepository endOfSeasonSaleRepository;
    private final ProductRepository productRepository;
    private final HashidsService hashidsService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Cacheable("eoss")
    public List<EndOfSeasonSaleDto> getAllEossProducts() {
        return endOfSeasonSaleRepository.findAllByOrderByAddedAtDesc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @CacheEvict(value = "eoss", allEntries = true)
    public EndOfSeasonSaleDto addEossProduct(Long productId) {
        if (endOfSeasonSaleRepository.existsByProductId(productId)) {
            throw new RuntimeException("Product is already in End of Season Sale");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        EndOfSeasonSale eoss = new EndOfSeasonSale();
        eoss.setProduct(product);
        
        EndOfSeasonSale savedEoss = endOfSeasonSaleRepository.save(eoss);
        return mapToDto(savedEoss);
    }

    @CacheEvict(value = "eoss", allEntries = true)
    public void removeEossProduct(Long id) {
        if (!endOfSeasonSaleRepository.existsById(id)) {
            throw new RuntimeException("EOSS product not found");
        }
        endOfSeasonSaleRepository.deleteById(id);
    }

    private EndOfSeasonSaleDto mapToDto(EndOfSeasonSale eoss) {
        Product p = eoss.getProduct();
        
        String imageUrl = null;
        if (p.getImagesJson() != null) {
            try {
                List<String> images = objectMapper.readValue(
                        p.getImagesJson(), new TypeReference<List<String>>() {});
                if (!images.isEmpty()) imageUrl = images.get(0);
            } catch (Exception e) {
                // Ignore parse errors
            }
        }

        return new EndOfSeasonSaleDto(
                eoss.getId(),
                p.getId(),
                p.getName(),
                hashidsService.generateSlug(p.getName(), p.getId()),
                p.getCategory() != null ? p.getCategory().getName() : null,
                imageUrl,
                p.getBasePrice(),
                p.getDiscountPrice()
        );
    }
}
