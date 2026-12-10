package com.balticactual.shop.web;

import com.balticactual.shop.dto.LandingContent;
import com.balticactual.shop.service.LandingContentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** Reading is public; saving is under /api/admin and requires ADMIN (see SecurityConfig). */
@RestController
public class LandingContentController {

    private final LandingContentService content;

    public LandingContentController(LandingContentService content) {
        this.content = content;
    }

    @GetMapping("/api/content/home")
    public LandingContent get() {
        return content.get();
    }

    @PutMapping("/api/admin/content/home")
    public LandingContent save(@Valid @RequestBody LandingContent body) {
        return content.save(body);
    }
}
