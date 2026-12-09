import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [
  {
    path: '', pathMatch: 'full',
    title: 'Baltic Actual — Tactical Training & Shooting Range Experiences',
    loadComponent: () => import('./pages/home').then((m) => m.HomePage),
  },
  { path: 'shop', title: 'Shop | Baltic Actual', loadComponent: () => import('./pages/shop').then((m) => m.ShopPage) },
  {
    path: 'shooting-range',
    title: 'Shooting Range Booking — Coming Soon | Baltic Actual',
    loadComponent: () => import('./pages/shooting-range').then((m) => m.ShootingRangePage),
  },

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
      { path: 'products/new', loadComponent: () => import('./pages/admin-product-form').then((m) => m.AdminProductFormPage) },
      { path: 'products/:id', loadComponent: () => import('./pages/admin-product-form').then((m) => m.AdminProductFormPage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
