import { describe, expect, it } from 'vitest';
import { agregar, cambiarCantidad, Linea, quitar, totales } from './carrito';

const cafe = { id: 1, sku: 'CAF-001', nombre: 'Café', precio_venta: 5200, stock: 3 };
const jabon = { id: 2, sku: 'LIM-002', nombre: 'Jabón', precio_venta: 1650, stock: 10 };

describe('carrito', () => {
  it('agrega un producto nuevo con cantidad 1', () => {
    expect(agregar([], cafe)).toEqual([{ producto: cafe, cantidad: 1 }]);
  });

  it('si ya estaba suma la cantidad', () => {
    const carrito = agregar(agregar([], cafe), cafe);
    expect(carrito).toHaveLength(1);
    expect(carrito[0].cantidad).toBe(2);
  });

  it('no deja pasar del stock', () => {
    const carrito = agregar([], cafe, 10);
    expect(carrito[0].cantidad).toBe(3);
    expect(cambiarCantidad(carrito, 1, 50)[0].cantidad).toBe(3);
  });

  it('no agrega productos agotados', () => {
    expect(agregar([], { ...cafe, stock: 0 })).toEqual([]);
  });

  it('cantidad 0 quita la linea', () => {
    const carrito = agregar(agregar([], cafe), jabon);
    expect(cambiarCantidad(carrito, 1, 0).map((l) => l.producto.id)).toEqual([2]);
    expect(quitar(carrito, 2).map((l) => l.producto.id)).toEqual([1]);
  });

  it('no cambia el carrito original', () => {
    const carrito: Linea[] = [{ producto: cafe, cantidad: 1 }];
    agregar(carrito, cafe);
    expect(carrito[0].cantidad).toBe(1);
  });

  it('calcula subtotal, IVA de 13% y total', () => {
    const carrito = [
      { producto: cafe, cantidad: 2 },
      { producto: jabon, cantidad: 3 },
    ];
    expect(totales(carrito)).toEqual({ subtotal: 15350, iva: 1995.5, total: 17345.5, unidades: 5 });
  });
});
