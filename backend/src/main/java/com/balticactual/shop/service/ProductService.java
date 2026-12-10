package com.balticactual.shop.service;

import com.balticactual.shop.domain.Product;
import com.balticactual.shop.dto.ProductRequest;
import com.balticactual.shop.repo.OrderItemRepository;
import com.balticactual.shop.repo.ProductRepository;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private final ProductRepository repo;
    private final OrderItemRepository orderItems;

    public ProductService(ProductRepository repo, OrderItemRepository orderItems) {
        this.repo = repo;
        this.orderItems = orderItems;
    }

    @Transactional(readOnly = true)
    public List<Product> listPublic() {
        return repo.findByActiveTrueOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Product getPublic(String slug) {
        return repo.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> new NotFoundException("Product not found"));
    }

    @Transactional(readOnly = true)
    public List<Product> listAll() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public Product get(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Product not found"));
    }

    @Transactional
    public Product create(ProductRequest req) {
        Product p = new Product();
        apply(p, req);
        p.setSlug(uniqueSlug(req.name()));
        return repo.save(p);
    }

    @Transactional
    public Product update(Long id, ProductRequest req) {
        Product p = get(id);
        apply(p, req); // slug stays stable so public URLs do not break
        return repo.save(p);
    }

    @Transactional
    public void delete(Long id) {
        Product p = get(id);
        // Products that appear on orders must stay, or old orders would lose their history.
        if (orderItems.existsByProductId(id)) {
            throw new ConflictException("This product is on existing orders. Hide it instead of deleting it.");
        }
        repo.delete(p);
    }

    private void apply(Product p, ProductRequest req) {
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setPriceCents(req.priceCents());
        p.setStock(req.stock());
        p.setImageUrl(req.imageUrl() == null || req.imageUrl().isBlank() ? null : req.imageUrl());
        p.setActive(req.active());
    }

    private String uniqueSlug(String name) {
        String base = Normalizer.normalize(name, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (base.isEmpty()) base = "product";
        if (base.length() > 140) base = base.substring(0, 140);
        String slug = base;
        int n = 2;
        while (repo.existsBySlug(slug)) {
            slug = base + "-" + n++;
        }
        return slug;
    }
}
