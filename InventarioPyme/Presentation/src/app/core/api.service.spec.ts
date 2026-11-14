import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { stockState } from '../pages/productos/productos.service';
import { ApiError, toApiError } from './api.service';

describe('toApiError', () => {
  it('usa el mensaje y los detalles del sobre de error de la API', () => {
    const error = toApiError(
      new HttpErrorResponse({
        status: 422,
        error: { success: false, error: { message: 'Datos inválidos', details: { sku: 'Obligatorio' } } },
      }),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.message).toBe('Datos inválidos');
    expect(error.details).toEqual({ sku: 'Obligatorio' });
  });

  it('explica cuando no hay conexión con el servidor', () => {
    expect(toApiError(new HttpErrorResponse({ status: 0 })).message).toContain('No hay conexión');
  });

  it('no filtra detalles internos en errores desconocidos', () => {
    expect(toApiError(new Error('stack interno')).message).toBe('Ocurrió un error inesperado.');
  });
});

describe('stockState', () => {
  const base = { stock: 10, stock_minimo: 5, activo: true };

  it.each([
    [{ ...base }, 'ok'],
    [{ ...base, stock: 5 }, 'low'],
    [{ ...base, stock: 0 }, 'out'],
    [{ ...base, activo: false }, 'off'],
  ] as const)('clasifica %o como %s', (producto, esperado) => {
    expect(stockState(producto)).toBe(esperado);
  });
});
