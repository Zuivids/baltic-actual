import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminApi } from '../core/api';
import { ApiError, ProductRequest } from '../core/models';

@Component({
  selector: 'app-admin-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: './admin.css',
  template: `
    <section class="admin-page bg-black bg-texture">
    <div class="container narrow">
      <span class="eyebrow">Admin</span>
      <h2>{{ id ? 'Edit product' : 'New product' }}</h2>
      <form class="card" [formGroup]="form" (ngSubmit)="save()">
        <label for="name">Name</label>
        <input id="name" type="text" formControlName="name" maxlength="150" />
        @if (fieldError('name')) { <div class="field-error">{{ fieldError('name') }}</div> }

        <label for="desc">Description</label>
        <textarea id="desc" rows="4" formControlName="description" maxlength="5000"></textarea>
        @if (fieldError('description')) { <div class="field-error">{{ fieldError('description') }}</div> }

        <div class="row">
          <div>
            <label for="price">Price (EUR)</label>
            <input id="price" type="number" step="0.01" min="0" formControlName="price" />
            @if (fieldError('priceCents')) { <div class="field-error">{{ fieldError('priceCents') }}</div> }
          </div>
          <div>
            <label for="stock">Stock</label>
            <input id="stock" type="number" step="1" min="0" formControlName="stock" />
            @if (fieldError('stock')) { <div class="field-error">{{ fieldError('stock') }}</div> }
          </div>
        </div>

        <label for="img">Image (JPEG, PNG or WebP, max 5 MB)</label>
        <input id="img" type="file" accept="image/jpeg,image/png,image/webp" (change)="onFile($event)" />
        @if (imageUrl()) {
          <img class="preview" [src]="imageUrl()!" alt="Product image" />
        }
        @if (fieldError('imageUrl')) { <div class="field-error">{{ fieldError('imageUrl') }}</div> }

        <label class="check">
          <input type="checkbox" formControlName="active" /> Visible in shop
        </label>

        @if (error()) { <p class="error-banner">{{ error() }}</p> }

        <div class="actions-row">
          <button class="btn btn-accent" type="submit" [disabled]="form.invalid || busy()">Save</button>
          <a class="btn btn-outline" routerLink="/admin">Cancel</a>
        </div>
      </form>
    </div>
    </section>
  `,
  styles: `
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .preview { width: 140px; margin-top: 10px; border: 1px solid var(--border); }
    .check { display: flex; align-items: center; gap: 8px; color: var(--off-white); }
  `,
})
export class AdminProductFormPage {
  private api = inject(AdminApi);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  readonly id: number | null;

  readonly busy = signal(false);
  readonly error = signal('');
  readonly serverFields = signal<Record<string, string>>({});
  readonly imageUrl = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    active: [true],
  });

  constructor() {
    const param = inject(ActivatedRoute).snapshot.paramMap.get('id');
    this.id = param ? Number(param) : null;
    if (this.id !== null) {
      this.api
        .get(this.id)
        .then((p) => {
          this.form.patchValue({
            name: p.name,
            description: p.description ?? '',
            price: p.priceCents / 100,
            stock: p.stock,
            active: p.active,
          });
          this.imageUrl.set(p.imageUrl);
        })
        .catch(() => this.error.set('Could not load product.'));
    }
  }

  fieldError(name: string) {
    return this.serverFields()[name];
  }

  async onFile(ev: Event) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.error.set('');
    try {
      this.imageUrl.set((await this.api.upload(file)).url);
    } catch (e) {
      this.error.set(this.messageOf(e) || 'Upload failed.');
    }
  }

  async save() {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    this.serverFields.set({});
    const v = this.form.getRawValue();
    const req: ProductRequest = {
      name: v.name,
      description: v.description.trim() || null,
      priceCents: Math.round(v.price * 100),
      stock: v.stock,
      imageUrl: this.imageUrl(),
      active: v.active,
    };
    try {
      if (this.id === null) await this.api.create(req);
      else await this.api.update(this.id, req);
      await this.router.navigateByUrl('/admin');
    } catch (e) {
      const body = (e as HttpErrorResponse).error as ApiError | undefined;
      this.serverFields.set(body?.fields ?? {});
      this.error.set(body?.message ?? 'Save failed.');
    } finally {
      this.busy.set(false);
    }
  }

  private messageOf(e: unknown): string | undefined {
    return ((e as HttpErrorResponse).error as ApiError | undefined)?.message;
  }
}
