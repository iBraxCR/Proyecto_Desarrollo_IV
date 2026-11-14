import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { Categoria, ListQuery, Page, Producto, ProductoInput, Proveedor } from '../../core/models';

export type StockState = 'ok' | 'low' | 'out' | 'off';

export function stockState(p: Pick<Producto, 'stock' | 'stock_minimo' | 'activo'>): StockState {
  if (!p.activo) return 'off';
  if (p.stock === 0) return 'out';
  return p.stock <= p.stock_minimo ? 'low' : 'ok';
}

export const STOCK_LABEL: Record<StockState, string> = {
  ok: 'En stock',
  low: 'Reponer',
  out: 'Agotado',
  off: 'Inactivo',
};

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Producto>> {
    return this.api.list<Producto>('productos', query);
  }

  get(id: number): Promise<Producto> {
    return this.api.get<Producto>(`productos/${id}`);
  }

  create(input: Partial<ProductoInput>): Promise<Producto> {
    return this.api.post<Producto>('productos', input);
  }

  update(id: number, input: Partial<ProductoInput>): Promise<Producto> {
    return this.api.put<Producto>(`productos/${id}`, input);
  }

  remove(id: number): Promise<void> {
    return this.api.delete(`productos/${id}`);
  }

  async categorias(): Promise<Categoria[]> {
    return (await this.api.list<Categoria>('categorias', { limit: 100, sort: 'nombre' })).items;
  }

  async proveedores(): Promise<Proveedor[]> {
    return (await this.api.list<Proveedor>('proveedores', { limit: 100, sort: 'nombre', activo: 'true' })).items;
  }
}
