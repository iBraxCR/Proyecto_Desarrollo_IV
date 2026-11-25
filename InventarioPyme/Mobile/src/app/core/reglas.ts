import { EstadoEnvio, Producto, Transportista } from './models';

// las mismas reglas que la API (EnvioService::TRANSICIONES)
const TRANSICIONES: Record<EstadoEnvio, EstadoEnvio[]> = {
  Pendiente: ['En tránsito', 'Entregado'],
  'En tránsito': ['Entregado', 'Devuelto'],
  Devuelto: ['En tránsito'],
  Entregado: [],
};

export function siguientes(estado: EstadoEnvio): EstadoEnvio[] {
  return TRANSICIONES[estado];
}

export function pideGuia(transportista: Transportista, nuevo: EstadoEnvio, guiaActual: string | null): boolean {
  const conGuia = transportista === 'Correos de Costa Rica' || transportista === 'Moovin';
  return conGuia && nuevo === 'En tránsito' && !guiaActual;
}

export function claseEstado(estado: EstadoEnvio): string {
  return 'tag-' + estado.toLowerCase().replace(' ', '-').replace('á', 'a');
}

export type NivelStock = 'agotado' | 'bajo' | 'ok';

export function nivelStock(p: Pick<Producto, 'stock' | 'stock_minimo'>): NivelStock {
  if (p.stock <= 0) return 'agotado';
  return p.stock <= p.stock_minimo ? 'bajo' : 'ok';
}

// cuanto se llena la barrita: el minimo queda a un tercio
export function llenadoStock(p: Pick<Producto, 'stock' | 'stock_minimo'>): number {
  const tope = Math.max(p.stock_minimo * 3, 1);
  return Math.max(0, Math.min(1, p.stock / tope));
}

// link a Google Maps con la direccion escrita, sirve en el celular y en la compu
export function linkMapa(direccion: string, provincia: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${direccion}, ${provincia}, Costa Rica`)}`;
}

export function telefono(numero: string | null | undefined): string | null {
  const limpio = (numero ?? '').replace(/\D/g, '');
  return limpio.length === 8 ? `tel:+506${limpio}` : null;
}
