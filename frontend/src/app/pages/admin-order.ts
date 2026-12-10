import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminApi } from '../core/api';
import { AdminOrder, ORDER_STATUS_LABELS, OrderStatus, formatMoney } from '../core/models';

@Component({
  selector: 'app-admin-order',
  imports: [RouterLink, DatePipe],
  styleUrl: './admin.css',
  template: `
    <section class="admin-page bg-black bg-texture">
      <div class="container narrow">
        <a class="muted" routerLink="/admin/orders" [queryParams]="api.ordersView">← All orders</a>

        @if (error()) {
          <p class="error-banner">{{ error() }}</p>
        }

        @if (order(); as o) {
          <h2>{{ o.orderNumber }}</h2>
          <p class="muted">{{ labels[o.status] }} · {{ o.createdAt | date: 'dd.MM.yyyy HH:mm' }}</p>

          <div class="card">
            <span class="eyebrow">Status</span>
            <div class="status-actions">
              @switch (o.status) {
                @case ('PAID') {
                  <button class="btn btn-accent btn-sm" type="button" [disabled]="busy()" (click)="setStatus('SHIPPED')">Mark as sent</button>
                }
                @case ('SHIPPED') {
                  <button class="btn btn-accent btn-sm" type="button" [disabled]="busy()" (click)="setStatus('DELIVERED')">Mark as delivered</button>
                  <button class="btn btn-outline btn-sm" type="button" [disabled]="busy()" (click)="setStatus('PAID')">Undo: not sent yet</button>
                }
                @case ('DELIVERED') {
                  <button class="btn btn-outline btn-sm" type="button" [disabled]="busy()" (click)="setStatus('SHIPPED')">Undo: not delivered yet</button>
                }
                @default {
                  <div class="muted">Only paid orders can be marked as sent.</div>
                }
              }
            </div>
          </div>

          <div class="card">
            <span class="eyebrow">Customer</span>
            <div>{{ o.customerName }}</div>
            <div><a [href]="'mailto:' + o.customerEmail">{{ o.customerEmail }}</a></div>
            <div><a [href]="'tel:' + o.customerPhone">{{ o.customerPhone }}</a></div>
          </div>

          <div class="card">
            <span class="eyebrow">Delivery</span>
            <div>Omniva parcel terminal: {{ o.terminalName ?? o.terminalId }}</div>
            @if (o.terminalName) {
              <div class="muted">ID {{ o.terminalId }}</div>
            }
          </div>

          <div class="card table-wrap">
            <table>
              <thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Sum</th></tr></thead>
              <tbody>
                @for (l of o.items; track $index) {
                  <tr>
                    <td>{{ l.name }}</td>
                    <td>{{ money(l.unitPriceCents) }}</td>
                    <td>{{ l.quantity }}</td>
                    <td>{{ money(l.lineTotalCents) }}</td>
                  </tr>
                }
                <tr><td colspan="3">Delivery</td><td>{{ money(o.shippingCents) }}</td></tr>
                <tr><td colspan="3"><strong>Total</strong></td><td><strong>{{ money(o.totalCents) }}</strong></td></tr>
              </tbody>
            </table>
          </div>

          <div class="card">
            <span class="eyebrow">Payment</span>
            @for (p of o.payments; track p.providerRef) {
              <div>{{ p.provider }} · {{ p.status }} · {{ money(p.amountCents) }}</div>
              <div class="muted">{{ p.providerRef }}</div>
            } @empty {
              <div class="muted">No payment recorded.</div>
            }
          </div>
        } @else if (!error()) {
          <p class="muted">Loading…</p>
        }
      </div>
    </section>
  `,
  styles: `
    .card { margin-bottom: 18px; }
    h2 { margin: 18px 0 0; }
    .status-actions { display: flex; flex-wrap: wrap; gap: 10px; }
  `,
})
export class AdminOrderPage {
  readonly api = inject(AdminApi);
  readonly busy = signal(false);

  readonly labels = ORDER_STATUS_LABELS;
  readonly order = signal<AdminOrder | null>(null);
  readonly error = signal('');

  constructor() {
    this.api
      .order(Number(inject(ActivatedRoute).snapshot.paramMap.get('id')))
      .then((o) => this.order.set(o))
      .catch(() => this.error.set('Order not found.'));
  }

  async setStatus(status: OrderStatus) {
    this.busy.set(true);
    this.error.set('');
    try {
      this.order.set(await this.api.setOrderStatus(this.order()!.id, status));
    } catch {
      this.error.set('Could not change the status. Reload the page and try again.');
    } finally {
      this.busy.set(false);
    }
  }

  money(cents: number) {
    return formatMoney(cents, this.order()!.currency);
  }
}
