import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { Categoria } from '../../core/models';
import { rangoDePagina } from '../../shared/paginas';
import { CategoriasService } from './categorias.service';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;
const CONFLICTO = 409;

@Component({
  selector: 'app-categorias-list',
  imports: [RouterLink],
  templateUrl: './categorias-list.html',
  styleUrl: '../clientes/clientes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriasListPage {
  private readonly service = inject(CategoriasService);
  private readonly router = inject(Router);

  readonly page = input<string>();
  readonly q = input<string>();

  protected readonly confirmId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly categorias = resource({
    params: () => ({ page: Number(this.page() ?? 1) || 1, limit: PAGE_SIZE, search: this.q() ?? '', sort: 'nombre' }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly meta = computed(() => this.categorias.value()?.meta);
  protected readonly rows = computed(() => this.categorias.value()?.items ?? []);
  protected readonly range = computed(() => rangoDePagina(this.meta()));
  protected readonly loadError = computed(() => {
    const error = this.categorias.error();
    return error ? toApiError(error).message : null;
  });

  protected onSearch(value: string): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.setQuery({ q: value.trim() || null, page: null }), SEARCH_DEBOUNCE_MS);
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected async remove(categoria: Categoria): Promise<void> {
    this.actionError.set(null);
    try {
      await this.service.remove(categoria.id);
      this.categorias.reload();
    } catch (error) {
      const apiError = toApiError(error);
      this.actionError.set(
        apiError.status === CONFLICTO
          ? `${categoria.nombre} todavía tiene productos. Cámbielos de categoría antes de borrarla.`
          : `${categoria.nombre}: ${apiError.message}`,
      );
    } finally {
      this.confirmId.set(null);
    }
  }
}
