import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ListQuery, Page, Ref, Usuario, UsuarioInput } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Usuario>> {
    return this.api.list<Usuario>('usuarios', query);
  }

  get(id: number): Promise<Usuario> {
    return this.api.get<Usuario>(`usuarios/${id}`);
  }

  create(input: UsuarioInput): Promise<Usuario> {
    return this.api.post<Usuario>('usuarios', input);
  }

  update(id: number, input: UsuarioInput): Promise<Usuario> {
    return this.api.put<Usuario>(`usuarios/${id}`, input);
  }

  remove(id: number): Promise<void> {
    return this.api.delete(`usuarios/${id}`);
  }

  roles(): Promise<Ref[]> {
    return this.api.get<Ref[]>('roles');
  }

  cambiarPassword(actual: string, nueva: string): Promise<void> {
    return this.api.post<void>('auth/password', { actual, nueva });
  }
}
