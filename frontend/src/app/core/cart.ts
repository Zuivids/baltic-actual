import { Injectable, computed, signal } from '@angular/core';
import { CartItem } from './models';

/** Same limits as the backend validation. */
export const MAX_QUANTITY = 20;
const MAX_LINES = 20;

const CART_KEY = 'ba-cart';
const PENDING_KEY = 'ba-pending-order';

/**
 * Guest cart, kept in the browser. Holds only slugs and quantities;
 * prices and stock are always asked from the server.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(load());
  readonly count = computed(() => this.items().reduce((sum, i) => sum + i.quantity, 0));

  quantityOf(slug: string): number {
    return this.items().find((i) => i.slug === slug)?.quantity ?? 0;
  }

  add(slug: string) {
    this.setQuantity(slug, this.quantityOf(slug) + 1);
  }

  setQuantity(slug: string, quantity: number) {
    const qty = Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity)));
    const items = this.items();
    if (qty === 0) {
      this.save(items.filter((i) => i.slug !== slug));
    } else if (items.some((i) => i.slug === slug)) {
      this.save(items.map((i) => (i.slug === slug ? { slug, quantity: qty } : i)));
    } else if (items.length < MAX_LINES) {
      this.save([...items, { slug, quantity: qty }]);
    }
  }

  /** Remember which order this cart turned into, so it is emptied only once that order is paid. */
  markOrdered(orderId: string) {
    localStorage.setItem(PENDING_KEY, orderId);
  }

  orderPaid(orderId: string) {
    if (localStorage.getItem(PENDING_KEY) !== orderId) return;
    localStorage.removeItem(PENDING_KEY);
    this.save([]);
  }

  private save(items: CartItem[]) {
    this.items.set(items);
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }
}

/** localStorage is user-editable, so anything unexpected is dropped. */
function load(): CartItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (i) => typeof i?.slug === 'string' && Number.isInteger(i.quantity) && i.quantity >= 1 && i.quantity <= MAX_QUANTITY,
      )
      .slice(0, MAX_LINES)
      .map((i) => ({ slug: i.slug, quantity: i.quantity }));
  } catch {
    return [];
  }
}
