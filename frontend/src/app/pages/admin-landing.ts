import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminApi } from '../core/api';
import { LandingApi, LandingContent } from '../core/landing';
import { ApiError } from '../core/models';
import { ImageField } from './image-field';

const MAX_PARAGRAPHS = 6;
const MAX_STATS = 4;
const MAX_WORDS = 12;
const MAX_IMAGES = 20;

@Component({
  selector: 'app-admin-landing',
  imports: [ReactiveFormsModule, RouterLink, ImageField],
  styleUrls: ['./admin.css', './admin-landing.css'],
  templateUrl: './admin-landing.html',
})
export class AdminLandingPage {
  private api = inject(LandingApi);
  private uploads = inject(AdminApi);
  private fb = inject(FormBuilder).nonNullable;

  readonly limits = { paragraphs: MAX_PARAGRAPHS, stats: MAX_STATS, words: MAX_WORDS, images: MAX_IMAGES };
  readonly loaded = signal(false);
  readonly busy = signal(false);
  readonly saved = signal(false);
  readonly error = signal('');

  // the same limits as the backend DTO; the server checks again
  private text(max: number, value = '') {
    return this.fb.control(value, [Validators.required, Validators.pattern(/[^\s]/), Validators.maxLength(max)]);
  }

  readonly form = this.fb.group({
    hero: this.fb.group({
      image: this.text(255),
      eyebrow: this.text(80),
      titleLine1: this.text(40),
      titleHighlight: this.text(40),
      titleLine3: this.text(40),
      lead: this.text(400),
      primaryButton: this.text(40),
      secondaryButton: this.text(40),
    }),
    marquee: this.fb.array<FormControl<string>>([]),
    about: this.fb.group({
      image: this.text(255),
      tag: this.text(40),
      eyebrow: this.text(80),
      title: this.text(120),
      paragraphs: this.fb.array<FormControl<string>>([]),
      stats: this.fb.array<ReturnType<AdminLandingPage['stat']>>([]),
    }),
    services: this.fb.group({
      eyebrow: this.text(80),
      title: this.text(120),
      cards: this.fb.array<ReturnType<AdminLandingPage['card']>>([]),
    }),
    gallery: this.fb.group({
      eyebrow: this.text(80),
      title: this.text(120),
      images: this.fb.array<FormControl<string>>([]),
    }),
    cta: this.fb.group({
      image: this.text(255),
      eyebrow: this.text(80),
      title: this.text(120),
      text: this.text(300),
      button: this.text(40),
    }),
  });

  readonly marquee = this.form.controls.marquee;
  readonly paragraphs = this.form.controls.about.controls.paragraphs;
  readonly stats = this.form.controls.about.controls.stats;
  readonly cards = this.form.controls.services.controls.cards;
  readonly images = this.form.controls.gallery.controls.images;

  constructor() {
    this.api
      .get()
      .then((content) => {
        this.fill(content);
        this.loaded.set(true);
        this.form.valueChanges.subscribe(() => this.saved.set(false));
      })
      .catch(() => this.error.set('Could not load the landing page content.'));
  }

  private stat(value = '', label = '') {
    return this.fb.group({ value: this.text(12, value), label: this.text(40, label) });
  }

  private card(title = '', text = '') {
    return this.fb.group({ title: this.text(60, title), text: this.text(300, text) });
  }

  /** Lists need one control per entry before their values can be set. */
  private fill(c: LandingContent) {
    c.marquee.forEach((w) => this.marquee.push(this.text(40, w)));
    c.about.paragraphs.forEach((p) => this.paragraphs.push(this.text(600, p)));
    c.about.stats.forEach((s) => this.stats.push(this.stat(s.value, s.label)));
    c.services.cards.forEach((card) => this.cards.push(this.card(card.title, card.text)));
    c.gallery.images.forEach((url) => this.images.push(this.text(255, url)));
    this.form.patchValue(c);
  }

  addWord() {
    this.marquee.push(this.text(40));
  }

  addParagraph() {
    this.paragraphs.push(this.text(600));
  }

  addStat() {
    this.stats.push(this.stat());
  }

  removeAt(list: FormArray, index: number) {
    list.removeAt(index);
    this.saved.set(false);
  }

  moveImage(index: number, by: number) {
    const control = this.images.at(index);
    this.images.removeAt(index);
    this.images.insert(index + by, control);
  }

  async addImage(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    this.error.set('');
    for (const file of files.slice(0, MAX_IMAGES - this.images.length)) {
      try {
        this.images.push(this.text(255, (await this.uploads.upload(file)).url));
      } catch (e) {
        this.error.set(file.name + ': ' + (messageOf(e) ?? 'upload failed.'));
      }
    }
  }

  async save() {
    this.error.set('');
    this.saved.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Fill in the highlighted fields before saving.');
      return;
    }
    if (this.marquee.length === 0 || this.paragraphs.length === 0 || this.images.length === 0) {
      this.error.set('Keep at least one scrolling word, one paragraph and one gallery picture.');
      return;
    }
    this.busy.set(true);
    try {
      await this.api.save(this.form.getRawValue());
      this.form.markAsPristine();
      this.saved.set(true);
    } catch (e) {
      const fields = ((e as HttpErrorResponse).error as ApiError | undefined)?.fields;
      this.error.set(
        fields
          ? Object.entries(fields).map(([name, message]) => name + ' ' + message).join('; ')
          : messageOf(e) ?? 'Save failed.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}

function messageOf(e: unknown): string | undefined {
  return ((e as HttpErrorResponse).error as ApiError | undefined)?.message;
}
