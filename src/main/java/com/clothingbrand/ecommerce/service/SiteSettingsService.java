package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.model.SiteSettings;
import com.clothingbrand.ecommerce.repository.SiteSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SiteSettingsService {

    private final SiteSettingsRepository settingsRepository;

    @Cacheable("siteSettings")
    @Transactional(readOnly = true)
    public SiteSettings getSettings() {
        return settingsRepository.findById(1L).orElseGet(() -> {
            // Return default settings if none exist
            SiteSettings defaultSettings = SiteSettings.builder()
                    .id(1L)
                    .contactEmail("contact@lianlabels.com")
                    .contactPhone("+1 234 567 890")
                    .address("123 Fashion Street, NY")
                    .instagramUrl("https://instagram.com")
                    .facebookUrl("https://facebook.com")
                    .build();
            return settingsRepository.save(defaultSettings);
        });
    }

    @CacheEvict(value = "siteSettings", allEntries = true)
    @Transactional
    public SiteSettings updateSettings(SiteSettings updatedSettings) {
        SiteSettings current = getSettings();
        current.setContactEmail(updatedSettings.getContactEmail());
        current.setContactPhone(updatedSettings.getContactPhone());
        current.setAddress(updatedSettings.getAddress());
        current.setInstagramUrl(updatedSettings.getInstagramUrl());
        current.setFacebookUrl(updatedSettings.getFacebookUrl());
        current.setTwitterUrl(updatedSettings.getTwitterUrl());
        current.setPinterestUrl(updatedSettings.getPinterestUrl());
        return settingsRepository.save(current);
    }
}
