package com.balticactual.shop.web;

import com.balticactual.shop.dto.AdminProductResponse;
import com.balticactual.shop.dto.ProductRequest;
import com.balticactual.shop.dto.UploadResponse;
import com.balticactual.shop.service.ImageStorageService;
import com.balticactual.shop.service.ProductService;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** All routes here require the ADMIN role (enforced in SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminProductController {

    private final ProductService products;
    private final ImageStorageService images;

    public AdminProductController(ProductService products, ImageStorageService images) {
        this.products = products;
        this.images = images;
    }

    @GetMapping("/products")
    public List<AdminProductResponse> list() {
        return products.listAll().stream().map(AdminProductResponse::from).toList();
    }

    @GetMapping("/products/{id}")
    public AdminProductResponse get(@PathVariable Long id) {
        return AdminProductResponse.from(products.get(id));
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminProductResponse create(@Valid @RequestBody ProductRequest req) {
        return AdminProductResponse.from(products.create(req));
    }

    @PutMapping("/products/{id}")
    public AdminProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return AdminProductResponse.from(products.update(id, req));
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        products.delete(id);
    }

    @PostMapping(value = "/uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public UploadResponse upload(@RequestPart("file") MultipartFile file) throws IOException {
        return new UploadResponse(images.store(file));
    }
}
