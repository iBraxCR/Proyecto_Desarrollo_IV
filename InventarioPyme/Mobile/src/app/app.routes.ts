import { Routes } from '@angular/router';
import { conSesion, sinSesion } from './core/auth';

export const routes: Routes = [
  {
    path: 'login',
    canMatch: [sinSesion],
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
  {
    path: '',
    canMatch: [conSesion],
    loadComponent: () => import('./pages/tabs/tabs').then((m) => m.TabsPage),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'productos' },
      { path: 'productos', loadComponent: () => import('./pages/productos/productos').then((m) => m.ProductosPage) },
      { path: 'productos/:id', loadComponent: () => import('./pages/productos/producto').then((m) => m.ProductoPage) },
      { path: 'escanear', loadComponent: () => import('./pages/escanear/escanear').then((m) => m.EscanearPage) },
      { path: 'envios', loadComponent: () => import('./pages/envios/envios').then((m) => m.EnviosPage) },
      { path: 'envios/:id', loadComponent: () => import('./pages/envios/envio').then((m) => m.EnvioPage) },
      { path: 'cuenta', loadComponent: () => import('./pages/cuenta/cuenta').then((m) => m.CuentaPage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
