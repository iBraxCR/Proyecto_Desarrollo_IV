import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { ApiErrorBody, ApiOk, ListQuery, Page } from './models';

// sale del <base href>: '/api' en la compu y '/desarrollo/api' en el servidor, sin tocar el codigo
export const API_BASE = new URL('api', document.baseURI).pathname;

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

  async list<T>(resource: string, query: ListQuery = {}): Promise<Page<T>> {
    const res = await this.run(this.http.get<ApiOk<T[]>>(`${API_BASE}/${resource}`, { params: toParams(query) }));
    return { items: res.data, meta: res.meta ?? { page: 1, limit: res.data.length, total: res.data.length, pages: 1 } };
  }

  async get<T>(path: string): Promise<T> {
    return (await this.run(this.http.get<ApiOk<T>>(`${API_BASE}/${path}`))).data;
  }

  async post<T>(path: string, body: unknown): Promise<T> {
    return (await this.run(this.http.post<ApiOk<T>>(`${API_BASE}/${path}`, body))).data;
  }

  async put<T>(path: string, body: unknown): Promise<T> {
    return (await this.run(this.http.put<ApiOk<T>>(`${API_BASE}/${path}`, body))).data;
  }

  // archivos protegidos (fotos): se piden con el token y se devuelven como Blob
  async blob(path: string): Promise<Blob> {
    return this.run(this.http.get(`${API_BASE}/${path}`, { responseType: 'blob' }));
  }

  async delete(path: string): Promise<void> {
    await this.run(this.http.delete(`${API_BASE}/${path}`));
  }

  private async run<T>(request: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      throw toApiError(error);
    }
  }
}

function toParams(query: ListQuery): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '' && value !== false) {
      params = params.set(key, String(value));
    }
  }
  return params;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (error instanceof HttpErrorResponse) {
    const body = error.error as Partial<ApiErrorBody> | null;
    if (body?.error?.message) {
      return new ApiError(body.error.message, error.status, body.error.details ?? {});
    }
    if (error.status === 0) {
      return new ApiError('No hay conexión con el servidor. Revise que la API esté levantada.', 0);
    }
    return new ApiError(`Error inesperado del servidor (${error.status}).`, error.status);
  }
  return new ApiError('Ocurrió un error inesperado.', -1);
}
