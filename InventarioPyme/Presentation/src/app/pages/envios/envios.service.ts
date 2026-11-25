import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { CambioEstado, Envio, EnvioInput, ListQuery, Page } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class EnviosService {
  private readonly api = inject(ApiService);

  list(query: ListQuery): Promise<Page<Envio>> {
    return this.api.list<Envio>('envios', query);
  }

  get(id: number): Promise<Envio> {
    return this.api.get<Envio>(`envios/${id}`);
  }

  crear(envio: EnvioInput): Promise<Envio> {
    return this.api.post<Envio>('envios', envio);
  }

  actualizar(id: number, envio: EnvioInput): Promise<Envio> {
    return this.api.put<Envio>(`envios/${id}`, envio);
  }

  borrar(id: number): Promise<void> {
    return this.api.delete(`envios/${id}`);
  }

  cambiarEstado(id: number, cambio: CambioEstado): Promise<Envio> {
    return this.api.post<Envio>(`envios/${id}/estado`, cambio);
  }

  subirFoto(id: number, archivo: File): Promise<Envio> {
    const datos = new FormData();
    datos.append('foto', archivo);
    return this.api.post<Envio>(`envios/${id}/foto`, datos);
  }

  foto(id: number): Promise<Blob> {
    return this.api.blob(`envios/${id}/foto`);
  }

  // cuantos envios hay en cada estado, para las pestañas
  async conteos(estados: string[]): Promise<Record<string, number>> {
    const totales = await Promise.all(
      estados.map((estado) => this.api.list<Envio>('envios', { estado, limit: 1 }).then((p) => p.meta.total)),
    );
    return Object.fromEntries(estados.map((e, i) => [e, totales[i]]));
  }
}
