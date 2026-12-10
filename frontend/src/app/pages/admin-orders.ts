import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminApi } from '../core/api';
import { AdminOrderSummary, ORDER_STATUS_LABELS, OrderStatus, Page, formatMoney } from '../core/models';

const PAGE_SIZES = [10, 20, 50];
const DEFAULT_SIZE = 20;

/** Filters and page live in the URL, so reload and the back button keep the view. */
@Component({
  selector: 'app-admin-orders',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  styleUrls: ['./admin.css', './admin-orders.css'],
  template: `
    <section class="admin-page bg-black bg-texture">
      <div class="container">
        <div class="tabs">
          <a routerLink="/admin">Products</a>
          <a routerLink="/admin/orders" class="active">Orders</a>
          <a routerLink="/admin/landing">Landing page</a>
        </div>
        <div class="head">
          <div>
            <span class="eyebrow">Admin</span>
            <h2>Orders</h2>
          </div>
          <div class="head-actions">
            <button class="btn btn-outline btn-sm" type="button" (click)="load()">Refresh</button>
          </div>
        </div>

        <form class="filters" [formGroup]="filters" (ngSubmit)="apply()">
          <div class="search">
            <label for="q">Search</label>
            <input id="q" type="search" formControlName="q" placeholder="Order number, name or email" />
          </div>
          <div>
            <label for="status">Status</label>
            <select id="status" formControlName="status" (change)="apply()">
              <option value="">All</option>
              @for (s of statuses; track s) {
                <option [value]="s">{{ labels[s] }}</option>
              }
            </select>
          </div>
          <div>
            <label for="from">From</label>
            <input id="from" type="date" formControlName="from" (change)="apply()" />
          </div>
          <div>
            <label for="to">To</label>
            <input id="to" type="date" formControlName="to" (change)="apply()" />
          </div>
          <div class="filter-buttons">
            <button class="btn btn-accent btn-sm" type="submit">Filter</button>
            <button class="btn btn-outline btn-sm" type="button" (click)="clear()">Clear</button>
          </div>
        </form>

        @if (error()) {
          <p class="error-banner">{{ error() }}</p>
        }

        <div class="card table-wrap">
          <table>
            <thead>
              <tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              @for (o of result()?.items; track o.id) {
                <tr>
                  <td>{{ o.orderNumber }}</td>
                  <td>{{ o.createdAt | date: 'dd.MM.yyyy HH:mm' }}</td>
                  <td>{{ o.customerName }}<div class="muted">{{ o.customerEmail }}</div></td>
                  <td>{{ money(o) }}</td>
                  <td><span class="status status-{{ o.status }}">{{ labels[o.status] }}</span></td>
                  <td class="actions">
                    @switch (o.status) {
                      @case ('PAID') {
                        <button class="btn btn-accent btn-sm" type="button" [disabled]="busy()" (click)="setStatus(o, 'SHIPPED')">Mark sent</button>
                      }
                      @case ('SHIPPED') {
                        <button class="btn btn-outline btn-sm undo" type="button" [disabled]="busy()" (click)="setStatus(o, 'PAID')" title="Undo: not sent yet" aria-label="Undo: not sent yet">Undo</button>
                        <button class="btn btn-accent btn-sm" type="button" [disabled]="busy()" (click)="setStatus(o, 'DELIVERED')">Mark delivered</button>
                      }
                      @case ('DELIVERED') {
                        <button class="btn btn-outline btn-sm undo" type="button" [disabled]="busy()" (click)="setStatus(o, 'SHIPPED')" title="Undo: not delivered yet" aria-label="Undo: not delivered yet">Undo</button>
                      }
                    }
                    <a class="btn btn-outline btn-sm" [routerLink]="['/admin/orders', o.id]">View</a>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="muted">{{ loading() ? 'Loading…' : 'No orders found.' }}</td></tr>
              }
            </tbody>
          </table>
        </div>

        @if (result(); as r) {
          <div class="pager">
            <span class="muted">Orders: {{ r.totalItems }}</span>
            <div class="pager-controls">
              <div class="segments" role="group" aria-label="Orders per page">
                <span>Per page</span>
                @for (n of sizes; track n) {
                  <button type="button" [class.active]="n === r.size" [attr.aria-pressed]="n === r.size" (click)="setSize(n)">{{ n }}</button>
                }
              </div>
              <div class="pages">
                <button type="button" (click)="goTo(r.page - 1)" [disabled]="r.page === 0">← Previous</button>
                <strong>{{ r.page + 1 }} / {{ r.totalPages || 1 }}</strong>
                <button type="button" (click)="goTo(r.page + 1)" [disabled]="r.page + 1 >= r.totalPages">Next →</button>
              </div>
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class AdminOrdersPage {
  private api = inject(AdminApi);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly labels = ORDER_STATUS_LABELS;
  readonly statuses = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];
  readonly sizes = PAGE_SIZES;
  readonly result = signal<Page<AdminOrderSummary> | null>(null);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly filters = inject(FormBuilder).nonNullable.group({ q: '', status: '', from: '', to: '' });
  private request = 0;

  constructor() {
    this.route.queryParams.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.api.ordersView = { ...params };
      this.filters.setValue({
        q: params['q'] ?? '',
        status: params['status'] ?? '',
        from: params['from'] ?? '',
        to: params['to'] ?? '',
      });
      this.load();
    });
  }

  money(o: AdminOrderSummary) {
    return formatMoney(o.totalCents, o.currency);
  }

  /** New filters start again from the first page. */
  apply() {
    const { q, status, from, to } = this.filters.getRawValue();
    this.navigate({ q: q.trim() || null, status: status || null, from: from || null, to: to || null, page: null });
  }

  clear() {
    this.navigate({ q: null, status: null, from: null, to: null, page: null });
  }

  goTo(page: number) {
    this.navigate({ page: page > 0 ? page + 1 : null });
  }

  setSize(size: number) {
    this.navigate({ size: size === DEFAULT_SIZE ? null : size, page: null });
  }

  /** Reloads afterwards, because the order may no longer match the status filter. */
  async setStatus(order: AdminOrderSummary, status: OrderStatus) {
    this.busy.set(true);
    let failed = false;
    try {
      await this.api.setOrderStatus(order.id, status);
    } catch {
      failed = true;
    }
    await this.load();
    if (failed) this.error.set('Could not change the status of ' + order.orderNumber + '.');
    this.busy.set(false);
  }

  async load() {
    const id = ++this.request;
    const view = this.api.ordersView;
    const size = Number(view['size']);
    const params: Record<string, string | number> = {
      page: Math.max(0, (Number(view['page']) || 1) - 1), // the URL counts from 1
      size: PAGE_SIZES.includes(size) ? size : DEFAULT_SIZE,
    };
    if (view['q']) params['q'] = view['q'];
    if (view['status']) params['status'] = view['status'];
    // dates are whole local days: "to" includes the chosen day
    if (view['from']) params['from'] = startOfDay(view['from'], 0);
    if (view['to']) params['to'] = startOfDay(view['to'], 1);

    this.loading.set(true);
    try {
      const result = await this.api.orders(params);
      if (id !== this.request) return; // a newer filter is on its way
      this.result.set(result);
      this.error.set('');
    } catch {
      if (id !== this.request) return;
      this.result.set(null);
      this.error.set('Could not load orders.');
    } finally {
      if (id === this.request) this.loading.set(false);
    }
  }

  private navigate(queryParams: Record<string, string | number | null>) {
    this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge' });
  }
}

function startOfDay(date: string, addDays: number): string {
  const day = new Date(date + 'T00:00');
  if (Number.isNaN(day.getTime())) return date; // the server rejects it
  day.setDate(day.getDate() + addDays);
  return day.toISOString();
}
