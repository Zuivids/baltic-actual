/** Public product, as returned by GET /api/products. Mirrors the backend ProductResponse DTO. */
export interface Product {
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  inStock: boolean;
  imageUrl: string | null;
}

/** Admin product. Mirrors AdminProductResponse. */
export interface AdminProduct {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  stock: number;
  imageUrl: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Mirrors ProductRequest. */
export interface ProductRequest {
  name: string;
  description: string | null;
  priceCents: number;
  stock: number;
  imageUrl: string | null;
  active: boolean;
}

export interface ApiError {
  status: number;
  message: string;
  fields?: Record<string, string>;
}

export function formatMoney(cents: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(cents / 100);
}

export interface CartItem {
  slug: string;
  quantity: number;
}

/** Mirrors QuoteResponse. All prices come from the server. */
export interface QuoteLine {
  slug: string;
  name: string;
  imageUrl: string | null;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  maxQuantity: number;
  problem: 'UNAVAILABLE' | 'NOT_ENOUGH_STOCK' | null;
}

export interface Quote {
  lines: QuoteLine[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
  checkoutAllowed: boolean;
}

/** Mirrors CheckoutRequest. */
export interface CheckoutRequest {
  items: CartItem[];
  customer: { name: string; email: string; phone: string };
  shipping: { method: 'OMNIVA_PARCEL_TERMINAL'; terminalId: string };
  termsAccepted: boolean;
}

export interface CheckoutResponse {
  orderId: string;
  orderNumber: string;
  paymentUrl: string;
}

/** Mirrors OrderResponse (public view, no personal data). */
export interface Order {
  orderId: string;
  orderNumber: string;
  status: 'PENDING_PAYMENT' | 'PAID' | 'PAYMENT_FAILED' | 'CANCELLED';
  items: { name: string; unitPriceCents: number; quantity: number; lineTotalCents: number }[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
  createdAt: string;
}
