import { Component, inject, signal } from '@angular/core';
import { ShopApi } from '../core/api';
import { Product, formatMoney } from '../core/models';

/** Same markup and classes as the old static shop.html, but fed from the backend. */
@Component({
  selector: 'app-shop',
  template: `
    <section class="bg-black bg-texture" style="padding-top:170px;">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Shop</span>
          <h2>Patches</h2>
          <p>Want one? Contact us and we'll sort it directly. Online ordering is on its way.</p>
        </div>

        @if (error()) {
          <p style="color:var(--danger);">Could not load products. Please try again later.</p>
        } @else if (loading()) {
          <p style="color:var(--muted);">Loading…</p>
        } @else if (products().length === 0) {
          <p style="color:var(--muted);">No products available yet.</p>
        } @else {
          <div class="shop-grid">
            @for (p of products(); track p.slug) {
              <div class="patch-card">
                @if (p.imageUrl) {
                  <img [src]="p.imageUrl" [alt]="p.name" />
                }
                <h3>{{ p.name }}</h3>
                <div class="patch-price">{{ money(p) }}</div>
                @if (p.inStock) {
                  <div class="patch-order-label">Contact To Order</div>
                  <div class="patch-contact">
                    <a class="icon-btn" href="https://www.instagram.com/baltic_actual/" target="_blank" rel="noopener" title="Message on Instagram">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>
                    </a>
                    <a class="icon-btn" [href]="mailto(p)" title="Email us">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
                    </a>
                    <a class="icon-btn" href="https://t.me/baltic_actual" target="_blank" rel="noopener" title="Message on Telegram">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                    </a>
                  </div>
                } @else {
                  <div class="patch-order-label">Out of stock</div>
                }
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class ShopPage {
  private api = inject(ShopApi);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    this.api
      .products()
      .then((p) => this.products.set(p))
      .catch(() => this.error.set(true))
      .finally(() => this.loading.set(false));
  }

  money(p: Product) {
    return formatMoney(p.priceCents, p.currency);
  }

  mailto(p: Product) {
    return 'mailto:info@balticactual.com?subject=' + encodeURIComponent('Order Inquiry: ' + p.name);
  }
}
