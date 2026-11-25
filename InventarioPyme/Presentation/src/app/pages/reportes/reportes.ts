import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, resource, signal } from '@angular/core';
import { toApiError } from '../../core/api.service';
import { descargarCsv, toCsv } from '../../shared/csv';
import { Agrupar, completar, escala, fechaLocal, haceDias } from './periodos';
import { ReporteEnvios } from './reporte-envios';
import { ReporteInventario } from './reporte-inventario';
import { ReportesService } from './reportes.service';

const MAX_ETIQUETAS = 8;

interface Rango {
  desde: string;
  hasta: string;
}

@Component({
  selector: 'app-reportes',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, ReporteEnvios, ReporteInventario],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportesPage {
  private readonly service = inject(ReportesService);
  private readonly hoy = new Date();

  protected readonly atajos = [
    { label: '30 días', dias: 29 },
    { label: '90 días', dias: 89 },
    { label: '6 meses', dias: 182 },
  ];
  protected readonly agrupaciones: { valor: Agrupar; label: string }[] = [
    { valor: 'dia', label: 'Día' },
    { valor: 'semana', label: 'Semana' },
    { valor: 'mes', label: 'Mes' },
  ];

  protected readonly rango = signal<Rango>({ desde: haceDias(this.hoy, 29), hasta: fechaLocal(this.hoy) });
  protected readonly agrupar = signal<Agrupar>('dia');
  protected readonly verTablaVentas = signal(false);
  protected readonly verTablaTop = signal(false);
  protected readonly activo = signal<number | null>(null);
  protected readonly activoTop = signal<number | null>(null);

  protected readonly ventas = resource({
    params: () => ({ ...this.rango(), agrupar: this.agrupar() }),
    loader: ({ params }) => this.service.ventas(params.desde, params.hasta, params.agrupar),
  });

  protected readonly top = resource({
    params: () => this.rango(),
    loader: ({ params }) => this.service.masVendidos(params.desde, params.hasta, 10),
  });

  protected readonly errorVentas = computed(() => this.mensaje(this.ventas.error()));
  protected readonly errorTop = computed(() => this.mensaje(this.top.error()));

  protected readonly puntos = computed(() => {
    const r = this.ventas.value();
    return r ? completar(r.filas, r.desde, r.hasta, r.agrupar) : [];
  });

  protected readonly ejeVentas = computed(() => escala(Math.max(0, ...this.puntos().map((p) => p.total))));
  protected readonly cadaCuanto = computed(() => Math.max(1, Math.ceil(this.puntos().length / MAX_ETIQUETAS)));
  protected readonly promedio = computed(() => {
    const r = this.ventas.value();
    return r && r.ventas > 0 ? r.total / r.ventas : 0;
  });

  protected readonly maxTop = computed(() => Math.max(1, ...(this.top.value()?.filas ?? []).map((f) => f.unidades)));

  protected usarAtajo(dias: number): void {
    this.rango.set({ desde: haceDias(this.hoy, dias), hasta: fechaLocal(this.hoy) });
    if (dias > 120 && this.agrupar() === 'dia') this.agrupar.set('semana');
  }

  protected cambiarFecha(campo: keyof Rango, valor: string): void {
    if (!valor) return;
    this.rango.update((r) => ({ ...r, [campo]: valor }));
  }

  protected esAtajo(dias: number): boolean {
    const r = this.rango();
    return r.desde === haceDias(this.hoy, dias) && r.hasta === fechaLocal(this.hoy);
  }

  // convierte '2026-11' o '2026-11-23' en fecha local para el DatePipe
  protected aFecha(periodo: string): Date {
    const [y, m, d] = periodo.split('-').map(Number);
    return new Date(y, m - 1, d ?? 1);
  }

  // para el eje: 150000 -> '150 mil', 1200000 -> '1,2 M'
  protected compacto(valor: number): string {
    if (valor >= 1_000_000) return `${(valor / 1_000_000).toLocaleString('es-CR', { maximumFractionDigits: 1 })} M`;
    if (valor >= 1_000) return `${Math.round(valor / 1_000)} mil`;
    return String(valor);
  }

  protected formatoPeriodo(): string {
    return this.agrupar() === 'mes' ? 'MMM yy' : 'd MMM';
  }

  protected exportarVentas(): void {
    const r = this.ventas.value();
    if (!r) return;
    const csv = toCsv(
      ['Periodo', 'Cantidad de ventas', 'Total (CRC)'],
      this.puntos().map((p) => [p.periodo, p.ventas, p.total.toFixed(2)]),
    );
    descargarCsv(`ventas_${r.agrupar}_${r.desde}_${r.hasta}.csv`, csv);
  }

  protected exportarTop(): void {
    const r = this.top.value();
    if (!r) return;
    const csv = toCsv(
      ['Posición', 'SKU', 'Producto', 'Unidades', 'Total (CRC)'],
      r.filas.map((f, i) => [i + 1, f.sku, f.nombre, f.unidades, f.total.toFixed(2)]),
    );
    descargarCsv(`mas_vendidos_${r.desde}_${r.hasta}.csv`, csv);
  }

  private mensaje(error: unknown): string | null {
    return error ? toApiError(error).message : null;
  }
}
