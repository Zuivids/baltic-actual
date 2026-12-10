import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShopApi } from '../core/api';
import { CartService } from '../core/cart';
import { Quote, QuoteLine, formatMoney } from '../core/models';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  styleUrl: './flow.css',
  template: `
    <section class="flow-page bg-black bg-texture">
      <div class="container narrow">
        <span class="eyebrow">Shop</span>
        <h2>Your cart</h2>

        @if (error()) {
          <p class="error-banner">{{ error() }}</p>
        }

        @if (cart.items().length === 0) {
          <p class="muted">Your cart is empty.</p>
          <div class="actions-row"><a class="btn btn-accent" routerLink="/shop">Browse patches</a></div>
        } @else if (quote(); as q) {
          <div class="card">
            @for (l of q.lines; track l.slug) {
              <div class="line">
                @if (l.imageUrl) {
                  <img [src]="l.imageUrl" alt="" />
                }
                <div class="name">
                  <div>{{ l.name }}</div>
                  <div class="muted">{{ money(l.unitPriceCents, q.currency) }}</div>
                </div>
                <div class="qty">
                  <button type="button" (click)="change(l, l.quantity - 1)" [disabled]="l.quantity <= 1" aria-label="Less">−</button>
                  <span>{{ l.quantity }}</span>
                  <button type="button" (click)="change(l, l.quantity + 1)" [disabled]="l.quantity >= l.maxQuantity" aria-label="More">+</button>
                </div>
                <div class="sum">{{ money(l.lineTotalCents, q.currency) }}</div>
                <button class="link-btn" type="button" (click)="change(l, 0)">Remove</button>
                @if (l.problem === 'UNAVAILABLE') {
                  <div class="problem">No longer available. Remove it to continue.</div>
                } @else if (l.problem === 'NOT_ENOUGH_STOCK') {
                  <div class="problem">
                    Only {{ l.maxQuantity }} left.
                    <button class="link-btn" type="button" (click)="change(l, l.maxQuantity)">Use {{ l.maxQuantity }}</button>
                  </div>
                }
              </div>
            }
            <div class="totals">
              <span>Subtotal</span><span>{{ money(q.subtotalCents, q.currency) }}</span>
              <span>Omniva delivery</span><span>{{ money(q.shippingCents, q.currency) }}</span>
              <span class="total">Total</span><span class="total">{{ money(q.totalCents, q.currency) }}</span>
            </div>
          </div>
          <div class="actions-row">
            @if (q.checkoutAllowed) {
              <a class="btn btn-accent" routerLink="/checkout">Checkout</a>
            }
            <a class="btn btn-outline" routerLink="/shop">Continue shopping</a>
          </div>
        } @else if (!error()) {
          <p class="muted">Loading…</p>
        }
      </div>
    </section>
  `,
})
export class CartPage {
  private api = inject(ShopApi);
  readonly cart = inject(CartService);

  readonly quote = signal<Quote | null>(null);
  readonly error = signal('');
  private request = 0;

  constructor() {
    this.refresh();
  }

  money(cents: number, currency: string) {
    return formatMoney(cents, currency);
  }

  change(line: QuoteLine, quantity: number) {
    this.cart.setQuantity(line.slug, quantity);
    this.refresh();
  }

  private async refresh() {
    const id = ++this.request;
    if (this.cart.items().length === 0) {
      this.quote.set(null);
      return;
    }
    try {
      const quote = await this.api.quote(this.cart.items());
      if (id !== this.request) return; // a newer change is on its way
      this.quote.set(quote);
      this.error.set('');
    } catch {
      if (id === this.request) this.error.set('Could not load your cart. Please try again.');
    }
  }
}
