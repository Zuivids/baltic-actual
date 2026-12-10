import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminApi } from '../core/api';
import { AdminOrderSummary, ORDER_STATUS_LABELS, formatMoney } from '../core/models';

@Component({
  selector: 'app-admin-orders',
  imports: [RouterLink, DatePipe],
  styleUrl: './admin.css',
  template: `
    <section class="admin-page bg-black bg-texture">
      <div class="container">
        <div class="tabs">
          <a routerLink="/admin">Products</a>
          <a routerLink="/admin/orders" class="active">Orders</a>
        </div>
        <div class="head">
          <div>
            <span class="eyebrow">Admin</span>
            <h2>Orders</h2>
          </div>
          <div class="head-actions">
            <button class="btn btn-outline btn-sm" type="button" (click)="paidOnly.set(!paidOnly())">
              {{ paidOnly() ? 'Show all' : 'Paid only' }}
            </button>
            <button class="btn btn-outline btn-sm" type="button" (click)="load()">Refresh</button>
          </div>
        </div>

        @if (error()) {
          <p class="error-banner">{{ error() }}</p>
        }

        <div class="card table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              @for (o of visible(); track o.id) {
                <tr>
                  <td>{{ o.orderNumber }}</td>
                  <td>{{ o.createdAt | date: 'dd.MM.yyyy HH:mm' }}</td>
                  <td>{{ o.customerName }}<div class="muted">{{ o.customerEmail }}</div></td>
                  <td>{{ money(o) }}</td>
                  <td>{{ labels[o.status] }}</td>
                  <td class="actions"><a class="btn btn-outline btn-sm" [routerLink]="['/admin/orders', o.id]">View</a></td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="muted">{{ loading() ? 'Loading…' : 'No orders.' }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `,
})
export class AdminOrdersPage {
  private api = inject(AdminApi);

  readonly labels = ORDER_STATUS_LABELS;
  readonly orders = signal<AdminOrderSummary[]>([]);
  readonly paidOnly = signal(false);
  readonly visible = computed(() =>
    this.paidOnly() ? this.orders().filter((o) => o.status === 'PAID') : this.orders(),
  );
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    this.load();
  }

  money(o: AdminOrderSummary) {
    return formatMoney(o.totalCents, o.currency);
  }

  async load() {
    try {
      this.orders.set(await this.api.orders());
      this.error.set('');
    } catch {
      this.error.set('Could not load orders.');
    } finally {
      this.loading.set(false);
    }
  }
}
