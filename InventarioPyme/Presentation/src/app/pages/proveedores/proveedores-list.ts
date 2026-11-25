import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { Proveedor } from '../../core/models';
import { rangoDePagina } from '../../shared/paginas';
import { ProveedoresService } from './proveedores.service';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-proveedores-list',
  imports: [RouterLink],
  templateUrl: './proveedores-list.html',
  styleUrl: '../clientes/clientes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProveedoresListPage {
  private readonly service = inject(ProveedoresService);
  private readonly router = inject(Router);

  // filtros que vienen de la URL
  readonly page = input<string>();
  readonly q = input<string>();
  readonly estado = input<string>();

  protected readonly confirmId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly proveedores = resource({
    params: () => ({
      page: Number(this.page() ?? 1) || 1,
      limit: PAGE_SIZE,
      search: this.q() ?? '',
      activo: this.estado() === 'activos' ? 'true' : this.estado() === 'inactivos' ? 'false' : '',
      sort: 'nombre',
    }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly meta = computed(() => this.proveedores.value()?.meta);
  protected readonly rows = computed(() => this.proveedores.value()?.items ?? []);
  protected readonly range = computed(() => rangoDePagina(this.meta()));
  protected readonly loadError = computed(() => {
    const error = this.proveedores.error();
    return error ? toApiError(error).message : null;
  });

  protected onSearch(value: string): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.setQuery({ q: value.trim() || null, page: null }), SEARCH_DEBOUNCE_MS);
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected async remove(proveedor: Proveedor): Promise<void> {
    this.actionError.set(null);
    try {
      await this.service.remove(proveedor.id);
      this.proveedores.reload();
    } catch (error) {
      this.actionError.set(`${proveedor.nombre}: ${toApiError(error).message}`);
    } finally {
      this.confirmId.set(null);
    }
  }
}
