package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.EndOfSeasonSale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EndOfSeasonSaleRepository extends JpaRepository<EndOfSeasonSale, Long> {
    boolean existsByProductId(Long productId);
    List<EndOfSeasonSale> findAllByOrderByAddedAtDesc();
}
