package com.clothingbrand.ecommerce.service;

import com.clothingbrand.ecommerce.model.Product;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class ProductSpecification {

    public static Specification<Product> getProductsByCriteria(
            String search, String category, String brand, BigDecimal minPrice, BigDecimal maxPrice) {

        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(search)) {
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("name")), "%" + search.toLowerCase() + "%"));
            }

            if (StringUtils.hasText(category)) {
                predicates.add(criteriaBuilder.equal(
                        root.get("category").get("name"), category));
            }

            if (StringUtils.hasText(brand)) {
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.lower(root.get("brand")), brand.toLowerCase()));
            }

            if (minPrice != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("basePrice"), minPrice));
            }

            if (maxPrice != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("basePrice"), maxPrice));
            }

            predicates.add(criteriaBuilder.isTrue(root.get("isPublished")));

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
