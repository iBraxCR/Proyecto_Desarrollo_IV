import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Usuario } from '../../core/models';
import { rangoDePagina } from '../../shared/paginas';
import { UsuariosService } from './usuarios.service';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;
const CONFLICTO = 409;

@Component({
  selector: 'app-usuarios-list',
  imports: [RouterLink, DatePipe],
  templateUrl: './usuarios-list.html',
  styleUrl: '../clientes/clientes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuariosListPage {
  private readonly service = inject(UsuariosService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly page = input<string>();
  readonly q = input<string>();
  readonly rol = input<string>();

  protected readonly miId = computed(() => this.auth.usuario()?.id ?? 0);
  protected readonly confirmId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly roles = resource({ loader: () => this.service.roles() });

  protected readonly usuarios = resource({
    params: () => ({
      page: Number(this.page() ?? 1) || 1,
      limit: PAGE_SIZE,
      search: this.q() ?? '',
      rol_id: this.rol() ?? '',
      sort: 'nombre_completo',
    }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly meta = computed(() => this.usuarios.value()?.meta);
  protected readonly rows = computed(() => this.usuarios.value()?.items ?? []);
  protected readonly range = computed(() => rangoDePagina(this.meta()));
  protected readonly loadError = computed(() => {
    const error = this.usuarios.error();
    return error ? toApiError(error).message : null;
  });

  protected onSearch(value: string): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.setQuery({ q: value.trim() || null, page: null }), SEARCH_DEBOUNCE_MS);
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected async remove(usuario: Usuario): Promise<void> {
    this.actionError.set(null);
    try {
      await this.service.remove(usuario.id);
      this.usuarios.reload();
    } catch (error) {
      const apiError = toApiError(error);
      // si ya hizo ventas o movimientos no se puede borrar, solo desactivar
      this.actionError.set(
        apiError.status === CONFLICTO
          ? `${usuario.nombre_completo} ya tiene ventas o movimientos registrados. Desactívelo desde Editar.`
          : `${usuario.nombre_completo}: ${apiError.message}`,
      );
    } finally {
      this.confirmId.set(null);
    }
  }
}
