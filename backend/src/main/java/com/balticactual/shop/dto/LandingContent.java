package com.balticactual.shop.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

/**
 * Every editable text and image of the landing page. Used both to read and to save it.
 * Links and icons are not editable: they stay in the page template.
 */
public record LandingContent(
        @NotNull @Valid Hero hero,
        @NotEmpty @Size(max = 12) List<@NotBlank @Size(max = 40) String> marquee,
        @NotNull @Valid About about,
        @NotNull @Valid Services services,
        @NotNull @Valid Gallery gallery,
        @NotNull @Valid Cta cta) {

    /** Only uploaded files or the site's own images, never an outside address. */
    private static final String IMAGE = "^/(uploads|images)/[A-Za-z0-9._-]+$";
    private static final String IMAGE_MESSAGE = "must be an uploaded or site image";

    public record Hero(
            @NotBlank @Size(max = 255) @Pattern(regexp = IMAGE, message = IMAGE_MESSAGE) String image,
            @NotBlank @Size(max = 80) String eyebrow,
            @NotBlank @Size(max = 40) String titleLine1,
            @NotBlank @Size(max = 40) String titleHighlight,
            @NotBlank @Size(max = 40) String titleLine3,
            @NotBlank @Size(max = 400) String lead,
            @NotBlank @Size(max = 40) String primaryButton,
            @NotBlank @Size(max = 40) String secondaryButton) {
    }

    public record About(
            @NotBlank @Size(max = 255) @Pattern(regexp = IMAGE, message = IMAGE_MESSAGE) String image,
            @NotBlank @Size(max = 40) String tag,
            @NotBlank @Size(max = 80) String eyebrow,
            @NotBlank @Size(max = 120) String title,
            @NotEmpty @Size(max = 6) List<@NotBlank @Size(max = 600) String> paragraphs,
            @NotNull @Size(max = 4) List<@NotNull @Valid Stat> stats) {
    }

    public record Stat(@NotBlank @Size(max = 12) String value, @NotBlank @Size(max = 40) String label) {
    }

    public record Services(
            @NotBlank @Size(max = 80) String eyebrow,
            @NotBlank @Size(max = 120) String title,
            @NotNull @Size(min = 4, max = 4) List<@NotNull @Valid Card> cards) {
    }

    public record Card(@NotBlank @Size(max = 60) String title, @NotBlank @Size(max = 300) String text) {
    }

    public record Gallery(
            @NotBlank @Size(max = 80) String eyebrow,
            @NotBlank @Size(max = 120) String title,
            @NotEmpty @Size(max = 20)
            List<@NotBlank @Size(max = 255) @Pattern(regexp = IMAGE, message = IMAGE_MESSAGE) String> images) {
    }

    public record Cta(
            @NotBlank @Size(max = 255) @Pattern(regexp = IMAGE, message = IMAGE_MESSAGE) String image,
            @NotBlank @Size(max = 80) String eyebrow,
            @NotBlank @Size(max = 120) String title,
            @NotBlank @Size(max = 300) String text,
            @NotBlank @Size(max = 40) String button) {
    }
}
