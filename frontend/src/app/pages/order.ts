import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ShopApi } from '../core/api';
import { CartService } from '../core/cart';
import { Order, formatMoney, isPaid } from '../core/models';

const STATUS_TEXT: Record<Order['status'], { title: string; text: string }> = {
  PENDING_PAYMENT: { title: 'Awaiting payment', text: 'Your items are reserved for a short time.' },
  PAID: { title: 'Payment received', text: 'Thank you! We will prepare your parcel.' },
  SHIPPED: { title: 'Order sent', text: 'Your parcel is on its way.' },
  DELIVERED: { title: 'Order delivered', text: 'Thank you for your order!' },
  PAYMENT_FAILED: { title: 'Payment failed', text: 'Nothing was charged. Your cart is still there, so you can try again.' },
  CANCELLED: { title: 'Order cancelled', text: 'The payment was not completed in time.' },
};

@Component({
  selector: 'app-order',
  imports: [RouterLink],
  styleUrl: './flow.css',
  template: `
    <section class="flow-page bg-black bg-texture">
      <div class="container narrow">
        @if (order(); as o) {
          <span class="eyebrow">Order {{ o.orderNumber }}</span>
          <h2>{{ status[o.status].title }}</h2>
          <p class="muted">{{ status[o.status].text }}</p>

          <div class="card">
            <div class="totals flush">
              @for (l of o.items; track $index) {
                <span>{{ l.quantity }} × {{ l.name }}</span><span>{{ money(l.lineTotalCents, o.currency) }}</span>
              }
              <span>Omniva delivery</span><span>{{ money(o.shippingCents, o.currency) }}</span>
              <span class="total">Total</span><span class="total">{{ money(o.totalCents, o.currency) }}</span>
            </div>
          </div>

          <div class="actions-row">
            @if (o.status === 'PENDING_PAYMENT') {
              <a class="btn btn-accent" [routerLink]="['/checkout/pay', o.orderId]">Continue to payment</a>
            } @else if (!paid(o.status)) {
              <a class="btn btn-accent" routerLink="/cart">Back to cart</a>
            }
            <a class="btn btn-outline" routerLink="/shop">Back to shop</a>
          </div>
        } @else if (error()) {
          <h2>Order not found</h2>
          <div class="actions-row"><a class="btn btn-outline" routerLink="/shop">Back to shop</a></div>
        } @else {
          <p class="muted">Loading…</p>
        }
      </div>
    </section>
  `,
})
export class OrderPage {
  private api = inject(ShopApi);
  private cart = inject(CartService);

  readonly status = STATUS_TEXT;
  readonly paid = isPaid;
  readonly order = signal<Order | null>(null);
  readonly error = signal(false);

  constructor() {
    this.api
      .order(inject(ActivatedRoute).snapshot.paramMap.get('orderId')!)
      .then((o) => {
        if (isPaid(o.status)) this.cart.orderPaid(o.orderId);
        this.order.set(o);
      })
      .catch(() => this.error.set(true));
  }

  money(cents: number, currency: string) {
    return formatMoney(cents, currency);
  }
}
