import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ListQuery, Page, Proveedor, ProveedorInput } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class ProveedoresService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Proveedor>> {
    return this.api.list<Proveedor>('proveedores', query);
  }

  get(id: number): Promise<Proveedor> {
    return this.api.get<Proveedor>(`proveedores/${id}`);
  }

  create(input: ProveedorInput): Promise<Proveedor> {
    return this.api.post<Proveedor>('proveedores', input);
  }

  update(id: number, input: ProveedorInput): Promise<Proveedor> {
    return this.api.put<Proveedor>(`proveedores/${id}`, input);
  }

  remove(id: number): Promise<void> {
    return this.api.delete(`proveedores/${id}`);
  }
}
