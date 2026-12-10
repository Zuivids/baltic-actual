package com.balticactual.shop.service;

import com.balticactual.shop.domain.PageContent;
import com.balticactual.shop.dto.LandingContent;
import com.balticactual.shop.repo.PageContentRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LandingContentService {

    private static final Logger log = LoggerFactory.getLogger(LandingContentService.class);
    private static final String KEY = "home";

    private final PageContentRepository pages;
    private final ObjectMapper json;

    public LandingContentService(PageContentRepository pages, ObjectMapper json) {
        this.pages = pages;
        this.json = json;
    }

    @Transactional(readOnly = true)
    public LandingContent get() {
        try {
            return json.readValue(row().getContent(), LandingContent.class);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Stored landing page content is not readable", e);
        }
    }

    /** The content must already be validated. */
    @Transactional
    public LandingContent save(LandingContent content) {
        try {
            row().changeContent(json.writeValueAsString(content));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not store landing page content", e);
        }
        log.info("Landing page content updated");
        return content;
    }

    private PageContent row() {
        return pages.findById(KEY).orElseThrow(() -> new NotFoundException("Page content not found"));
    }
}
