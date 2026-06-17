package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.CollectionBanner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CollectionBannerRepository extends JpaRepository<CollectionBanner, Long> {
    List<CollectionBanner> findByCollectionNameOrderBySortOrderAsc(String collectionName);
}
