import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { Cliente, ListQuery, Page } from '../../core/models';

export type ClienteInput = Omit<Cliente, 'id'>;

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Cliente>> {
    return this.api.list<Cliente>('clientes', query);
  }

  get(id: number): Promise<Cliente> {
    return this.api.get<Cliente>(`clientes/${id}`);
  }

  create(input: ClienteInput): Promise<Cliente> {
    return this.api.post<Cliente>('clientes', input);
  }

  update(id: number, input: ClienteInput): Promise<Cliente> {
    return this.api.put<Cliente>(`clientes/${id}`, input);
  }

  remove(id: number): Promise<void> {
    return this.api.delete(`clientes/${id}`);
  }
}
