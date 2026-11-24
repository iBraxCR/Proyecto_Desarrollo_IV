import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Producto, TipoMovimiento } from '../../core/models';
import { ProductosService } from '../productos/productos.service';
import { MovimientosService } from './movimientos.service';

const PAGE_SIZE = 15;
const DEBOUNCE_MS = 250;
const TIPOS: TipoMovimiento[] = ['Entrada', 'Salida', 'Ajuste'];

@Component({
  selector: 'app-movimientos',
  imports: [RouterLink, DatePipe],
  templateUrl: './movimientos.html',
  styleUrl: './movimientos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovimientosPage {
  private readonly service = inject(MovimientosService);
  private readonly productosService = inject(ProductosService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly producto = input<string>();
  readonly tipo = input<string>();
  readonly page = input<string>();

  protected readonly tipos = TIPOS;
  protected readonly puedeRegistrar = computed(() => this.auth.hasRole('Admin', 'Bodega'));

  protected readonly texto = signal('');
  private readonly busqueda = signal('');
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly form = signal({ tipo: 'Entrada' as TipoMovimiento, cantidad: '', motivo: '' });
  protected readonly guardando = signal(false);
  protected readonly errorForm = signal<string | null>(null);
  protected readonly errorCantidad = signal<string | null>(null);
  protected readonly ok = signal<string | null>(null);

  protected readonly productoId = computed(() => Number(this.producto()) || null);

  protected readonly seleccionado = resource({
    params: () => this.productoId() ?? undefined,
    loader: ({ params }) => this.productosService.get(params),
  });

  protected readonly resultados = resource({
    params: () => this.busqueda() || undefined,
    loader: ({ params }) => this.productosService.list({ search: params, limit: 8, sort: 'nombre' }),
  });

  protected readonly movimientos = resource({
    params: () => ({
      producto_id: this.productoId() ?? '',
      tipo: this.tipo() ?? '',
      page: Number(this.page() ?? 1) || 1,
      limit: PAGE_SIZE,
    }),
    loader: ({ params }) => this.service.list(params),
  });

  protected readonly rows = computed(() => this.movimientos.value()?.items ?? []);
  protected readonly meta = computed(() => this.movimientos.value()?.meta);
  protected readonly loadError = computed(() => {
    const err = this.movimientos.error();
    return err ? toApiError(err).message : null;
  });

  protected onBuscar(valor: string): void {
    this.texto.set(valor);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.busqueda.set(valor.trim()), DEBOUNCE_MS);
  }

  protected elegir(p: Producto): void {
    this.texto.set('');
    this.busqueda.set('');
    this.ok.set(null);
    this.setQuery({ producto: p.id, page: null });
  }

  protected setQuery(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected setForm(campo: 'tipo' | 'cantidad' | 'motivo', valor: string): void {
    this.form.update((f) => ({ ...f, [campo]: valor }));
    if (campo === 'cantidad') this.errorCantidad.set(null);
  }

  protected async registrar(event: Event): Promise<void> {
    event.preventDefault();
    const productoId = this.productoId();
    if (!productoId) return;

    const { tipo, cantidad, motivo } = this.form();
    const numero = Number(cantidad);
    if (!Number.isInteger(numero) || numero === 0 || (tipo !== 'Ajuste' && numero < 0)) {
      this.errorCantidad.set(tipo === 'Ajuste' ? 'Escriba un número entero distinto de 0.' : 'Escriba un número entero mayor a 0.');
      return;
    }

    this.guardando.set(true);
    this.errorForm.set(null);
    this.ok.set(null);
    try {
      const mov = await this.service.registrar({ producto_id: productoId, tipo, cantidad: numero, motivo: motivo.trim() || null });
      this.ok.set(`${tipo} registrada. Stock actual: ${mov.stock_resultante}.`);
      this.form.set({ tipo, cantidad: '', motivo: '' });
      this.seleccionado.reload();
      this.movimientos.reload();
    } catch (err) {
      const apiError = toApiError(err);
      this.errorCantidad.set(apiError.details['cantidad'] ?? null);
      this.errorForm.set(apiError.details['cantidad'] ? null : apiError.message);
    } finally {
      this.guardando.set(false);
    }
  }

  protected signo(tipo: TipoMovimiento, cantidad: number): string {
    if (tipo === 'Salida') return `−${cantidad}`;
    return cantidad > 0 ? `+${cantidad}` : `−${Math.abs(cantidad)}`;
  }
}
