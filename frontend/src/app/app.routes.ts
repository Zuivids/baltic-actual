import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';
import { landingResolver } from './core/landing';

export const routes: Routes = [
  {
    path: '', pathMatch: 'full',
    title: 'Baltic Actual — Tactical Training & Shooting Range Experiences',
    resolve: { content: landingResolver },
    loadComponent: () => import('./pages/home').then((m) => m.HomePage),
  },
  { path: 'shop', title: 'Shop | Baltic Actual', loadComponent: () => import('./pages/shop').then((m) => m.ShopPage) },
  {
    path: 'shooting-range',
    title: 'Shooting Range Booking — Coming Soon | Baltic Actual',
    loadComponent: () => import('./pages/shooting-range').then((m) => m.ShootingRangePage),
  },
  { path: 'cart', title: 'Cart | Baltic Actual', loadComponent: () => import('./pages/cart').then((m) => m.CartPage) },
  { path: 'checkout', title: 'Checkout | Baltic Actual', loadComponent: () => import('./pages/checkout').then((m) => m.CheckoutPage) },
  {
    path: 'checkout/pay/:orderId',
    title: 'Test payment | Baltic Actual',
    loadComponent: () => import('./pages/mock-pay').then((m) => m.MockPayPage),
  },
  { path: 'order/:orderId', title: 'Order | Baltic Actual', loadComponent: () => import('./pages/order').then((m) => m.OrderPage) },

  // old static-site URLs keep working
  { path: 'index.html', redirectTo: '' },
  { path: 'shop.html', redirectTo: 'shop' },
  { path: 'shooting-range.html', redirectTo: 'shooting-range' },

  // admin: no link anywhere on the site, reachable by URL only
  { path: 'admin/login', title: 'Admin | Baltic Actual', loadComponent: () => import('./pages/admin-login').then((m) => m.AdminLoginPage) },
  {
    path: 'admin',
    title: 'Admin | Baltic Actual',
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/admin-products').then((m) => m.AdminProductsPage) },
      { path: 'landing', loadComponent: () => import('./pages/admin-landing').then((m) => m.AdminLandingPage) },
      { path: 'orders', loadComponent: () => import('./pages/admin-orders').then((m) => m.AdminOrdersPage) },
      { path: 'orders/:id', loadComponent: () => import('./pages/admin-order').then((m) => m.AdminOrderPage) },
      { path: 'products/new', loadComponent: () => import('./pages/admin-product-form').then((m) => m.AdminProductFormPage) },
      { path: 'products/:id', loadComponent: () => import('./pages/admin-product-form').then((m) => m.AdminProductFormPage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
