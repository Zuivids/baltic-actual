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

/** Omniva parcel terminal, as returned by GET /api/shipping/omniva/terminals. */
export interface Terminal {
  id: string;
  name: string;
  country: 'EE' | 'LV' | 'LT';
  region: string;
  address: string;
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

export type OrderStatus =
  | 'PENDING_PAYMENT' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'PAYMENT_FAILED' | 'CANCELLED';

/** The customer's money has arrived: paid, or further along. */
export const isPaid = (status: OrderStatus) => status === 'PAID' || status === 'SHIPPED' || status === 'DELIVERED';

/** Mirrors OrderResponse (public view, no personal data). */
export interface Order {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  items: { name: string; unitPriceCents: number; quantity: number; lineTotalCents: number }[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  currency: string;
  createdAt: string;
}

/** Mirrors AdminOrderResponse.Summary. */
export interface AdminOrderSummary {
  id: number;
  orderNumber: string;
  status: Order['status'];
  customerName: string;
  customerEmail: string;
  totalCents: number;
  currency: string;
  createdAt: string;
}

/** Mirrors AdminOrderResponse. */
export interface AdminOrder extends AdminOrderSummary {
  publicId: string;
  customerPhone: string;
  shippingMethod: 'OMNIVA_PARCEL_TERMINAL';
  terminalId: string;
  terminalName: string | null;
  items: Order['items'];
  subtotalCents: number;
  shippingCents: number;
  payments: { provider: string; providerRef: string; status: 'PENDING' | 'SUCCEEDED' | 'FAILED'; amountCents: number }[];
  termsAcceptedAt: string;
  updatedAt: string;
}

export const ORDER_STATUS_LABELS: Record<Order['status'], string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  PAID: 'Paid',
  SHIPPED: 'Sent',
  DELIVERED: 'Delivered',
  PAYMENT_FAILED: 'Payment failed',
  CANCELLED: 'Cancelled',
};

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

/** What the login screen does next; secret and otpauthUri only during authenticator setup. */
export interface LoginStep {
  step: 'DONE' | 'CODE' | 'SETUP';
  secret?: string;
  otpauthUri?: string;
}
