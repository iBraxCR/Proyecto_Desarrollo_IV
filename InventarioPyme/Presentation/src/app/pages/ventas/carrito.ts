import { Producto } from '../../core/models';
import { IVA } from './ventas.service';

export type ProductoCarrito = Pick<Producto, 'id' | 'sku' | 'nombre' | 'precio_venta' | 'stock'>;

export interface Linea {
  producto: ProductoCarrito;
  cantidad: number;
}

const redondear = (n: number) => Math.round(n * 100) / 100;

// si el producto ya esta en el carrito se suma la cantidad, sin pasarse del stock
export function agregar(carrito: Linea[], producto: ProductoCarrito, cantidad = 1): Linea[] {
  const existe = carrito.find((l) => l.producto.id === producto.id);
  if (!existe) {
    return producto.stock > 0 ? [...carrito, { producto, cantidad: Math.min(cantidad, producto.stock) }] : carrito;
  }
  return cambiarCantidad(carrito, producto.id, existe.cantidad + cantidad);
}

export function cambiarCantidad(carrito: Linea[], productoId: number, cantidad: number): Linea[] {
  if (!Number.isFinite(cantidad) || cantidad < 1) {
    return quitar(carrito, productoId);
  }
  return carrito.map((l) =>
    l.producto.id === productoId ? { ...l, cantidad: Math.min(Math.floor(cantidad), l.producto.stock) } : l,
  );
}

export function quitar(carrito: Linea[], productoId: number): Linea[] {
  return carrito.filter((l) => l.producto.id !== productoId);
}

export function totales(carrito: Linea[]): { subtotal: number; iva: number; total: number; unidades: number } {
  const subtotal = redondear(carrito.reduce((suma, l) => suma + redondear(l.producto.precio_venta * l.cantidad), 0));
  const iva = redondear(subtotal * IVA);
  return {
    subtotal,
    iva,
    total: redondear(subtotal + iva),
    unidades: carrito.reduce((suma, l) => suma + l.cantidad, 0),
  };
}
