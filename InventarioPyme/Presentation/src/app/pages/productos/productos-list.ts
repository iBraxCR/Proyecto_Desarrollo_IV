import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Producto } from '../../core/models';
import { ProductosService, STOCK_LABEL, stockState } from './productos.service';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-productos-list',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './productos-list.html',
  styleUrl: './productos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductosListPage {
  private readonly service = inject(ProductosService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  // filtros que vienen de la URL
  readonly page = input<string>();
  readonly q = input<string>();
  readonly categoria = input<string>();
  readonly bajo = input<string>();

  protected readonly canEdit = computed(() => this.auth.hasRole('Admin', 'Bodega'));
  protected readonly confirmId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly stockLabel = STOCK_LABEL;
  protected readonly stockState = stockState;
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly categorias = resource({ loader: () => this.service.categorias() });

  protected readonly productos = resource({
    params: () => ({
      page: Number(this.page() ?? 1) || 1,
      limit: PAGE_SIZE,
      search: this.q() ?? '',
      categoria_id: this.categoria() ?? '',
      stock_bajo: this.bajo() === '1',
      sort: 'nombre',
    }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly meta = computed(() => this.productos.value()?.meta);
  protected readonly rows = computed(() => this.productos.value()?.items ?? []);
  protected readonly loadError = computed(() => {
    const error = this.productos.error();
    return error ? toApiError(error).message : null;
  });
  protected readonly range = computed(() => {
    const meta = this.meta();
    if (!meta || meta.total === 0) return null;
    const from = (meta.page - 1) * meta.limit + 1;
    return { from, to: Math.min(meta.total, from + meta.limit - 1), total: meta.total };
  });

  protected onSearch(value: string): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.setQuery({ q: value.trim() || null, page: null }), SEARCH_DEBOUNCE_MS);
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected async remove(producto: Producto): Promise<void> {
    this.actionError.set(null);
    try {
      await this.service.remove(producto.id);
      this.confirmId.set(null);
      this.productos.reload();
    } catch (error) {
      this.actionError.set(`${producto.nombre}: ${toApiError(error).message}`);
      this.confirmId.set(null);
    }
  }
}
