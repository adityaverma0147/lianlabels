package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.CollectionBannerDto;
import com.clothingbrand.ecommerce.model.CollectionBanner;
import com.clothingbrand.ecommerce.repository.CollectionBannerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CollectionBannerService {

    private final CollectionBannerRepository repository;

    @Cacheable("collectionBanners")
    public List<CollectionBannerDto> getBannersByCollection(String collectionName) {
        return repository.findByCollectionNameOrderBySortOrderAsc(collectionName).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Cacheable("collectionBanners")
    public List<CollectionBannerDto> getAllBanners() {
        return repository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @CacheEvict(value = "collectionBanners", allEntries = true)
    public CollectionBannerDto createBanner(CollectionBannerDto dto) {
        CollectionBanner banner = new CollectionBanner();
        banner.setCollectionName(dto.getCollectionName());
        banner.setImageUrl(dto.getImageUrl());
        banner.setLinkUrl(dto.getLinkUrl());
        banner.setSortOrder(dto.getSortOrder());
        return mapToDto(repository.save(banner));
    }

    @CacheEvict(value = "collectionBanners", allEntries = true)
    public void deleteBanner(Long id) {
        repository.deleteById(id);
    }

    private CollectionBannerDto mapToDto(CollectionBanner banner) {
        CollectionBannerDto dto = new CollectionBannerDto();
        dto.setId(banner.getId());
        dto.setCollectionName(banner.getCollectionName());
        dto.setImageUrl(banner.getImageUrl());
        dto.setLinkUrl(banner.getLinkUrl());
        dto.setSortOrder(banner.getSortOrder());
        return dto;
    }
}
