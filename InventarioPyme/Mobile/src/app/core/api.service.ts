import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { ApiErrorBody, ApiOk, ListQuery, Page } from './models';
import { ServidorService } from './servidor.service';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details: Record<string, string> = {},
  ) {
    super(message);
  }
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly servidor = inject(ServidorService);

  async list<T>(recurso: string, query: ListQuery = {}): Promise<Page<T>> {
    const res = await this.run(() => this.http.get<ApiOk<T[]>>(this.url(recurso), { params: toParams(query) }));
    return { items: res.data, meta: res.meta ?? { page: 1, limit: res.data.length, total: res.data.length, pages: 1 } };
  }

  async get<T>(ruta: string): Promise<T> {
    return (await this.run(() => this.http.get<ApiOk<T>>(this.url(ruta)))).data;
  }

  async post<T>(ruta: string, body: unknown): Promise<T> {
    return (await this.run(() => this.http.post<ApiOk<T>>(this.url(ruta), body))).data;
  }

  url(ruta: string): string {
    return `${this.servidor.api()}/${ruta}`;
  }

  // si no hay conexion puede ser que el celular cambio de red: se busca el servidor otra vez y se reintenta una vez
  private async run<T>(request: () => Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request());
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status !== 0 || !(await this.servidor.detectar())) throw apiError;
      try {
        return await firstValueFrom(request());
      } catch (otro) {
        throw toApiError(otro);
      }
    }
  }
}

function toParams(query: ListQuery): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '' && value !== false) params = params.set(key, String(value));
  }
  return params;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof HttpErrorResponse) {
    const body = error.error as Partial<ApiErrorBody> | null;
    if (body?.error?.message) return new ApiError(body.error.message, error.status, body.error.details ?? {});
    if (error.status === 0) return new ApiError('No se encontró el servidor. Revise que el celular tenga internet o esté en el mismo Wi-Fi que la compu.', 0);
    return new ApiError(`Error del servidor (${error.status}).`, error.status);
  }
  return new ApiError('Ocurrió un error inesperado.', -1);
}
