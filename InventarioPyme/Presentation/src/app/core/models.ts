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
  activo: boolean;
}

export interface ListQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  [filter: string]: string | number | boolean | undefined;
}
