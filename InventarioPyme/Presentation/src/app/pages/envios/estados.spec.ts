import { describe, expect, it } from 'vitest';
import { accion, claseEstado, estaCerrado, pideGuia, siguientes } from './estados';

describe('estados de envío', () => {
  it('un envío entregado ya no cambia', () => {
    expect(siguientes('Entregado')).toEqual([]);
    expect(estaCerrado('Entregado')).toBe(true);
  });

  it('de pendiente no se puede devolver', () => {
    expect(siguientes('Pendiente')).not.toContain('Devuelto');
  });

  it('un devuelto se puede reenviar', () => {
    expect(siguientes('Devuelto')).toEqual(['En tránsito']);
    expect(accion('En tránsito', 'Devuelto')).toBe('Reenviar');
  });

  it('Correos pide guía para salir, el mensajero propio no', () => {
    expect(pideGuia('Correos de Costa Rica', 'En tránsito', null)).toBe(true);
    expect(pideGuia('Correos de Costa Rica', 'En tránsito', 'CR123')).toBe(false);
    expect(pideGuia('Mensajero propio', 'En tránsito', null)).toBe(false);
    expect(pideGuia('Moovin', 'Entregado', null)).toBe(false);
  });

  it('la clase del estado no tiene espacios ni tildes', () => {
    expect(claseEstado('En tránsito')).toBe('tag-en-transito');
  });
});
