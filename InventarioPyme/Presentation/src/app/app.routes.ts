import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards';

export const routes: Routes = [
  {
    path: 'login',
    canMatch: [guestGuard],
    title: 'Iniciar sesión · Inventario PYME',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
  {
    path: '',
    canMatch: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        title: 'Inicio · Inventario PYME',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'productos',
        title: 'Productos · Inventario PYME',
        loadComponent: () => import('./pages/productos/productos-list').then((m) => m.ProductosListPage),
      },
      {
        path: 'productos/nuevo',
        title: 'Nuevo producto · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/productos/producto-form').then((m) => m.ProductoFormPage),
      },
      {
        path: 'productos/:id',
        title: 'Editar producto · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/productos/producto-form').then((m) => m.ProductoFormPage),
      },
    ],
  },
  {
    path: '**',
    title: 'No encontrado · Inventario PYME',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
