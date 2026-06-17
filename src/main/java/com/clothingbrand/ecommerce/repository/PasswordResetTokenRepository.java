package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.PasswordResetToken;
import com.clothingbrand.ecommerce.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.time.LocalDateTime;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findByToken(String token);
    
    @Transactional
    void deleteByUser(User user);

    @Transactional
    void deleteByExpiryDateBefore(LocalDateTime time);
}
