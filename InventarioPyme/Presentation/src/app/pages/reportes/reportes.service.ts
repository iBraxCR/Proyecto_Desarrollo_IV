import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ReporteEnvios, ReporteInventario, ReporteMasVendidos, ReporteVentas, ResumenVentas } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private readonly api = inject(ApiService);

  resumen(): Promise<ResumenVentas> {
    return this.api.get<ResumenVentas>('reportes/resumen');
  }

  ventas(desde: string, hasta: string, agrupar: string): Promise<ReporteVentas> {
    return this.api.get<ReporteVentas>(`reportes/ventas?${new URLSearchParams({ desde, hasta, agrupar })}`);
  }

  envios(desde: string, hasta: string): Promise<ReporteEnvios> {
    return this.api.get<ReporteEnvios>(`reportes/envios?${new URLSearchParams({ desde, hasta })}`);
  }

  inventario(): Promise<ReporteInventario> {
    return this.api.get<ReporteInventario>('reportes/inventario');
  }

  masVendidos(desde: string, hasta: string, limite = 10): Promise<ReporteMasVendidos> {
    return this.api.get<ReporteMasVendidos>(
      `reportes/mas-vendidos?${new URLSearchParams({ desde, hasta, limite: String(limite) })}`,
    );
  }
}
