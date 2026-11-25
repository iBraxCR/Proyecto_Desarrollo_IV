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
        path: 'clientes',
        title: 'Clientes · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Vendedor')],
        loadComponent: () => import('./pages/clientes/clientes-list').then((m) => m.ClientesListPage),
      },
      {
        path: 'clientes/nuevo',
        title: 'Nuevo cliente · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Vendedor')],
        loadComponent: () => import('./pages/clientes/cliente-form').then((m) => m.ClienteFormPage),
      },
      {
        path: 'clientes/:id',
        title: 'Editar cliente · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Vendedor')],
        loadComponent: () => import('./pages/clientes/cliente-form').then((m) => m.ClienteFormPage),
      },
      {
        path: 'proveedores',
        title: 'Proveedores · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/proveedores/proveedores-list').then((m) => m.ProveedoresListPage),
      },
      {
        path: 'proveedores/nuevo',
        title: 'Nuevo proveedor · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/proveedores/proveedor-form').then((m) => m.ProveedorFormPage),
      },
      {
        path: 'proveedores/:id',
        title: 'Editar proveedor · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/proveedores/proveedor-form').then((m) => m.ProveedorFormPage),
      },
      {
        path: 'categorias',
        title: 'Categorías · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/categorias/categorias-list').then((m) => m.CategoriasListPage),
      },
      {
        path: 'categorias/nueva',
        title: 'Nueva categoría · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/categorias/categoria-form').then((m) => m.CategoriaFormPage),
      },
      {
        path: 'categorias/:id',
        title: 'Editar categoría · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Bodega')],
        loadComponent: () => import('./pages/categorias/categoria-form').then((m) => m.CategoriaFormPage),
      },
      {
        path: 'usuarios',
        title: 'Usuarios · Inventario PYME',
        canMatch: [roleGuard('Admin')],
        loadComponent: () => import('./pages/usuarios/usuarios-list').then((m) => m.UsuariosListPage),
      },
      {
        path: 'usuarios/nuevo',
        title: 'Nuevo usuario · Inventario PYME',
        canMatch: [roleGuard('Admin')],
        loadComponent: () => import('./pages/usuarios/usuario-form').then((m) => m.UsuarioFormPage),
      },
      {
        path: 'usuarios/:id',
        title: 'Editar usuario · Inventario PYME',
        canMatch: [roleGuard('Admin')],
        loadComponent: () => import('./pages/usuarios/usuario-form').then((m) => m.UsuarioFormPage),
      },
      {
        path: 'cuenta',
        title: 'Mi cuenta · Inventario PYME',
        loadComponent: () => import('./pages/cuenta/cuenta').then((m) => m.CuentaPage),
      },
      {
        path: 'envios',
        title: 'Envíos · Inventario PYME',
        loadComponent: () => import('./pages/envios/envios-list').then((m) => m.EnviosListPage),
      },
      {
        path: 'envios/nuevo',
        title: 'Nuevo envío · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Vendedor')],
        loadComponent: () => import('./pages/envios/envio-form').then((m) => m.EnvioFormPage),
      },
      {
        path: 'envios/:id/editar',
        title: 'Editar envío · Inventario PYME',
        canMatch: [roleGuard('Admin', 'Vendedor')],
        loadComponent: () => import('./pages/envios/envio-form').then((m) => m.EnvioFormPage),
      },
      {
        path: 'envios/:id',
        title: 'Envío · Inventario PYME',
        loadComponent: () => import('./pages/envios/envio-detalle').then((m) => m.EnvioDetallePage),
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
