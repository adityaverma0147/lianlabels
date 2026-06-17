package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.OtpToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Repository
public interface OtpTokenRepository extends JpaRepository<OtpToken, String> {
    @Transactional
    void deleteByExpiresAtBefore(LocalDateTime time);
}
