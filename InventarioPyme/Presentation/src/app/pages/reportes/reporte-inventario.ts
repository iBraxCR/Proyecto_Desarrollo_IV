import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { descargarCsv, toCsv } from '../../shared/csv';
import { fechaLocal } from './periodos';
import { ReportesService } from './reportes.service';

@Component({
  selector: 'app-reporte-inventario',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './reporte-inventario.html',
  styleUrl: './reportes.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReporteInventario {
  private readonly service = inject(ReportesService);

  // este no depende de fechas: es como esta el inventario hoy
  protected readonly datos = resource({ loader: () => this.service.inventario() });

  protected readonly error = computed(() => {
    const e = this.datos.error();
    return e ? toApiError(e).message : null;
  });
  protected readonly maxValor = computed(() => Math.max(1, ...(this.datos.value()?.categorias ?? []).map((c) => c.valor_costo)));

  protected exportarCategorias(): void {
    const r = this.datos.value();
    if (!r) return;
    const csv = toCsv(
      ['Categoría', 'Productos activos', 'Unidades', 'Valor al costo (CRC)', 'Valor de venta (CRC)'],
      r.categorias.map((c) => [c.categoria, c.productos, c.unidades, c.valor_costo.toFixed(2), c.valor_venta.toFixed(2)]),
    );
    descargarCsv(`inventario_por_categoria_${fechaLocal(new Date())}.csv`, csv);
  }

  protected exportarStockBajo(): void {
    const r = this.datos.value();
    if (!r) return;
    const csv = toCsv(
      ['SKU', 'Producto', 'Categoría', 'Stock', 'Mínimo', 'Faltan'],
      r.stock_bajo.map((p) => [p.sku, p.nombre, p.categoria, p.stock, p.stock_minimo, p.faltan]),
    );
    descargarCsv(`stock_bajo_${fechaLocal(new Date())}.csv`, csv);
  }
}
