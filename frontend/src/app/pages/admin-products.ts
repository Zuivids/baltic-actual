import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminApi, AuthService } from '../core/api';
import { AdminProduct, formatMoney } from '../core/models';

@Component({
  selector: 'app-admin-products',
  imports: [RouterLink],
  styleUrl: './admin.css',
  template: `
    <section class="admin-page bg-black bg-texture">
      <div class="container">
        <div class="head">
          <div>
            <span class="eyebrow">Admin</span>
            <h2>Products</h2>
          </div>
          <div class="head-actions">
            <a class="btn btn-accent btn-sm" routerLink="/admin/products/new">New product</a>
            <button class="btn btn-outline btn-sm" type="button" (click)="logout()">Log out</button>
          </div>
        </div>

        @if (error()) {
          <p class="error-banner">{{ error() }}</p>
        }

        <div class="card table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              @for (p of products(); track p.id) {
                <tr>
                  <td>{{ p.name }}</td>
                  <td>{{ money(p) }}</td>
                  <td>{{ p.stock }}</td>
                  <td>{{ p.active ? 'Visible' : 'Hidden' }}</td>
                  <td class="actions">
                    <a class="btn btn-outline btn-sm" [routerLink]="['/admin/products', p.id]">Edit</a>
                    <button class="btn btn-outline btn-danger btn-sm" type="button" (click)="remove(p)">Delete</button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="muted">No products yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `,
  styles: `
    .head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 16px; margin-bottom: 22px; }
    .head h2 { margin: 0; }
    .head-actions { display: flex; gap: 10px; }
    .table-wrap { padding: 0; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 14px 18px; border-bottom: 1px solid var(--border); }
    th { color: var(--muted); font-family: var(--font-head); font-weight: 500; font-size: 0.75rem; letter-spacing: 0.12em; text-transform: uppercase; }
    tbody tr:last-child td { border-bottom: 0; }
    .actions { text-align: right; white-space: nowrap; }
    .actions .btn { margin-left: 8px; }
  `,
})
export class AdminProductsPage {
  private api = inject(AdminApi);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly products = signal<AdminProduct[]>([]);
  readonly error = signal('');

  constructor() {
    this.load();
  }

  money(p: AdminProduct) {
    return formatMoney(p.priceCents, p.currency);
  }

  private async load() {
    try {
      this.products.set(await this.api.list());
    } catch {
      this.error.set('Could not load products.');
    }
  }

  async remove(p: AdminProduct) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await this.api.remove(p.id);
      await this.load();
    } catch {
      this.error.set('Delete failed.');
    }
  }

  async logout() {
    await this.auth.logout();
    await this.router.navigateByUrl('/admin/login');
  }
}
