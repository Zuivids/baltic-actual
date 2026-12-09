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
