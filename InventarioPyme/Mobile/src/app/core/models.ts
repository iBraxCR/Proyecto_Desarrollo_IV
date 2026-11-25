// lo mismo que usa la web, solo lo que ocupa la app
export type Rol = 'Admin' | 'Vendedor' | 'Bodega';

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface Page<T> {
  items: T[];
  meta: PageMeta;
}

export interface ApiOk<T> {
  success: true;
  data: T;
  meta?: PageMeta;
}

export interface ApiErrorBody {
  success: false;
  error: { message: string; details?: Record<string, string> };
}

export type ListQuery = Record<string, string | number | boolean | undefined>;

export interface Usuario {
  id: number;
  nombre_completo: string;
  email: string;
  rol?: { id: number; nombre: Rol };
}

export interface LoginResult {
  token: string;
  expires_in: number;
  usuario: Usuario;
}

export interface Producto {
  id: number;
  sku: string;
  codigo_barras: string | null;
  nombre: string;
  descripcion: string | null;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  activo: boolean;
  categoria?: { id: number; nombre: string };
}

export type TipoMovimiento = 'Entrada' | 'Salida' | 'Ajuste';

export interface Movimiento {
  id: number;
  tipo: TipoMovimiento;
  cantidad: number;
  stock_resultante: number;
  motivo: string | null;
  fecha: string;
}

export type EstadoEnvio = 'Pendiente' | 'En tránsito' | 'Entregado' | 'Devuelto';
export type Transportista = 'Correos de Costa Rica' | 'Moovin' | 'Mensajero propio' | 'Retiro en tienda';

export interface Envio {
  id: number;
  venta_id: number;
  transportista: Transportista;
  numero_guia: string | null;
  provincia: string;
  direccion_entrega: string;
  costo: number;
  estado: EstadoEnvio;
  fecha_envio: string | null;
  fecha_entrega: string | null;
  latitud: number | null;
  longitud: number | null;
  foto_url: string | null;
  venta?: {
    id: number;
    fecha: string;
    total: number;
    cliente?: { id: number; cedula: string; nombre_completo: string; telefono: string | null };
  };
}
