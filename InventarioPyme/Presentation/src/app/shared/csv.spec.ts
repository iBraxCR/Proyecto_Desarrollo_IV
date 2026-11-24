import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';

describe('toCsv', () => {
  it('arma encabezados y filas separadas por coma', () => {
    expect(toCsv(['a', 'b'], [[1, 'x'], [2, 'y']])).toBe('a,b\r\n1,x\r\n2,y');
  });

  it('pone comillas cuando el texto trae coma o comillas', () => {
    expect(toCsv(['n'], [['Café, 500 g'], ['dice "hola"']])).toBe('n\r\n"Café, 500 g"\r\n"dice ""hola"""');
  });

  it('deja vacío lo que es null', () => {
    expect(toCsv(['a', 'b'], [[null, undefined]])).toBe('a,b\r\n,');
  });

  it('evita que Excel ejecute formulas', () => {
    expect(toCsv(['n'], [['=SUM(A1)'], ['-5 cosas']])).toBe("n\r\n'=SUM(A1)\r\n'-5 cosas");
  });

  it('no toca los numeros negativos', () => {
    expect(toCsv(['n'], [[-5]])).toBe('n\r\n-5');
  });
});
