package com.balticactual.shop.repo;

import com.balticactual.shop.domain.Product;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrueOrderByCreatedAtDesc();
    Optional<Product> findBySlugAndActiveTrue(String slug);
    boolean existsBySlug(String slug);
}
