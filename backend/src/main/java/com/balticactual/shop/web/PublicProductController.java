package com.balticactual.shop.web;

import com.balticactual.shop.dto.ProductResponse;
import com.balticactual.shop.service.ProductService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
public class PublicProductController {

    private final ProductService products;

    public PublicProductController(ProductService products) {
        this.products = products;
    }

    @GetMapping
    public List<ProductResponse> list() {
        return products.listPublic().stream().map(ProductResponse::from).toList();
    }

    @GetMapping("/{slug}")
    public ProductResponse get(@PathVariable String slug) {
        return ProductResponse.from(products.getPublic(slug));
    }
}
