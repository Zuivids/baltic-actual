import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ShopApi } from '../core/api';
import { Order, formatMoney } from '../core/models';

/** Stand-in for the payment provider's page. The backend only accepts it in the dev profile. */
@Component({
  selector: 'app-mock-pay',
  styleUrl: './flow.css',
  template: `
    <section class="flow-page bg-black bg-texture">
      <div class="container narrow">
        <span class="eyebrow">Test mode</span>
        <h2>Test payment</h2>
        <p class="muted">No money is moved. Choose how this payment should end.</p>

        @if (error()) { <p class="error-banner">{{ error() }}</p> }

        @if (order(); as o) {
          <div class="card">
            <div class="totals flush">
              <span>Order</span><span>{{ o.orderNumber }}</span>
              <span class="total">Total</span><span class="total">{{ money(o) }}</span>
            </div>
            <div class="actions-row">
              <button class="btn btn-accent" type="button" (click)="pay('SUCCESS')" [disabled]="busy()">Pay successfully</button>
              <button class="btn btn-outline" type="button" (click)="pay('FAILURE')" [disabled]="busy()">Fail payment</button>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class MockPayPage {
  private api = inject(ShopApi);
  private router = inject(Router);
  private orderId = inject(ActivatedRoute).snapshot.paramMap.get('orderId')!;

  readonly order = signal<Order | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');

  constructor() {
    this.api
      .order(this.orderId)
      .then(async (o) => {
        if (o.status === 'PENDING_PAYMENT') this.order.set(o);
        else await this.showOrder();
      })
      .catch(() => this.error.set('Order not found.'));
  }

  money(o: Order) {
    return formatMoney(o.totalCents, o.currency);
  }

  async pay(outcome: 'SUCCESS' | 'FAILURE') {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.api.mockPay(this.orderId, outcome);
      await this.showOrder();
    } catch {
      this.error.set('Payment could not be completed.');
    } finally {
      this.busy.set(false);
    }
  }

  private showOrder() {
    return this.router.navigate(['/order', this.orderId], { replaceUrl: true });
  }
}
