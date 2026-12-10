import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ShopApi } from '../core/api';
import { CartService } from '../core/cart';
import { ApiError, Quote, Terminal, formatMoney } from '../core/models';

const MESSAGES = {
  name: 'Enter your name.',
  email: 'Enter a valid email address.',
  phone: 'Enter a valid phone number.',
  terminalId: 'Choose a parcel terminal.',
  termsAccepted: 'You must accept the terms.',
};

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: './flow.css',
  template: `
    <section class="flow-page bg-black bg-texture">
      <div class="container narrow">
        <span class="eyebrow">Shop</span>
        <h2>Checkout</h2>

        @if (quote(); as q) {
          <div class="card">
            <div class="totals flush">
              @for (l of q.lines; track l.slug) {
                <span>{{ l.quantity }} × {{ l.name }}</span><span>{{ money(l.lineTotalCents, q.currency) }}</span>
              }
              <span>Omniva delivery</span><span>{{ money(q.shippingCents, q.currency) }}</span>
              <span class="total">Total</span><span class="total">{{ money(q.totalCents, q.currency) }}</span>
            </div>
          </div>

          <form class="card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <label for="name">Full name</label>
            <input id="name" type="text" formControlName="name" autocomplete="name" maxlength="100" />
            @if (invalid('name', 'customer.name'); as message) { <div class="field-error">{{ message }}</div> }

            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" autocomplete="email" maxlength="254" />
            @if (invalid('email', 'customer.email'); as message) { <div class="field-error">{{ message }}</div> }

            <label for="phone">Phone</label>
            <input id="phone" type="tel" formControlName="phone" autocomplete="tel" maxlength="20" />
            @if (invalid('phone', 'customer.phone'); as message) { <div class="field-error">{{ message }}</div> }

            <label for="country">Delivery country</label>
            <select id="country" [value]="country()" (change)="chooseCountry($any($event.target).value)">
              <option value="" disabled>Choose a country</option>
              <option value="LV">Latvia</option>
              <option value="LT">Lithuania</option>
              <option value="EE">Estonia</option>
            </select>

            <label for="terminal">Omniva parcel terminal</label>
            <select id="terminal" formControlName="terminalId">
              <option value="" disabled>{{ country() ? 'Choose a terminal' : 'Choose a country first' }}</option>
              @for (g of regions(); track g.region) {
                <optgroup [label]="g.region">
                  @for (t of g.terminals; track t.id) {
                    <option [value]="t.id">{{ t.name }}{{ t.address ? ' — ' + t.address : '' }}</option>
                  }
                </optgroup>
              }
            </select>
            @if (terminalsFailed()) {
              <div class="field-error">
                Could not load parcel terminals.
                <button class="link-btn" type="button" (click)="loadTerminals()">Try again</button>
              </div>
            }
            @if (invalid('terminalId', 'shipping.terminalId'); as message) { <div class="field-error">{{ message }}</div> }

            <label class="check">
              <input type="checkbox" formControlName="termsAccepted" />
              I accept the terms of purchase
            </label>
            @if (invalid('termsAccepted', 'termsAccepted'); as message) { <div class="field-error">{{ message }}</div> }

            @if (error()) { <p class="error-banner">{{ error() }}</p> }

            <div class="actions-row">
              <button class="btn btn-accent" type="submit" [disabled]="busy()">Place order and pay</button>
              <a class="btn btn-outline" routerLink="/cart">Back to cart</a>
            </div>
          </form>
        } @else if (error()) {
          <p class="error-banner">{{ error() }}</p>
        } @else {
          <p class="muted">Loading…</p>
        }
      </div>
    </section>
  `,
})
export class CheckoutPage {
  private api = inject(ShopApi);
  private cart = inject(CartService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  readonly quote = signal<Quote | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly submitted = signal(false);
  private serverFields = signal<Record<string, string>>({});

  private terminals = signal<Terminal[]>([]);
  readonly terminalsFailed = signal(false);
  readonly country = signal('');
  /** Terminals of the chosen country, grouped by region (the server sends them sorted). */
  readonly regions = computed(() => {
    const groups: { region: string; terminals: Terminal[] }[] = [];
    for (const t of this.terminals()) {
      if (t.country !== this.country()) continue;
      const region = t.region || 'Other';
      const last = groups[groups.length - 1];
      if (last?.region === region) last.terminals.push(t);
      else groups.push({ region, terminals: [t] });
    }
    return groups;
  });

  // mirrors the backend validation; the server checks again
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9 ()-]{6,20}$/)]],
    terminalId: ['', Validators.required],
    termsAccepted: [false, Validators.requiredTrue],
  });

  constructor() {
    this.load();
    this.loadTerminals();
  }

  chooseCountry(country: string) {
    this.country.set(country);
    this.form.controls.terminalId.reset();
  }

  async loadTerminals() {
    this.terminalsFailed.set(false);
    try {
      this.terminals.set(await this.api.terminals());
    } catch {
      this.terminalsFailed.set(true);
    }
  }

  money(cents: number, currency: string) {
    return formatMoney(cents, currency);
  }

  invalid(control: keyof typeof MESSAGES, serverField: string): string | null {
    const c = this.form.controls[control];
    if (c.invalid && (c.touched || this.submitted())) return MESSAGES[control];
    return this.serverFields()[serverField] ?? null;
  }

  async submit() {
    this.submitted.set(true);
    this.error.set('');
    this.serverFields.set({});
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    try {
      const v = this.form.getRawValue();
      const result = await this.api.checkout({
        items: this.cart.items(),
        customer: { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() },
        shipping: { method: 'OMNIVA_PARCEL_TERMINAL', terminalId: v.terminalId },
        termsAccepted: v.termsAccepted,
      });
      this.cart.markOrdered(result.orderId);
      if (result.paymentUrl.startsWith('/')) {
        await this.router.navigateByUrl(result.paymentUrl);
      } else {
        window.location.assign(result.paymentUrl); // hosted payment page
      }
    } catch (e) {
      this.showError(e);
    } finally {
      this.busy.set(false);
    }
  }

  private showError(e: unknown) {
    const response = e as HttpErrorResponse;
    const body = response.error as ApiError | null;
    if (response.status === 503) {
      this.error.set('Online payment is not available yet. Please contact us to order.');
    } else if (response.status === 409) {
      this.error.set((body?.message ?? 'Stock changed.') + ' Please check your cart.');
    } else if (response.status === 400 && body?.fields) {
      this.serverFields.set(body.fields);
      this.error.set('Please check the highlighted fields.');
    } else {
      this.error.set('Could not place the order. Please try again.');
    }
  }

  private async load() {
    if (this.cart.items().length === 0) {
      await this.router.navigateByUrl('/cart');
      return;
    }
    try {
      const quote = await this.api.quote(this.cart.items());
      if (quote.checkoutAllowed) {
        this.quote.set(quote);
      } else {
        await this.router.navigateByUrl('/cart'); // the cart page explains what is wrong
      }
    } catch {
      this.error.set('Could not load your cart. Please try again.');
    }
  }
}
