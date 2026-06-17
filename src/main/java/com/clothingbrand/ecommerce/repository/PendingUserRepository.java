package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.PendingUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.transaction.annotation.Transactional;

@Repository
public interface PendingUserRepository extends JpaRepository<PendingUser, Long> {
    Optional<PendingUser> findByEmail(String email);
    boolean existsByEmail(String email);
    
    @Transactional
    void deleteByOtpExpiryBefore(LocalDateTime time);
}
