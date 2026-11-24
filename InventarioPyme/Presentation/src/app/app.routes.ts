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
      {
        path: 'ventas',
        title: 'Ventas · Inventario PYME',
        loadComponent: () => import('./pages/ventas/ventas-list').then((m) => m.VentasListPage),
      },
      {
        path: 'ventas/nueva',
        title: 'Nueva venta · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Vendedor')],
        loadComponent: () => import('./pages/ventas/venta-nueva').then((m) => m.VentaNuevaPage),
      },
      {
        path: 'ventas/:id',
        title: 'Detalle de venta · Inventario PYME',
        loadComponent: () => import('./pages/ventas/venta-detalle').then((m) => m.VentaDetallePage),
      },
      {
        path: 'movimientos',
        title: 'Movimientos · Inventario PYME',
        loadComponent: () => import('./pages/movimientos/movimientos').then((m) => m.MovimientosPage),
      },
      {
        path: 'reportes',
        title: 'Reportes · Inventario PYME',
        loadComponent: () => import('./pages/reportes/reportes').then((m) => m.ReportesPage),
      },
    ],
  },
  {
    path: '**',
    title: 'No encontrado · Inventario PYME',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
