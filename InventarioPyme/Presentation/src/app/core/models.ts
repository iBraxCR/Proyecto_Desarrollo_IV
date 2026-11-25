export type Rol = 'Admin' | 'Vendedor' | 'Bodega';

export interface ApiOk<T> {
  success: true;
  data: T;
  meta?: PageMeta;
}

export interface ApiErrorBody {
  success: false;
  error: { message: string; details?: Record<string, string> };
}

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

export interface Usuario {
  id: number;
  rol_id: number;
  nombre_completo: string;
  email: string;
  activo: boolean;
  ultimo_acceso: string | null;
  rol?: { id: number; nombre: Rol };
}

export interface LoginResult {
  token: string;
  expires_in: number;
  usuario: Usuario;
}

export interface Ref {
  id: number;
  nombre: string;
}

export interface Producto {
  id: number;
  categoria_id: number;
  proveedor_id: number | null;
  sku: string;
  codigo_barras: string | null;
  nombre: string;
  descripcion: string | null;
  precio_compra: number;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  imagen_url: string | null;
  activo: boolean;
  categoria?: Ref;
  proveedor?: Ref | null;
}

export type ProductoInput = Omit<Producto, 'id' | 'categoria' | 'proveedor'>;

export interface Categoria extends Ref {
  descripcion: string | null;
  productos_count?: number;
}

export interface Proveedor extends Ref {
  cedula_juridica: string;
  contacto?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
  activo: boolean;
}

export type ProveedorInput = Omit<Proveedor, 'id'>;
export type CategoriaInput = Omit<Categoria, 'id' | 'productos_count'>;

export interface UsuarioInput {
  nombre_completo: string;
  email: string;
  rol_id: number;
  activo: boolean;
  password?: string;
}

export interface ListQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  [filter: string]: string | number | boolean | undefined;
}

export interface Cliente {
  id: number;
  cedula: string;
  nombre_completo: string;
  email?: string | null;
  telefono?: string | null;
  provincia?: string | null;
  direccion?: string | null;
}

export type MetodoPago = 'Efectivo' | 'Tarjeta' | 'SINPE' | 'Transferencia';
export type EstadoVenta = 'Pendiente' | 'Pagada' | 'Anulada';

export interface DetalleVenta {
  id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  producto?: { id: number; sku: string; nombre: string };
}

export interface Venta {
  id: number;
  cliente_id: number;
  usuario_id: number;
  fecha: string;
  metodo_pago: MetodoPago;
  estado: EstadoVenta;
  subtotal: number;
  impuesto: number;
  total: number;
  notas: string | null;
  detalles_count?: number;
  cliente?: Cliente;
  usuario?: { id: number; nombre_completo: string };
  detalles?: DetalleVenta[];
  envio?: Pick<Envio, 'id' | 'transportista' | 'numero_guia' | 'estado' | 'foto_url'> | null;
}

export interface NuevaVenta {
  cliente_id: number;
  metodo_pago: MetodoPago;
  notas?: string | null;
  productos: { producto_id: number; cantidad: number }[];
}

export type TipoMovimiento = 'Entrada' | 'Salida' | 'Ajuste';

export interface Movimiento {
  id: number;
  producto_id: number;
  usuario_id: number;
  venta_id: number | null;
  tipo: TipoMovimiento;
  cantidad: number;
  stock_resultante: number;
  motivo: string | null;
  fecha: string;
  producto?: { id: number; sku: string; nombre: string };
  usuario?: { id: number; nombre_completo: string };
}

export interface TotalVentas {
  ventas: number;
  total: number;
}

export interface ResumenVentas {
  hoy: TotalVentas;
  mes: TotalVentas;
  mes_anterior: TotalVentas;
}

export interface ReporteVentas {
  desde: string;
  hasta: string;
  agrupar: 'dia' | 'semana' | 'mes';
  filas: { periodo: string; ventas: number; total: number }[];
  total: number;
  ventas: number;
}

export interface ReporteMasVendidos {
  desde: string;
  hasta: string;
  filas: { id: number; sku: string; nombre: string; unidades: number; total: number }[];
}

export interface FilaEnvios {
  envios: number;
  costo: number;
}

export interface ReporteEnvios {
  desde: string;
  hasta: string;
  por_estado: (FilaEnvios & { estado: string })[];
  por_provincia: (FilaEnvios & { provincia: string })[];
  envios: number;
  costo: number;
}

export interface ReporteInventario {
  categorias: { categoria: string; productos: number; unidades: number; valor_costo: number; valor_venta: number }[];
  stock_bajo: { id: number; sku: string; nombre: string; categoria: string; stock: number; stock_minimo: number; faltan: number }[];
  unidades: number;
  valor_costo: number;
  valor_venta: number;
}

export type Transportista = 'Correos de Costa Rica' | 'Moovin' | 'Mensajero propio' | 'Retiro en tienda';
export type EstadoEnvio = 'Pendiente' | 'En tránsito' | 'Entregado' | 'Devuelto';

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
  venta?: Pick<Venta, 'id' | 'cliente_id' | 'fecha' | 'total' | 'estado'> & { cliente?: Cliente };
}

export interface EnvioInput {
  venta_id?: number;
  transportista: Transportista;
  numero_guia: string | null;
  provincia: string;
  direccion_entrega: string;
  costo: number;
}

export interface CambioEstado {
  estado: EstadoEnvio;
  numero_guia?: string | null;
  latitud?: number;
  longitud?: number;
}
