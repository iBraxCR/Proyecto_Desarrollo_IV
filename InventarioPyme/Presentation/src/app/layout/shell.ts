import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Rol } from '../core/models';

interface NavItem {
  path: string;
  label: string;
  exact?: boolean;
  roles?: Rol[];
}

const NAV: NavItem[] = [
  { path: '/', label: 'Inicio', exact: true },
  { path: '/ventas', label: 'Ventas' },
  { path: '/envios', label: 'Envíos' },
  { path: '/clientes', label: 'Clientes', roles: ['Admin', 'Vendedor'] },
  { path: '/productos', label: 'Productos' },
  { path: '/movimientos', label: 'Movimientos' },
  { path: '/proveedores', label: 'Proveedores', roles: ['Admin', 'Bodega'] },
  { path: '/categorias', label: 'Categorías', roles: ['Admin', 'Bodega'] },
  { path: '/reportes', label: 'Reportes' },
  { path: '/usuarios', label: 'Usuarios', roles: ['Admin'] },
];

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly auth = inject(AuthService);

  protected readonly puedeVender = computed(() => this.auth.hasRole('Admin', 'Vendedor'));

  protected readonly nav = computed(() =>
    NAV.filter((item) => !item.roles || this.auth.hasRole(...item.roles)),
  );

  protected readonly initials = computed(() =>
    (this.auth.usuario()?.nombre_completo ?? '?')
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase(),
  );
}
