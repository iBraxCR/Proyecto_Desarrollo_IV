import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ListQuery, Movimiento, Page, TipoMovimiento } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class MovimientosService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Movimiento>> {
    return this.api.list<Movimiento>('movimientos', query);
  }

  registrar(mov: { producto_id: number; tipo: TipoMovimiento; cantidad: number; motivo: string | null }): Promise<Movimiento> {
    return this.api.post<Movimiento>('movimientos', mov);
  }
}
