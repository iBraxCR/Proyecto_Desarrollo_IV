import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { EstadoEnvio } from '../../core/models';
import { accion, claseEstado, estaCerrado, pideGuia, siguientes } from './estados';
import { EnviosService } from './envios.service';

const GPS_TIMEOUT_MS = 10_000;

@Component({
  selector: 'app-envio-detalle',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './envio-detalle.html',
  styleUrl: './envio-detalle.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnvioDetallePage {
  private readonly service = inject(EnviosService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly claseEstado = claseEstado;
  protected readonly accion = accion;

  protected readonly envio = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.service.get(params),
  });

  // la foto se pide con el token y se muestra como URL local
  private fotoUrl: string | null = null;
  protected readonly foto = resource({
    params: () => {
      const e = this.envio.value();
      return e?.foto_url ? `${e.id}:${e.foto_url}` : undefined;
    },
    loader: async () => {
      const blob = await this.service.foto(Number(this.id()));
      this.liberarFoto();
      this.fotoUrl = URL.createObjectURL(blob);
      return this.fotoUrl;
    },
  });

  protected readonly guia = signal('');
  protected readonly conGps = signal(true);
  protected readonly trabajando = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly errorGuia = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly confirmarBorrado = signal(false);

  protected readonly puedeDespachar = computed(() => this.auth.hasRole('Admin', 'Bodega'));
  protected readonly puedeEditar = computed(() => {
    const e = this.envio.value();
    return !!e && this.auth.hasRole('Admin', 'Vendedor') && !estaCerrado(e.estado);
  });
  protected readonly opciones = computed(() => {
    const e = this.envio.value();
    return e && this.puedeDespachar() ? siguientes(e.estado) : [];
  });
  protected readonly necesitaGuia = computed(() => {
    const e = this.envio.value();
    return !!e && this.opciones().some((o) => pideGuia(e.transportista, o, e.numero_guia));
  });
  protected readonly puedeSubirFoto = computed(() => {
    const e = this.envio.value();
    return !!e && this.puedeDespachar() && (e.estado === 'En tránsito' || e.estado === 'Entregado');
  });
  protected readonly loadError = computed(() => {
    const err = this.envio.error();
    return err ? toApiError(err).message : null;
  });
  protected readonly mapa = computed(() => {
    const e = this.envio.value();
    if (e?.latitud == null || e.longitud == null) return null;
    return `https://www.openstreetmap.org/?mlat=${e.latitud}&mlon=${e.longitud}#map=17/${e.latitud}/${e.longitud}`;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.liberarFoto());
  }

  protected async cambiar(estado: EstadoEnvio): Promise<void> {
    const e = this.envio.value();
    if (!e) return;
    if (pideGuia(e.transportista, estado, e.numero_guia) && !this.guia().trim()) {
      this.errorGuia.set(`Escriba el número de guía de ${e.transportista}.`);
      return;
    }

    await this.ejecutar(estado, async () => {
      const gps = estado === 'Entregado' && this.conGps() ? await ubicacion() : null;
      const actualizado = await this.service.cambiarEstado(e.id, {
        estado,
        numero_guia: this.guia().trim() || undefined,
        ...(gps ?? {}),
      });
      this.envio.set(actualizado);
      this.guia.set('');
      const sinGps = estado === 'Entregado' && this.conGps() && !gps;
      this.aviso.set(sinGps ? 'Entrega confirmada. No se pudo leer la ubicación del navegador.' : `Envío ${estado.toLowerCase()}.`);
    });
  }

  protected async subirFoto(event: Event): Promise<void> {
    const archivo = (event.target as HTMLInputElement).files?.[0];
    (event.target as HTMLInputElement).value = '';
    if (!archivo) return;

    await this.ejecutar('foto', async () => {
      this.envio.set(await this.service.subirFoto(Number(this.id()), archivo));
      this.aviso.set('Foto de entrega guardada.');
    });
  }

  protected async borrar(): Promise<void> {
    await this.ejecutar('borrar', async () => {
      await this.service.borrar(Number(this.id()));
      await this.router.navigate(['/envios']);
    });
  }

  private async ejecutar(que: string, tarea: () => Promise<void>): Promise<void> {
    this.trabajando.set(que);
    this.error.set(null);
    this.errorGuia.set(null);
    this.aviso.set(null);
    try {
      await tarea();
    } catch (err) {
      const apiError = toApiError(err);
      this.errorGuia.set(apiError.details['numero_guia'] ?? null);
      this.error.set(apiError.details['foto'] ?? apiError.details['estado'] ?? (this.errorGuia() ? null : apiError.message));
    } finally {
      this.trabajando.set(null);
      this.confirmarBorrado.set(false);
    }
  }

  private liberarFoto(): void {
    if (this.fotoUrl) URL.revokeObjectURL(this.fotoUrl);
    this.fotoUrl = null;
  }
}

// si el navegador no da la ubicacion se entrega igual, sin GPS
function ubicacion(): Promise<{ latitud: number; longitud: number } | null> {
  if (!('geolocation' in navigator)) return Promise.resolve(null);
  return new Promise((resolve) =>
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitud: pos.coords.latitude, longitud: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: GPS_TIMEOUT_MS },
    ),
  );
}
