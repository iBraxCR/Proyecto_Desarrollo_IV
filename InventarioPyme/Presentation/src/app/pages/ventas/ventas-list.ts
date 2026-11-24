import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { VentasService } from './ventas.service';

const PAGE_SIZE = 15;
const DEBOUNCE_MS = 300;

@Component({
  selector: 'app-ventas-list',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './ventas-list.html',
  styleUrl: './ventas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentasListPage {
  private readonly service = inject(VentasService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  readonly page = input<string>();
  readonly q = input<string>();
  readonly estado = input<string>();
  readonly desde = input<string>();
  readonly hasta = input<string>();

  protected readonly puedeVender = computed(() => this.auth.hasRole('Admin', 'Vendedor'));
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly ventas = resource({
    params: () => ({
      page: Number(this.page() ?? 1) || 1,
      limit: PAGE_SIZE,
      search: this.q() ?? '',
      estado: this.estado() ?? '',
      desde: this.desde() ?? '',
      hasta: this.hasta() ?? '',
    }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly rows = computed(() => this.ventas.value()?.items ?? []);
  protected readonly meta = computed(() => this.ventas.value()?.meta);
  protected readonly loadError = computed(() => {
    const error = this.ventas.error();
    return error ? toApiError(error).message : null;
  });
  protected readonly hayFiltros = computed(() => !!(this.q() || this.estado() || this.desde() || this.hasta()));

  protected onSearch(value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.setQuery({ q: value.trim() || null, page: null }), DEBOUNCE_MS);
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected limpiar(): void {
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }
}
