import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShopApi } from '../core/api';
import { CartService, MAX_QUANTITY } from '../core/cart';
import { Product, formatMoney } from '../core/models';

/** Same markup and classes as the old static shop.html, but fed from the backend. */
@Component({
  selector: 'app-shop',
  imports: [RouterLink],
  styles: `
    .add-btn { width: 100%; padding: 10px 12px; font-size: 0.75rem; margin: 6px 0 14px; }
    .add-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
    .cart-link { margin-top: 40px; text-align: center; }
  `,
  template: `
    <section class="bg-black bg-texture" style="padding-top:170px;">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Shop</span>
          <h2>Patches</h2>
          <p>Order online with Omniva parcel terminal delivery, or contact us and we'll sort it directly.</p>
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
                  <button class="btn btn-accent add-btn" type="button" (click)="cart.add(p.slug)" [disabled]="cart.quantityOf(p.slug) >= max">
                    {{ cart.quantityOf(p.slug) ? 'Add more (' + cart.quantityOf(p.slug) + ')' : 'Add to cart' }}
                  </button>
                  <div class="patch-order-label">Or contact to order</div>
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
          @if (cart.count() > 0) {
            <div class="cart-link"><a class="btn btn-solid" routerLink="/cart">Go to cart ({{ cart.count() }})</a></div>
          }
        }
      </div>
    </section>
  `,
})
export class ShopPage {
  private api = inject(ShopApi);
  readonly cart = inject(CartService);
  readonly max = MAX_QUANTITY;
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
