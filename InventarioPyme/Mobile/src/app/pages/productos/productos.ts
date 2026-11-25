import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  InfiniteScrollCustomEvent,
  IonContent,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
  IonRouterLinkWithHref,
} from '@ionic/angular/standalone';
import { toApiError } from '../../core/api.service';
import { DatosService } from '../../core/datos.service';
import { Producto } from '../../core/models';
import { llenadoStock, nivelStock } from '../../core/reglas';

const POR_PAGINA = 20;
const ESPERA_MS = 300;

@Component({
  selector: 'app-productos',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    RouterLink,
    IonRouterLinkWithHref,
  ],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductosPage implements OnInit {
  private readonly datos = inject(DatosService);

  protected readonly nivel = nivelStock;
  protected readonly llenado = llenadoStock;

  protected readonly texto = signal('');
  protected readonly soloBajo = signal(false);
  protected readonly lista = signal<Producto[]>([]);
  protected readonly total = signal<number | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly hayMas = signal(false);
  private pagina = 1;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private pedido = 0;

  ngOnInit(): void {
    void this.cargar();
  }

  // al volver del detalle se refresca por si cambio el stock
  ionViewWillEnter(): void {
    if (this.lista().length > 0) void this.cargar();
  }

  protected buscar(valor: string): void {
    this.texto.set(valor);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.cargar(), ESPERA_MS);
  }

  protected alternarBajo(): void {
    this.soloBajo.update((v) => !v);
    void this.cargar();
  }

  protected async refrescar(event: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    await event.target.complete();
  }

  protected async masProductos(event: InfiniteScrollCustomEvent): Promise<void> {
    await this.cargar(this.pagina + 1);
    await event.target.complete();
  }

  private async cargar(pagina = 1): Promise<void> {
    const este = ++this.pedido;
    if (pagina === 1) this.cargando.set(true);
    this.error.set(null);
    try {
      const res = await this.datos.productos({
        page: pagina,
        limit: POR_PAGINA,
        search: this.texto().trim(),
        stock_bajo: this.soloBajo(),
      });
      // si mientras tanto se escribio otra cosa, esta respuesta ya no sirve
      if (este !== this.pedido) return;
      this.pagina = pagina;
      this.lista.update((actual) => (pagina === 1 ? res.items : [...actual, ...res.items]));
      this.total.set(res.meta.total);
      this.hayMas.set(res.meta.page < res.meta.pages);
    } catch (err) {
      if (este === this.pedido) this.error.set(toApiError(err).message);
    } finally {
      if (este === this.pedido) this.cargando.set(false);
    }
  }
}
