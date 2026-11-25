import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService, toApiError } from './api.service';
import { Envio, EstadoEnvio, ListQuery, Movimiento, Page, Producto, TipoMovimiento } from './models';

@Injectable({ providedIn: 'root' })
export class DatosService {
  private readonly api = inject(ApiService);
  private readonly http = inject(HttpClient);

  productos(query: ListQuery): Promise<Page<Producto>> {
    return this.api.list<Producto>('productos', { activo: 'true', sort: 'nombre', ...query });
  }

  producto(id: number): Promise<Producto> {
    return this.api.get<Producto>(`productos/${id}`);
  }

  // la busqueda tambien revisa sku y nombre, por eso se filtra el codigo exacto
  async porCodigo(codigo: string): Promise<Producto | null> {
    const { items } = await this.api.list<Producto>('productos', { search: codigo, limit: 10 });
    return items.find((p) => p.codigo_barras === codigo || p.sku.toUpperCase() === codigo.toUpperCase()) ?? null;
  }

  async ultimosMovimientos(productoId: number): Promise<Movimiento[]> {
    const { items } = await this.api.list<Movimiento>('movimientos', { producto_id: productoId, limit: 5 });
    return items;
  }

  registrarMovimiento(productoId: number, tipo: TipoMovimiento, cantidad: number, motivo: string): Promise<Movimiento> {
    return this.api.post<Movimiento>('movimientos', { producto_id: productoId, tipo, cantidad, motivo: motivo || null });
  }

  envios(query: ListQuery): Promise<Page<Envio>> {
    return this.api.list<Envio>('envios', { sort: 'id', order: 'asc', ...query });
  }

  envio(id: number): Promise<Envio> {
    return this.api.get<Envio>(`envios/${id}`);
  }

  cambiarEstado(id: number, cambio: { estado: EstadoEnvio; numero_guia?: string; latitud?: number; longitud?: number }): Promise<Envio> {
    return this.api.post<Envio>(`envios/${id}/estado`, cambio);
  }

  subirFoto(id: number, foto: Blob): Promise<Envio> {
    const datos = new FormData();
    datos.append('foto', foto, `entrega.${foto.type.split('/')[1] ?? 'jpg'}`);
    return this.api.post<Envio>(`envios/${id}/foto`, datos);
  }

  async foto(id: number): Promise<Blob> {
    try {
      return await firstValueFrom(this.http.get(this.api.url(`envios/${id}/foto`), { responseType: 'blob' }));
    } catch (error) {
      throw toApiError(error);
    }
  }
}
