import { ChangeDetectionStrategy, Component, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonRefresher, IonRefresherContent, IonRouterLinkWithHref, IonTitle, IonToolbar, RefresherCustomEvent } from '@ionic/angular/standalone';
import { toApiError } from '../../core/api.service';
import { DatosService } from '../../core/datos.service';
import { EstadoEnvio } from '../../core/models';
import { claseEstado, telefono } from '../../core/reglas';

interface Vista {
  estado: EstadoEnvio;
  texto: string;
  vacio: string;
  orden: 'asc' | 'desc';
}

const VISTAS: Vista[] = [
  { estado: 'Pendiente', texto: 'Por salir', vacio: 'No hay envíos esperando salir.', orden: 'asc' },
  { estado: 'En tránsito', texto: 'En camino', vacio: 'No hay envíos en camino.', orden: 'asc' },
  { estado: 'Devuelto', texto: 'Devueltos', vacio: 'No hay envíos devueltos.', orden: 'desc' },
  { estado: 'Entregado', texto: 'Entregados', vacio: 'Todavía no hay entregas.', orden: 'desc' },
];

@Component({
  selector: 'app-envios',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonRefresher, IonRefresherContent, RouterLink, IonRouterLinkWithHref],
  templateUrl: './envios.html',
  styleUrl: './envios.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnviosPage {
  private readonly datos = inject(DatosService);

  protected readonly vistas = VISTAS;
  protected readonly claseEstado = claseEstado;
  protected readonly telefono = telefono;
  protected readonly vista = signal<Vista>(VISTAS[1]);

  protected readonly envios = resource({
    params: () => this.vista(),
    loader: ({ params }) => this.datos.envios({ estado: params.estado, order: params.orden, limit: 50 }),
  });
  protected readonly conteos = resource({
    loader: async () => {
      const totales = await Promise.all(VISTAS.map((v) => this.datos.envios({ estado: v.estado, limit: 1 }).then((p) => p.meta.total)));
      return Object.fromEntries(VISTAS.map((v, i) => [v.estado, totales[i]])) as Record<EstadoEnvio, number>;
    },
  });

  protected errorDe(err: unknown): string {
    return toApiError(err).message;
  }

  // al volver del detalle puede haber cambiado de estado
  ionViewWillEnter(): void {
    if (this.envios.hasValue()) {
      this.envios.reload();
      this.conteos.reload();
    }
  }

  protected async refrescar(event: RefresherCustomEvent): Promise<void> {
    this.envios.reload();
    this.conteos.reload();
    await event.target.complete();
  }
}
