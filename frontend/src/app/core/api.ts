import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  LoginStep, AdminOrder, AdminOrderSummary, AdminProduct, CartItem, CheckoutRequest, CheckoutResponse, Order, OrderStatus, Page, Product, ProductRequest, Quote, Terminal,
} from './models';

@Injectable({ providedIn: 'root' })
export class ShopApi {
  private http = inject(HttpClient);

  products() {
    return firstValueFrom(this.http.get<Product[]>('/api/products'));
  }
  quote(items: CartItem[]) {
    return firstValueFrom(this.http.post<Quote>('/api/cart/quote', { items }));
  }
  terminals() {
    return firstValueFrom(this.http.get<Terminal[]>('/api/shipping/omniva/terminals'));
  }
  checkout(req: CheckoutRequest) {
    return firstValueFrom(this.http.post<CheckoutResponse>('/api/orders', req));
  }
  order(orderId: string) {
    return firstValueFrom(this.http.get<Order>('/api/orders/' + encodeURIComponent(orderId)));
  }
  mockPay(orderId: string, outcome: 'SUCCESS' | 'FAILURE') {
    return firstValueFrom(
      this.http.post<Order>('/api/payments/mock/' + encodeURIComponent(orderId) + '/pay', { outcome }),
    );
  }
}

@Injectable({ providedIn: 'root' })
export class AdminApi {
  private http = inject(HttpClient);

  /** Filters last used on the order list, so "All orders" returns to the same view. */
  ordersView: Record<string, string> = {};

  orders(params: Record<string, string | number>) {
    return firstValueFrom(this.http.get<Page<AdminOrderSummary>>('/api/admin/orders', { params }));
  }
  setOrderStatus(id: number, status: OrderStatus) {
    return firstValueFrom(this.http.put<AdminOrder>('/api/admin/orders/' + id + '/status', { status }));
  }
  order(id: number) {
    return firstValueFrom(this.http.get<AdminOrder>('/api/admin/orders/' + id));
  }
  list() {
    return firstValueFrom(this.http.get<AdminProduct[]>('/api/admin/products'));
  }
  get(id: number) {
    return firstValueFrom(this.http.get<AdminProduct>(`/api/admin/products/${id}`));
  }
  create(req: ProductRequest) {
    return firstValueFrom(this.http.post<AdminProduct>('/api/admin/products', req));
  }
  update(id: number, req: ProductRequest) {
    return firstValueFrom(this.http.put<AdminProduct>(`/api/admin/products/${id}`, req));
  }
  remove(id: number) {
    return firstValueFrom(this.http.delete<void>(`/api/admin/products/${id}`));
  }
  upload(file: File) {
    const form = new FormData();
    form.append('file', file);
    return firstValueFrom(this.http.post<{ url: string }>('/api/admin/uploads', form));
  }
}

/**
 * Admin session handling. The session lives in an HttpOnly cookie that scripts
 * cannot read; Angular's HttpClient echoes the XSRF-TOKEN cookie as X-XSRF-TOKEN
 * on mutating requests automatically.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  readonly username = signal<string | null>(null);

  async check(): Promise<boolean> {
    try {
      const me = await firstValueFrom(this.http.get<{ username: string }>('/api/admin/me'));
      this.username.set(me.username);
      return true;
    } catch {
      this.username.set(null);
      return false;
    }
  }

  /** Step 1: the password. The answer says whether a code is needed. */
  async login(username: string, password: string): Promise<LoginStep> {
    const result = await firstValueFrom(
      this.http.post<LoginStep>('/api/admin/login', { username, password }),
    );
    if (result.step === 'DONE') this.username.set(username);
    return result;
  }

  /** Step 2: the code from the authenticator app. */
  async verifyCode(username: string, code: string): Promise<void> {
    await firstValueFrom(this.http.post('/api/admin/login/verify-mfa', { code }));
    this.username.set(username);
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post('/api/admin/logout', null));
    } finally {
      this.username.set(null);
    }
  }
}
