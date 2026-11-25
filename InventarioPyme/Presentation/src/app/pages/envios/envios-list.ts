import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { claseEstado, ESTADOS, PROVINCIAS } from './estados';
import { EnviosService } from './envios.service';

const PAGE_SIZE = 15;
const DEBOUNCE_MS = 300;

@Component({
  selector: 'app-envios-list',
  imports: [RouterLink, DatePipe],
  templateUrl: './envios-list.html',
  styleUrl: './envios-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnviosListPage {
  private readonly service = inject(EnviosService);
  private readonly router = inject(Router);

  readonly page = input<string>();
  readonly q = input<string>();
  readonly estado = input<string>();
  readonly provincia = input<string>();

  protected readonly estados = ESTADOS;
  protected readonly provincias = PROVINCIAS;
  protected readonly claseEstado = claseEstado;
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly envios = resource({
    params: () => ({
      page: Number(this.page() ?? 1) || 1,
      limit: PAGE_SIZE,
      search: this.q() ?? '',
      estado: this.estado() ?? '',
      provincia: this.provincia() ?? '',
      sort: 'id',
      order: 'desc' as const,
    }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly conteos = resource({ loader: () => this.service.conteos(ESTADOS) });

  protected readonly rows = computed(() => this.envios.value()?.items ?? []);
  protected readonly meta = computed(() => this.envios.value()?.meta);
  protected readonly total = computed(() => Object.values(this.conteos.value() ?? {}).reduce((a, b) => a + b, 0));
  protected readonly loadError = computed(() => {
    const error = this.envios.error();
    return error ? toApiError(error).message : null;
  });

  protected onSearch(value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.setQuery({ q: value.trim() || null, page: null }), DEBOUNCE_MS);
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
