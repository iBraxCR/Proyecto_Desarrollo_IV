import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  resource,
  signal,
} from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { DatosService } from '../../core/datos.service';
import { TipoMovimiento } from '../../core/models';
import { llenadoStock, nivelStock } from '../../core/reglas';

const TIPOS: { tipo: TipoMovimiento; texto: string }[] = [
  { tipo: 'Entrada', texto: 'Entra' },
  { tipo: 'Salida', texto: 'Sale' },
  { tipo: 'Ajuste', texto: 'Contar' },
];

const COPIA_MS = 1500;

@Component({
  selector: 'app-producto',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    CurrencyPipe,
    DatePipe,
  ],
  templateUrl: './producto.html',
  styleUrl: './producto.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductoPage {
  private readonly datos = inject(DatosService);
  private readonly auth = inject(AuthService);

  readonly id = input.required<string>();

  protected readonly tipos = TIPOS;
  protected readonly nivel = nivelStock;
  protected readonly llenado = llenadoStock;

  protected readonly producto = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.datos.producto(params),
  });
  protected readonly movimientos = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.datos.ultimosMovimientos(params),
  });

  protected readonly puedeMover = computed(() => this.auth.puede('Admin', 'Bodega'));
  protected readonly tipo = signal<TipoMovimiento>('Entrada');
  protected readonly cantidad = signal(1);
  protected readonly motivo = signal('');
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly copiado = signal<string | null>(null);
  private timerCopia: ReturnType<typeof setTimeout> | undefined;

  protected readonly errorCarga = computed(() => {
    const err = this.producto.error();
    return err ? toApiError(err).message : null;
  });

  // en el ajuste se escribe lo que hay en el estante, no cuanto cambia
  protected readonly etiquetaCantidad = computed(() =>
    this.tipo() === 'Ajuste'
      ? 'Cantidad contada en el estante'
      : this.tipo() === 'Entrada'
        ? 'Cuántas entran'
        : 'Cuántas salen',
  );

  protected readonly diferencia = computed(
    () => this.cantidad() - (this.producto.value()?.stock ?? 0),
  );

  protected signo(tipo: TipoMovimiento, cantidad: number): string {
    if (tipo === 'Salida') return `−${cantidad}`;
    return cantidad < 0 ? `−${-cantidad}` : `+${cantidad}`;
  }

  protected elegirTipo(tipo: TipoMovimiento): void {
    this.tipo.set(tipo);
    this.aviso.set(null);
    const actual = this.producto.value()?.stock ?? 0;
    this.cantidad.set(tipo === 'Ajuste' ? actual : 1);
  }

  protected sumar(delta: number): void {
    const minimo = this.tipo() === 'Ajuste' ? 0 : 1;
    this.cantidad.update((c) => Math.max(minimo, c + delta));
  }

  protected escribirCantidad(valor: string): void {
    const n = Number.parseInt(valor, 10);
    this.cantidad.set(Number.isFinite(n) && n >= 0 ? n : 0);
  }

  protected async guardar(): Promise<void> {
    const p = this.producto.value();
    if (!p) return;
    // la API recibe el ajuste como diferencia (+/-), aqui se escribe lo contado
    const cantidad = this.tipo() === 'Ajuste' ? this.cantidad() - p.stock : this.cantidad();
    if (cantidad === 0) {
      this.aviso.set('No hay diferencia con el sistema, no hace falta ajustar.');
      return;
    }
    this.guardando.set(true);
    this.error.set(null);
    this.aviso.set(null);
    try {
      const mov = await this.datos.registrarMovimiento(
        p.id,
        this.tipo(),
        cantidad,
        this.motivo().trim() || (this.tipo() === 'Ajuste' ? 'Conteo físico' : ''),
      );
      this.producto.set({ ...p, stock: mov.stock_resultante });
      this.movimientos.reload();
      this.aviso.set(`Listo. Ahora hay ${mov.stock_resultante} en stock.`);
      this.motivo.set('');
      this.cantidad.set(this.tipo() === 'Ajuste' ? mov.stock_resultante : 1);
    } catch (err) {
      const apiError = toApiError(err);
      this.error.set(Object.values(apiError.details)[0] ?? apiError.message);
    } finally {
      this.guardando.set(false);
    }
  }

  // copia el SKU o el codigo; si el portapapeles no deja, se usa el truco del textarea
  protected async copiar(valor: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(valor);
    } catch {
      const area = document.createElement('textarea');
      area.value = valor;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    navigator.vibrate?.(20);
    this.copiado.set(valor);
    clearTimeout(this.timerCopia);
    this.timerCopia = setTimeout(() => this.copiado.set(null), COPIA_MS);
  }
}
