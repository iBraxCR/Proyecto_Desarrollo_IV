import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, resource, signal } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { DatosService } from '../../core/datos.service';
import { EstadoEnvio } from '../../core/models';
import { claseEstado, linkMapa, pideGuia, siguientes, telefono } from '../../core/reglas';

interface Ubicacion {
  latitud: number;
  longitud: number;
  precision: number;
}

const GPS_ESPERA_MS = 15_000;

@Component({
  selector: 'app-envio',
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, CurrencyPipe, DatePipe],
  templateUrl: './envio.html',
  styleUrl: './envio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnvioPage {
  private readonly datos = inject(DatosService);
  private readonly auth = inject(AuthService);

  readonly id = input.required<string>();

  protected readonly claseEstado = claseEstado;
  protected readonly envio = resource({
    params: () => Number(this.id()),
    loader: ({ params }) => this.datos.envio(params),
  });

  // foto guardada en el servidor, se pide con el token
  private urlGuardada: string | null = null;
  protected readonly fotoGuardada = resource({
    params: () => {
      const e = this.envio.value();
      return e?.foto_url ? `${e.id}:${e.foto_url}` : undefined;
    },
    loader: async () => {
      const blob = await this.datos.foto(Number(this.id()));
      this.liberar(this.urlGuardada);
      this.urlGuardada = URL.createObjectURL(blob);
      return this.urlGuardada;
    },
  });

  protected readonly guia = signal('');
  protected readonly foto = signal<{ blob: Blob; url: string } | null>(null);
  protected readonly gps = signal<Ubicacion | null>(null);
  protected readonly gpsEstado = signal<'nada' | 'buscando' | 'listo' | 'fallo'>('nada');
  protected readonly trabajando = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly fotoPendiente = signal(false);
  protected readonly confirmarDevuelto = signal(false);

  protected readonly puedeDespachar = computed(() => this.auth.puede('Admin', 'Bodega'));
  protected readonly opciones = computed(() => {
    const e = this.envio.value();
    return e && this.puedeDespachar() ? siguientes(e.estado) : [];
  });
  protected readonly necesitaGuia = computed(() => {
    const e = this.envio.value();
    return !!e && pideGuia(e.transportista, 'En tránsito', e.numero_guia) && this.opciones().includes('En tránsito');
  });
  // la entrega con foto y GPS es para cuando ya va en camino o es retiro en tienda
  protected readonly entregaCompleta = computed(() => {
    const e = this.envio.value();
    return !!e && this.opciones().includes('Entregado') && (e.estado === 'En tránsito' || e.transportista === 'Retiro en tienda');
  });
  protected readonly mapa = computed(() => {
    const e = this.envio.value();
    return e ? linkMapa(e.direccion_entrega, e.provincia) : null;
  });
  protected readonly mapaEntrega = computed(() => {
    const e = this.envio.value();
    return e?.latitud != null && e.longitud != null ? `https://www.google.com/maps/search/?api=1&query=${e.latitud},${e.longitud}` : null;
  });
  protected readonly llamar = computed(() => telefono(this.envio.value()?.venta?.cliente?.telefono));
  protected readonly errorCarga = computed(() => {
    const err = this.envio.error();
    return err ? toApiError(err).message : null;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.liberar(this.urlGuardada);
      this.liberar(this.foto()?.url ?? null);
    });
  }

  ionViewDidEnter(): void {
    if (this.entregaCompleta() && this.gpsEstado() === 'nada') void this.leerGps();
  }

  protected async tomarFoto(): Promise<void> {
    this.error.set(null);
    try {
      const foto = await Camera.getPhoto({
        source: CameraSource.Camera,
        resultType: CameraResultType.Uri,
        quality: 70,
        width: 1600,
        correctOrientation: true,
        saveToGallery: false,
      });
      if (!foto.webPath) return;
      const blob = await fetch(foto.webPath).then((r) => r.blob());
      this.liberar(this.foto()?.url ?? null);
      this.foto.set({ blob, url: URL.createObjectURL(blob) });
      if (this.gpsEstado() !== 'listo') void this.leerGps();
    } catch (err) {
      // si la persona cierra la camara no es un error
      const msg = String((err as { message?: string }).message ?? '');
      if (!/cancel/i.test(msg)) this.error.set('No se pudo abrir la cámara. Revise el permiso en los ajustes.');
    }
  }

  protected async leerGps(): Promise<void> {
    this.gpsEstado.set('buscando');
    try {
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: GPS_ESPERA_MS });
      this.gps.set({ latitud: pos.coords.latitude, longitud: pos.coords.longitude, precision: Math.round(pos.coords.accuracy) });
      this.gpsEstado.set('listo');
    } catch {
      this.gps.set(null);
      this.gpsEstado.set('fallo');
    }
  }

  protected async cambiar(estado: EstadoEnvio): Promise<void> {
    const e = this.envio.value();
    if (!e) return;
    if (estado === 'En tránsito' && this.necesitaGuia() && !this.guia().trim()) {
      this.error.set(`Escriba el número de guía de ${e.transportista} antes de salir.`);
      return;
    }
    await this.ejecutar(estado, async () => {
      const actualizado = await this.datos.cambiarEstado(e.id, {
        estado,
        numero_guia: this.guia().trim() || undefined,
      });
      this.envio.set(actualizado);
      this.guia.set('');
      this.aviso.set(estado === 'En tránsito' ? 'Listo, el envío va en camino.' : `Envío marcado como ${estado.toLowerCase()}.`);
      if (estado === 'En tránsito') void this.leerGps();
    });
  }

  // primero se marca entregado (con GPS) y despues se sube la foto
  protected async confirmarEntrega(): Promise<void> {
    const e = this.envio.value();
    const foto = this.foto();
    if (!e || !foto) {
      this.error.set('Tome la foto de la entrega para confirmar.');
      return;
    }
    await this.ejecutar('Entregado', async () => {
      const ubicacion = this.gps();
      const entregado = await this.datos.cambiarEstado(e.id, {
        estado: 'Entregado',
        ...(ubicacion ? { latitud: ubicacion.latitud, longitud: ubicacion.longitud } : {}),
      });
      this.envio.set(entregado);
      await this.subirFoto();
    });
  }

  protected async subirFoto(): Promise<void> {
    const foto = this.foto();
    if (!foto) return;
    try {
      this.envio.set(await this.datos.subirFoto(Number(this.id()), foto.blob));
      this.fotoPendiente.set(false);
      this.liberar(foto.url);
      this.foto.set(null);
      this.aviso.set('Entrega confirmada.');
    } catch (err) {
      this.fotoPendiente.set(true);
      this.error.set(`La entrega quedó confirmada pero la foto no se subió: ${toApiError(err).message}`);
    }
  }

  private async ejecutar(que: string, tarea: () => Promise<void>): Promise<void> {
    this.trabajando.set(que);
    this.error.set(null);
    this.aviso.set(null);
    try {
      await tarea();
    } catch (err) {
      const apiError = toApiError(err);
      this.error.set(Object.values(apiError.details)[0] ?? apiError.message);
    } finally {
      this.trabajando.set(null);
      this.confirmarDevuelto.set(false);
    }
  }

  private liberar(url: string | null): void {
    if (url) URL.revokeObjectURL(url);
  }
}
