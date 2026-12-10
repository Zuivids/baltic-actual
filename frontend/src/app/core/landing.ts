import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { firstValueFrom } from 'rxjs';

/** Mirrors the backend LandingContent DTO. */
export interface LandingContent {
  hero: {
    image: string;
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    titleLine3: string;
    lead: string;
    primaryButton: string;
    secondaryButton: string;
  };
  marquee: string[];
  about: {
    image: string;
    tag: string;
    eyebrow: string;
    title: string;
    paragraphs: string[];
    stats: { value: string; label: string }[];
  };
  services: { eyebrow: string; title: string; cards: { title: string; text: string }[] };
  gallery: { eyebrow: string; title: string; images: string[] };
  cta: { image: string; eyebrow: string; title: string; text: string; button: string };
}

@Injectable({ providedIn: 'root' })
export class LandingApi {
  private http = inject(HttpClient);

  get() {
    return firstValueFrom(this.http.get<LandingContent>('/api/content/home'));
  }
  save(content: LandingContent) {
    return firstValueFrom(this.http.put<LandingContent>('/api/admin/content/home', content));
  }
}

/** Loads the texts before the page is shown, so nothing jumps and /#about still scrolls to its place. */
export const landingResolver: ResolveFn<LandingContent | null> = () =>
  inject(LandingApi)
    .get()
    .catch(() => null);
