package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.FeaturedDeal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeaturedDealRepository extends JpaRepository<FeaturedDeal, Long> {
    List<FeaturedDeal> findAllByOrderByDisplayOrderAsc();
}
