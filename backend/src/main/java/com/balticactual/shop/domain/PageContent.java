package com.balticactual.shop.domain;

import jakarta.persistence.*;
import java.time.Instant;

/** The editable content of one page, stored as a JSON document. */
@Entity
@Table(name = "page_content")
public class PageContent {

    @Id
    @Column(name = "page_key", length = 50)
    private String key;

    @Column(nullable = false, columnDefinition = "longtext")
    private String content;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public String getContent() { return content; }

    public void changeContent(String content) {
        this.content = content;
        this.updatedAt = Instant.now();
    }
}
