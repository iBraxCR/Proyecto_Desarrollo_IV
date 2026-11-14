import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, resource, signal } from '@angular/core';
import { FieldTree, form, FormField, maxLength, min, minLength, required, submit, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { ApiError, toApiError } from '../../core/api.service';
import { Producto, ProductoInput } from '../../core/models';
import { FieldError } from '../../shared/field-error';
import { ProductosService } from './productos.service';

interface ProductoModel {
  sku: string;
  codigo_barras: string;
  nombre: string;
  descripcion: string;
  categoria_id: string;
  proveedor_id: string;
  precio_compra: number;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  activo: boolean;
}

const EMPTY: ProductoModel = {
  sku: '',
  codigo_barras: '',
  nombre: '',
  descripcion: '',
  categoria_id: '',
  proveedor_id: '',
  precio_compra: 0,
  precio_venta: 0,
  stock: 0,
  stock_minimo: 5,
  activo: true,
};

@Component({
  selector: 'app-producto-form',
  imports: [FormField, FieldError, RouterLink, CurrencyPipe],
  templateUrl: './producto-form.html',
  styleUrl: './producto-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductoFormPage implements OnInit {
  private readonly service = inject(ProductosService);
  private readonly router = inject(Router);

  readonly id = input<string>();

  protected readonly isEdit = computed(() => this.id() !== undefined);
  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly current = signal<Producto | null>(null);

  protected readonly categorias = resource({ loader: () => this.service.categorias() });
  protected readonly proveedores = resource({ loader: () => this.service.proveedores() });

  private readonly model = signal<ProductoModel>({ ...EMPTY });
  protected readonly f = form(this.model, (p) => {
    required(p.sku, { message: 'El SKU es obligatorio.' });
    minLength(p.sku, 3, { message: 'Mínimo 3 caracteres.' });
    maxLength(p.sku, 40, { message: 'Máximo 40 caracteres.' });
    required(p.nombre, { message: 'El nombre es obligatorio.' });
    minLength(p.nombre, 2, { message: 'Mínimo 2 caracteres.' });
    maxLength(p.nombre, 150, { message: 'Máximo 150 caracteres.' });
    maxLength(p.codigo_barras, 50, { message: 'Máximo 50 caracteres.' });
    required(p.categoria_id, { message: 'Elija una categoría.' });
    min(p.precio_compra, 0, { message: 'No puede ser negativo.' });
    min(p.precio_venta, 0, { message: 'No puede ser negativo.' });
    validate(p.precio_venta, ({ value, valueOf }) =>
      value() < valueOf(p.precio_compra)
        ? { kind: 'margen', message: 'Debe ser mayor o igual al precio de compra.' }
        : undefined,
    );
    min(p.stock, 0, { message: 'No puede ser negativo.' });
    min(p.stock_minimo, 0, { message: 'No puede ser negativo.' });
  });

  protected readonly margin = computed(() => {
    const { precio_compra, precio_venta } = this.model();
    if (!precio_venta || precio_venta <= 0) return null;
    const amount = precio_venta - (precio_compra || 0);
    return { amount, pct: Math.round((amount / precio_venta) * 100) };
  });

  async ngOnInit(): Promise<void> {
    const id = Number(this.id());
    if (!this.isEdit()) return;
    if (!Number.isInteger(id) || id < 1) {
      void this.router.navigate(['/productos']);
      return;
    }

    this.loading.set(true);
    try {
      const producto = await this.service.get(id);
      this.current.set(producto);
      this.model.set(toModel(producto));
    } catch (error) {
      this.serverError.set(toApiError(error).message);
    } finally {
      this.loading.set(false);
    }
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.serverError.set(null);

    await submit(this.f, async () => {
      const payload = toPayload(this.model(), this.isEdit());
      try {
        if (this.isEdit()) {
          await this.service.update(Number(this.id()), payload);
        } else {
          await this.service.create(payload);
        }
        await this.router.navigate(['/productos']);
        return undefined;
      } catch (error) {
        return this.mapServerErrors(toApiError(error));
      }
    });
  }

  private mapServerErrors(error: ApiError) {
    const fields = this.f as unknown as Record<string, FieldTree<unknown> | undefined>;
    const mapped = Object.entries(error.details)
      .filter(([key]) => fields[key] !== undefined)
      .map(([key, message]) => ({ kind: 'server', message, fieldTree: fields[key]! }));

    if (mapped.length === 0 || mapped.length < Object.keys(error.details).length) {
      this.serverError.set(error.message);
    }
    return mapped;
  }
}

function toModel(p: Producto): ProductoModel {
  return {
    sku: p.sku,
    codigo_barras: p.codigo_barras ?? '',
    nombre: p.nombre,
    descripcion: p.descripcion ?? '',
    categoria_id: String(p.categoria_id),
    proveedor_id: p.proveedor_id ? String(p.proveedor_id) : '',
    precio_compra: p.precio_compra,
    precio_venta: p.precio_venta,
    stock: p.stock,
    stock_minimo: p.stock_minimo,
    activo: p.activo,
  };
}

function toPayload(m: ProductoModel, isEdit: boolean): Partial<ProductoInput> {
  const payload: Partial<ProductoInput> = {
    sku: m.sku.trim(),
    codigo_barras: m.codigo_barras.trim() || null,
    nombre: m.nombre.trim(),
    descripcion: m.descripcion.trim() || null,
    categoria_id: Number(m.categoria_id),
    proveedor_id: m.proveedor_id ? Number(m.proveedor_id) : null,
    precio_compra: m.precio_compra,
    precio_venta: m.precio_venta,
    stock_minimo: m.stock_minimo,
    activo: m.activo,
  };
  return isEdit ? payload : { ...payload, stock: m.stock };
}
