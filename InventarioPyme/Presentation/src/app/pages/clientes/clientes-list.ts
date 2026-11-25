import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { Cliente } from '../../core/models';
import { rangoDePagina } from '../../shared/paginas';
import { PROVINCIAS } from '../envios/estados';
import { ClientesService } from './clientes.service';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;
const CONFLICTO = 409;

@Component({
  selector: 'app-clientes-list',
  imports: [RouterLink],
  templateUrl: './clientes-list.html',
  styleUrl: './clientes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientesListPage {
  private readonly service = inject(ClientesService);
  private readonly router = inject(Router);

  // filtros que vienen de la URL
  readonly page = input<string>();
  readonly q = input<string>();
  readonly provincia = input<string>();

  protected readonly provincias = PROVINCIAS;
  protected readonly confirmId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly clientes = resource({
    params: () => ({
      page: Number(this.page() ?? 1) || 1,
      limit: PAGE_SIZE,
      search: this.q() ?? '',
      provincia: this.provincia() ?? '',
      sort: 'nombre_completo',
    }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly meta = computed(() => this.clientes.value()?.meta);
  protected readonly rows = computed(() => this.clientes.value()?.items ?? []);
  protected readonly loadError = computed(() => {
    const error = this.clientes.error();
    return error ? toApiError(error).message : null;
  });
  protected readonly range = computed(() => rangoDePagina(this.meta()));

  protected onSearch(value: string): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.setQuery({ q: value.trim() || null, page: null }), SEARCH_DEBOUNCE_MS);
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected async remove(cliente: Cliente): Promise<void> {
    this.actionError.set(null);
    try {
      await this.service.remove(cliente.id);
      this.clientes.reload();
    } catch (error) {
      const apiError = toApiError(error);
      // si ya tiene ventas la base no deja borrarlo
      this.actionError.set(
        apiError.status === CONFLICTO
          ? `${cliente.nombre_completo} tiene ventas registradas, por eso no se puede borrar.`
          : `${cliente.nombre_completo}: ${apiError.message}`,
      );
    } finally {
      this.confirmId.set(null);
    }
  }
}
