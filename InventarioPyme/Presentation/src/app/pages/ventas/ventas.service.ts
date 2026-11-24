import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { Cliente, ListQuery, NuevaVenta, Page, Producto, Venta } from '../../core/models';

export const METODOS_PAGO = ['Efectivo', 'Tarjeta', 'SINPE', 'Transferencia'] as const;
export const IVA = 0.13;

@Injectable({ providedIn: 'root' })
export class VentasService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Venta>> {
    return this.api.list<Venta>('ventas', query);
  }

  get(id: number): Promise<Venta> {
    return this.api.get<Venta>(`ventas/${id}`);
  }

  crear(venta: NuevaVenta): Promise<Venta> {
    return this.api.post<Venta>('ventas', venta);
  }

  anular(id: number): Promise<Venta> {
    return this.api.post<Venta>(`ventas/${id}/anular`, {});
  }

  async buscarProductos(texto: string): Promise<Producto[]> {
    const page = await this.api.list<Producto>('productos', { search: texto, activo: 'true', limit: 8, sort: 'nombre' });
    return page.items;
  }

  async clientes(texto: string): Promise<Cliente[]> {
    const page = await this.api.list<Cliente>('clientes', { search: texto, limit: 8, sort: 'nombre_completo' });
    return page.items;
  }
}
