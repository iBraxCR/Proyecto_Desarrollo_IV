import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, toApiError } from '../../core/api.service';
import { Categoria, Producto } from '../../core/models';
import { ReportesService } from '../reportes/reportes.service';

interface Resumen {
  productos: number;
  porReponer: Producto[];
  porReponerTotal: number;
  clientes: number;
  categorias: Categoria[];
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, CurrencyPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly api = inject(ApiService);
  private readonly reportes = inject(ReportesService);
  protected readonly today = new Date();

  protected readonly resumen = resource({
    loader: async (): Promise<Resumen> => {
      const [productos, bajo, clientes, categorias] = await Promise.all([
        this.api.list<Producto>('productos', { limit: 1, activo: 'true' }),
        this.api.list<Producto>('productos', {
          limit: 6,
          stock_bajo: true,
          activo: 'true',
          sort: 'stock',
        }),
        this.api.list<unknown>('clientes', { limit: 1 }),
        this.api.list<Categoria>('categorias', { limit: 100, sort: 'nombre' }),
      ]);
      return {
        productos: productos.meta.total,
        porReponer: bajo.items,
        porReponerTotal: bajo.meta.total,
        clientes: clientes.meta.total,
        categorias: categorias.items,
      };
    },
  });

  // va aparte para que si falla no tumbe el resto del inicio
  protected readonly ventas = resource({
    loader: () => this.reportes.resumen(),
  });

  protected readonly error = computed(() => {
    const err = this.resumen.error();
    return err ? toApiError(err).message : null;
  });

  protected readonly maxPorCategoria = computed(() =>
    Math.max(1, ...(this.resumen.value()?.categorias ?? []).map((c) => c.productos_count ?? 0)),
  );

  protected fill(p: Producto): number {
    const target = Math.max(1, p.stock_minimo * 2);
    return Math.min(100, Math.round((p.stock / target) * 100));
  }
}
