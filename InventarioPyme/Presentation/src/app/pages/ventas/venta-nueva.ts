import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, resource, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { Cliente, MetodoPago, Producto } from '../../core/models';
import { agregar, cambiarCantidad, Linea, quitar, totales } from './carrito';
import { METODOS_PAGO, VentasService } from './ventas.service';

const DEBOUNCE_MS = 250;

@Component({
  selector: 'app-venta-nueva',
  imports: [CurrencyPipe],
  templateUrl: './venta-nueva.html',
  styleUrl: './venta-nueva.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentaNuevaPage {
  private readonly service = inject(VentasService);
  private readonly router = inject(Router);
  private readonly buscador = viewChild<ElementRef<HTMLInputElement>>('buscador');

  protected readonly metodos = METODOS_PAGO;

  protected readonly textoProducto = signal('');
  protected readonly textoCliente = signal('');
  protected readonly carrito = signal<Linea[]>([]);
  protected readonly cliente = signal<Cliente | null>(null);
  protected readonly metodo = signal<MetodoPago>('Efectivo');
  protected readonly notas = signal('');
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly erroresLinea = signal<Record<number, string>>({});
  protected readonly aviso = signal<string | null>(null);

  private timerProducto: ReturnType<typeof setTimeout> | undefined;
  private timerCliente: ReturnType<typeof setTimeout> | undefined;
  private readonly busquedaProducto = signal('');
  private readonly busquedaCliente = signal('');

  protected readonly productos = resource({
    params: () => this.busquedaProducto() || undefined,
    loader: ({ params }) => this.service.buscarProductos(params),
  });

  protected readonly clientes = resource({
    params: () => this.busquedaCliente() || undefined,
    loader: ({ params }) => this.service.clientes(params),
  });

  protected readonly resumen = computed(() => totales(this.carrito()));
  protected readonly puedeCobrar = computed(
    () => this.carrito().length > 0 && this.cliente() !== null && !this.guardando(),
  );

  protected onBuscarProducto(texto: string): void {
    this.textoProducto.set(texto);
    clearTimeout(this.timerProducto);
    this.timerProducto = setTimeout(() => this.busquedaProducto.set(texto.trim()), DEBOUNCE_MS);
  }

  // el lector de codigo de barras escribe el codigo y manda Enter
  protected async onEnterProducto(event: Event): Promise<void> {
    event.preventDefault();
    const texto = this.textoProducto().trim();
    if (!texto) return;
    clearTimeout(this.timerProducto);

    try {
      const encontrados = await this.service.buscarProductos(texto);
      const exacto = encontrados.find(
        (p) => p.codigo_barras === texto || p.sku.toUpperCase() === texto.toUpperCase(),
      );
      const elegido = exacto ?? (encontrados.length === 1 ? encontrados[0] : null);
      if (elegido) {
        this.agregarProducto(elegido);
      } else {
        this.busquedaProducto.set(texto);
        this.aviso.set(encontrados.length ? 'Hay varios resultados, elija uno de la lista.' : `No se encontró "${texto}".`);
      }
    } catch (err) {
      this.error.set(toApiError(err).message);
    }
  }

  protected agregarProducto(producto: Producto): void {
    if (producto.stock <= 0) {
      this.aviso.set(`${producto.nombre} está agotado.`);
      return;
    }
    const linea = this.carrito().find((l) => l.producto.id === producto.id);
    if (linea && linea.cantidad >= producto.stock) {
      this.aviso.set(`Solo hay ${producto.stock} de ${producto.nombre}.`);
    } else {
      this.aviso.set(null);
    }
    this.carrito.update((c) => agregar(c, producto));
    this.textoProducto.set('');
    this.busquedaProducto.set('');
    this.buscador()?.nativeElement.focus();
  }

  protected cambiar(productoId: number, valor: string | number): void {
    this.carrito.update((c) => cambiarCantidad(c, productoId, Number(valor)));
    this.limpiarErrorLinea(productoId);
  }

  protected quitarLinea(productoId: number): void {
    this.carrito.update((c) => quitar(c, productoId));
    this.limpiarErrorLinea(productoId);
  }

  protected onBuscarCliente(texto: string): void {
    this.textoCliente.set(texto);
    clearTimeout(this.timerCliente);
    this.timerCliente = setTimeout(() => this.busquedaCliente.set(texto.trim()), DEBOUNCE_MS);
  }

  protected elegirCliente(cliente: Cliente): void {
    this.cliente.set(cliente);
    this.textoCliente.set('');
    this.busquedaCliente.set('');
  }

  protected async cobrar(): Promise<void> {
    const cliente = this.cliente();
    if (!this.puedeCobrar() || !cliente) return;

    this.guardando.set(true);
    this.error.set(null);
    this.erroresLinea.set({});
    try {
      const venta = await this.service.crear({
        cliente_id: cliente.id,
        metodo_pago: this.metodo(),
        notas: this.notas().trim() || null,
        productos: this.carrito().map((l) => ({ producto_id: l.producto.id, cantidad: l.cantidad })),
      });
      await this.router.navigate(['/ventas', venta.id], { queryParams: { nueva: 1 } });
    } catch (err) {
      const apiError = toApiError(err);
      this.error.set(apiError.message);
      // los errores de stock vienen como producto_<id>
      const porLinea: Record<number, string> = {};
      for (const [campo, mensaje] of Object.entries(apiError.details)) {
        const id = Number(campo.replace('producto_', ''));
        if (campo.startsWith('producto_') && id) porLinea[id] = mensaje;
      }
      this.erroresLinea.set(porLinea);
    } finally {
      this.guardando.set(false);
    }
  }

  private limpiarErrorLinea(productoId: number): void {
    if (this.erroresLinea()[productoId]) {
      const { [productoId]: _, ...resto } = this.erroresLinea();
      this.erroresLinea.set(resto);
    }
  }
}
