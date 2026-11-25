import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { toApiError } from '../../core/api.service';
import { descargarCsv, toCsv } from '../../shared/csv';
import { ReportesService } from './reportes.service';

@Component({
  selector: 'app-reporte-envios',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './reporte-envios.html',
  styleUrl: './reportes.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReporteEnvios {
  private readonly service = inject(ReportesService);

  // usa el mismo rango de fechas que el resto de la pagina
  readonly desde = input.required<string>();
  readonly hasta = input.required<string>();

  protected readonly verTabla = signal(false);

  protected readonly datos = resource({
    params: () => ({ desde: this.desde(), hasta: this.hasta() }),
    loader: ({ params }) => this.service.envios(params.desde, params.hasta),
  });

  protected readonly error = computed(() => {
    const e = this.datos.error();
    return e ? toApiError(e).message : null;
  });
  protected readonly maxEstado = computed(() => Math.max(1, ...(this.datos.value()?.por_estado ?? []).map((f) => f.envios)));
  protected readonly maxProvincia = computed(() => Math.max(1, ...(this.datos.value()?.por_provincia ?? []).map((f) => f.envios)));

  protected exportar(): void {
    const r = this.datos.value();
    if (!r) return;
    const csv = toCsv(
      ['Agrupado por', 'Grupo', 'Envíos', 'Costo (CRC)'],
      [
        ...r.por_estado.map((f) => ['Estado', f.estado, f.envios, f.costo.toFixed(2)]),
        ...r.por_provincia.map((f) => ['Provincia', f.provincia, f.envios, f.costo.toFixed(2)]),
      ],
    );
    descargarCsv(`envios_${r.desde}_${r.hasta}.csv`, csv);
  }
}
