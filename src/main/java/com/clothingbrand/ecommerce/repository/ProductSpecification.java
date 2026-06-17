package com.clothingbrand.ecommerce.repository;

import com.clothingbrand.ecommerce.model.Product;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.Expression;
import java.math.BigDecimal;
import java.util.List;

public class ProductSpecification {

    public static Specification<Product> isPublished() {
        return (root, query, cb) -> cb.isTrue(root.get("isPublished"));
    }

    public static Specification<Product> searchByKeyword(String searchKeyword) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(searchKeyword)) return cb.conjunction();
            String likePattern = "%" + searchKeyword.toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("name")), likePattern),
                    cb.like(cb.lower(root.get("description")), likePattern)
            );
        };
    }

    public static Specification<Product> hasCategoryOrParent(String categoryName) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(categoryName) || categoryName.equalsIgnoreCase("all")) {
                return cb.conjunction();
            }
            Join<Object, Object> categoryJoin = root.join("category", JoinType.LEFT);
            Join<Object, Object> parentJoin = categoryJoin.join("parent", JoinType.LEFT);
            
            return cb.or(
                cb.equal(cb.lower(categoryJoin.get("name")), categoryName.toLowerCase()),
                cb.equal(cb.lower(parentJoin.get("name")), categoryName.toLowerCase())
            );
        };
    }

    public static Specification<Product> inSubcategories(List<Long> subcategoryIds) {
        return (root, query, cb) -> {
            if (subcategoryIds == null || subcategoryIds.isEmpty()) {
                return cb.conjunction();
            }
            Join<Object, Object> categoryJoin = root.join("category", JoinType.LEFT);
            return categoryJoin.get("id").in(subcategoryIds);
        };
    }

    public static Specification<Product> hasColors(List<String> colors) {
        return (root, query, cb) -> {
            if (colors == null || colors.isEmpty()) {
                return cb.conjunction();
            }
            // Distinct because a product might have multiple variants matching
            query.distinct(true);
            Join<Object, Object> variantsJoin = root.join("variants", JoinType.LEFT);
            return variantsJoin.get("color").in(colors);
        };
    }

    public static Specification<Product> priceBetween(Double minPrice, Double maxPrice) {
        return (root, query, cb) -> {
            if (minPrice == null && maxPrice == null) {
                return cb.conjunction();
            }
            
            Expression<BigDecimal> effectivePrice = cb.coalesce(root.<BigDecimal>get("discountPrice"), root.<BigDecimal>get("basePrice"));
            BigDecimal min = minPrice != null ? BigDecimal.valueOf(minPrice) : null;
            BigDecimal max = maxPrice != null ? BigDecimal.valueOf(maxPrice) : null;
            
            if (min != null && max != null) {
                return cb.between(effectivePrice, min, max);
            } else if (min != null) {
                return cb.greaterThanOrEqualTo(effectivePrice, min);
            } else {
                return cb.lessThanOrEqualTo(effectivePrice, max);
            }
        };
    }

    public static Specification<Product> minDiscount(Integer minDiscount) {
        return (root, query, cb) -> {
            if (minDiscount == null) {
                return cb.conjunction();
            }
            return cb.greaterThanOrEqualTo(root.get("discountPercent"), minDiscount);
        };
    }

    public static Specification<Product> getProductsByCriteria(String searchKeyword, String category, String brand, Double minPrice, Double maxPrice) {
        return Specification.where(isPublished())
                .and(hasCategoryOrParent(category))
                .and((root, query, cb) -> {
                    if (!StringUtils.hasText(searchKeyword)) return cb.conjunction();
                    String likePattern = "%" + searchKeyword.toLowerCase() + "%";
                    return cb.or(
                            cb.like(cb.lower(root.get("name")), likePattern),
                            cb.like(cb.lower(root.get("description")), likePattern)
                    );
                })
                .and((root, query, cb) -> {
                    if (!StringUtils.hasText(brand)) return cb.conjunction();
                    return cb.equal(root.get("brand"), brand);
                })
                .and(priceBetween(minPrice, maxPrice));
    }
}
