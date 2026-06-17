package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.dto.HeroImageDto;
import com.clothingbrand.ecommerce.model.HeroImage;
import com.clothingbrand.ecommerce.repository.HeroImageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HeroImageService {

    private final HeroImageRepository heroImageRepository;

    @Cacheable("heroImages")
    public List<HeroImageDto> getActiveHeroImages() {
        return heroImageRepository.findByIsActiveTrueOrderByDisplayOrderAsc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Cacheable("heroImages")
    public List<HeroImageDto> getAllHeroImages() {
        return heroImageRepository.findAllByOrderByDisplayOrderAsc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    @CacheEvict(value = "heroImages", allEntries = true)
    public HeroImageDto createHeroImage(HeroImageDto dto) {
        HeroImage entity = HeroImage.builder()
                .imageUrl(dto.getImageUrl())
                .title(dto.getTitle())
                .subtitle(dto.getSubtitle())
                .linkUrl(dto.getLinkUrl())
                .displayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0)
                .isActive(dto.isActive())
                .build();
        return mapToDto(heroImageRepository.save(entity));
    }

    @Transactional
    @CacheEvict(value = "heroImages", allEntries = true)
    public HeroImageDto updateHeroImage(Long id, HeroImageDto dto) {
        HeroImage entity = heroImageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hero image not found"));
        
        entity.setImageUrl(dto.getImageUrl());
        entity.setTitle(dto.getTitle());
        entity.setSubtitle(dto.getSubtitle());
        entity.setLinkUrl(dto.getLinkUrl());
        entity.setDisplayOrder(dto.getDisplayOrder());
        entity.setActive(dto.isActive());
        
        return mapToDto(heroImageRepository.save(entity));
    }

    @Transactional
    @CacheEvict(value = "heroImages", allEntries = true)
    public void deleteHeroImage(Long id) {
        heroImageRepository.deleteById(id);
    }

    private HeroImageDto mapToDto(HeroImage entity) {
        return HeroImageDto.builder()
                .id(entity.getId())
                .imageUrl(entity.getImageUrl())
                .title(entity.getTitle())
                .subtitle(entity.getSubtitle())
                .linkUrl(entity.getLinkUrl())
                .displayOrder(entity.getDisplayOrder())
                .active(entity.isActive())
                .build();
    }
}
