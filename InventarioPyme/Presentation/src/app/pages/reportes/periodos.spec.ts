import { describe, expect, it } from 'vitest';
import { completar, escala, periodos } from './periodos';

describe('periodos', () => {
  it('genera todos los dias del rango', () => {
    expect(periodos('2026-02-27', '2026-03-02', 'dia')).toEqual([
      '2026-02-27',
      '2026-02-28',
      '2026-03-01',
      '2026-03-02',
    ]);
  });

  it('las semanas empiezan en lunes', () => {
    // 2026-11-18 es miercoles
    expect(periodos('2026-11-18', '2026-11-30', 'semana')).toEqual([
      '2026-11-16',
      '2026-11-23',
      '2026-11-30',
    ]);
  });

  it('genera los meses aunque el rango empiece a medio mes', () => {
    expect(periodos('2026-10-15', '2026-12-01', 'mes')).toEqual(['2026-10', '2026-11', '2026-12']);
  });
});

describe('completar', () => {
  it('rellena con 0 los dias sin ventas', () => {
    const filas = [{ periodo: '2026-11-02', ventas: 2, total: 500 }];
    expect(completar(filas, '2026-11-01', '2026-11-03', 'dia')).toEqual([
      { periodo: '2026-11-01', ventas: 0, total: 0 },
      { periodo: '2026-11-02', ventas: 2, total: 500 },
      { periodo: '2026-11-03', ventas: 0, total: 0 },
    ]);
  });
});

describe('escala', () => {
  it('redondea el tope a un numero facil de leer', () => {
    expect(escala(590_594)).toEqual({ tope: 600_000, marcas: [0, 200_000, 400_000, 600_000] });
  });

  it('sin datos no divide entre cero', () => {
    expect(escala(0)).toEqual({ tope: 1, marcas: [0] });
  });

  it('el tope nunca queda por debajo del maximo', () => {
    for (const max of [7, 93, 1234, 48_999, 250_001]) {
      expect(escala(max).tope).toBeGreaterThanOrEqual(max);
    }
  });
});
