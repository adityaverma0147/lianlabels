package com.clothingbrand.ecommerce.config;

import com.clothingbrand.ecommerce.model.HeroImage;
import com.clothingbrand.ecommerce.repository.HeroImageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class HeroImageSeeder implements CommandLineRunner {

    private final HeroImageRepository heroImageRepository;

    @Override
    public void run(String... args) throws Exception {
        if (heroImageRepository.count() == 0) {
            log.info("Seeding initial hero images...");
            heroImageRepository.saveAll(List.of(
                HeroImage.builder()
                        .imageUrl("https://res.cloudinary.com/dpmvrldsf/image/upload/v1781687190/ecommerce/hero/hero1.jpg")
                        .title("The Fall Collection")
                        .subtitle("Elegance Redefined. Quality Uncompromised.")
                        .linkUrl("/collections/all")
                        .displayOrder(1)
                        .isActive(true)
                        .build(),
                HeroImage.builder()
                        .imageUrl("https://res.cloudinary.com/dpmvrldsf/image/upload/v1781687188/ecommerce/hero/hero2.jpg")
                        .title("Signature Outerwear")
                        .subtitle("Crafted for the modern connoisseur.")
                        .linkUrl("/collections/all")
                        .displayOrder(2)
                        .isActive(true)
                        .build(),
                HeroImage.builder()
                        .imageUrl("https://res.cloudinary.com/dpmvrldsf/image/upload/v1781687187/ecommerce/hero/hero3.jpg")
                        .title("Minimalist Luxury")
                        .subtitle("Walk with confidence in every step.")
                        .linkUrl("/collections/all")
                        .displayOrder(3)
                        .isActive(true)
                        .build()
            ));
            log.info("Hero images seeded successfully.");
        }
    }
}
