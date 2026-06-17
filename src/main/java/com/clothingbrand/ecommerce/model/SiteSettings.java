package com.clothingbrand.ecommerce.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "site_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SiteSettings {

    @Id
    private Long id = 1L; // Singleton entity

    private String contactEmail;
    private String contactPhone;
    private String address;

    private String instagramUrl;
    private String facebookUrl;
    private String twitterUrl;
    private String pinterestUrl;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
