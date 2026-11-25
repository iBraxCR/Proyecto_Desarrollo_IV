import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { Categoria, CategoriaInput, ListQuery, Page } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Categoria>> {
    return this.api.list<Categoria>('categorias', query);
  }

  get(id: number): Promise<Categoria> {
    return this.api.get<Categoria>(`categorias/${id}`);
  }

  create(input: CategoriaInput): Promise<Categoria> {
    return this.api.post<Categoria>('categorias', input);
  }

  update(id: number, input: CategoriaInput): Promise<Categoria> {
    return this.api.put<Categoria>(`categorias/${id}`, input);
  }

  remove(id: number): Promise<void> {
    return this.api.delete(`categorias/${id}`);
  }
}
