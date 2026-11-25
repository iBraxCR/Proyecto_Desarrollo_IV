import { describe, expect, it } from 'vitest';
import { claseEstado, linkMapa, llenadoStock, nivelStock, pideGuia, siguientes, telefono } from './reglas';

describe('reglas de la app', () => {
  it('un envío entregado ya no tiene siguiente paso', () => {
    expect(siguientes('Entregado')).toEqual([]);
    expect(siguientes('En tránsito')).toContain('Devuelto');
  });

  it('Moovin pide guía para salir', () => {
    expect(pideGuia('Moovin', 'En tránsito', null)).toBe(true);
    expect(pideGuia('Mensajero propio', 'En tránsito', null)).toBe(false);
  });

  it('clase del estado sin espacios ni tildes', () => {
    expect(claseEstado('En tránsito')).toBe('tag-en-transito');
  });

  it('nivel de stock', () => {
    expect(nivelStock({ stock: 0, stock_minimo: 5 })).toBe('agotado');
    expect(nivelStock({ stock: 5, stock_minimo: 5 })).toBe('bajo');
    expect(nivelStock({ stock: 6, stock_minimo: 5 })).toBe('ok');
  });

  it('la barra de stock no se pasa de 0 a 1', () => {
    expect(llenadoStock({ stock: 100, stock_minimo: 5 })).toBe(1);
    expect(llenadoStock({ stock: 5, stock_minimo: 5 })).toBeCloseTo(1 / 3);
    expect(llenadoStock({ stock: -2, stock_minimo: 0 })).toBe(0);
  });

  it('el teléfono de 8 dígitos se marca con +506', () => {
    expect(telefono('8544-5566')).toBe('tel:+50685445566');
    expect(telefono('123')).toBeNull();
  });

  it('el link del mapa lleva la dirección codificada', () => {
    expect(linkMapa('Escazú centro', 'San José')).toContain('Escaz%C3%BA%20centro%2C%20San%20Jos%C3%A9');
  });
});
