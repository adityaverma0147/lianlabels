package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    // FIX [F1] — used by getAllProducts() to respect the isPublished flag
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"variants"})
    Page<Product> findByIsPublishedTrue(Pageable pageable);

    // Used by getAllProductsByCategory()
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"variants"})
    Page<Product> findByCategoryIdAndIsPublishedTrue(Long categoryId, Pageable pageable);

    @org.springframework.data.jpa.repository.Query(value = "SELECT * FROM products p WHERE p.is_published = true AND p.id NOT IN :excludeIds ORDER BY RANDOM()", nativeQuery = true)
    java.util.List<Product> findRandomProducts(@org.springframework.data.repository.query.Param("excludeIds") java.util.List<Long> excludeIds, Pageable pageable);

    // Similar products: same category, excluding current product
    @org.springframework.data.jpa.repository.Query(value = "SELECT * FROM products p WHERE p.is_published = true AND p.category_id = :categoryId AND p.id != :excludeId ORDER BY RANDOM()", nativeQuery = true)
    java.util.List<Product> findSimilarProducts(@org.springframework.data.repository.query.Param("categoryId") Long categoryId, @org.springframework.data.repository.query.Param("excludeId") Long excludeId, Pageable pageable);
}
