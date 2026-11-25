import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import {
  FieldTree,
  form,
  FormField,
  max,
  maxLength,
  min,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { ApiError, toApiError } from '../../core/api.service';
import { EnvioInput, Transportista, Venta } from '../../core/models';
import { FieldError } from '../../shared/field-error';
import { VentasService } from '../ventas/ventas.service';
import { PROVINCIAS, TRANSPORTISTAS } from './estados';
import { EnviosService } from './envios.service';

interface EnvioModel {
  transportista: string;
  numero_guia: string;
  provincia: string;
  direccion_entrega: string;
  costo: number;
}

// lo que suele cobrar cada uno dentro del GAM, para no escribirlo cada vez
const COSTO_SUGERIDO: Record<Transportista, number> = {
  'Correos de Costa Rica': 2500,
  Moovin: 3000,
  'Mensajero propio': 2000,
  'Retiro en tienda': 0,
};

@Component({
  selector: 'app-envio-form',
  imports: [FormField, FieldError, RouterLink, CurrencyPipe],
  templateUrl: './envio-form.html',
  styleUrl: './envio-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnvioFormPage implements OnInit {
  private readonly service = inject(EnviosService);
  private readonly ventas = inject(VentasService);
  private readonly router = inject(Router);

  readonly id = input<string>();
  readonly venta = input<string>();

  protected readonly transportistas = TRANSPORTISTAS;
  protected readonly provincias = PROVINCIAS;
  protected readonly isEdit = computed(() => this.id() !== undefined);
  protected readonly loading = signal(true);
  protected readonly serverError = signal<string | null>(null);
  protected readonly datosVenta = signal<Venta | null>(null);

  private readonly model = signal<EnvioModel>({
    transportista: '',
    numero_guia: '',
    provincia: '',
    direccion_entrega: '',
    costo: 0,
  });
  protected readonly f = form(this.model, (p) => {
    required(p.transportista, { message: 'Elija cómo se envía.' });
    maxLength(p.numero_guia, 60, { message: 'Máximo 60 caracteres.' });
    required(p.provincia, { message: 'Elija la provincia.' });
    required(p.direccion_entrega, { message: 'La dirección es obligatoria.' });
    minLength(p.direccion_entrega, 5, { message: 'Escriba una dirección más completa.' });
    maxLength(p.direccion_entrega, 255, { message: 'Máximo 255 caracteres.' });
    min(p.costo, 0, { message: 'No puede ser negativo.' });
    max(p.costo, 1_000_000, { message: 'Revise el monto.' });
  });

  protected readonly esRetiro = computed(() => this.model().transportista === 'Retiro en tienda');
  protected readonly volver = computed(() =>
    this.isEdit() ? ['/envios', this.id()] : ['/ventas', this.datosVenta()?.id ?? this.venta()],
  );

  async ngOnInit(): Promise<void> {
    try {
      if (this.isEdit()) {
        const envio = await this.service.get(Number(this.id()));
        this.model.set({
          transportista: envio.transportista,
          numero_guia: envio.numero_guia ?? '',
          provincia: envio.provincia,
          direccion_entrega: envio.direccion_entrega,
          costo: envio.costo,
        });
        return;
      }

      const ventaId = Number(this.venta());
      if (!Number.isInteger(ventaId) || ventaId < 1) {
        void this.router.navigate(['/ventas']);
        return;
      }
      const venta = await this.ventas.get(ventaId);
      if (venta.envio) {
        void this.router.navigate(['/envios', venta.envio.id]);
        return;
      }
      this.datosVenta.set(venta);
      // se llena con lo que ya tiene el cliente
      this.model.update((m) => ({
        ...m,
        provincia: venta.cliente?.provincia ?? '',
        direccion_entrega: venta.cliente?.direccion ?? '',
      }));
    } catch (error) {
      this.serverError.set(toApiError(error).message);
    } finally {
      this.loading.set(false);
    }
  }

  protected elegirTransportista(t: Transportista): void {
    const anterior = this.model().transportista as Transportista | '';
    const costoEraSugerido = !anterior || this.model().costo === COSTO_SUGERIDO[anterior];
    this.model.update((m) => ({
      ...m,
      transportista: t,
      costo: costoEraSugerido ? COSTO_SUGERIDO[t] : m.costo,
    }));
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.serverError.set(null);

    await submit(this.f, async () => {
      const m = this.model();
      const datos: EnvioInput = {
        transportista: m.transportista as Transportista,
        numero_guia: m.numero_guia.trim() || null,
        provincia: m.provincia,
        direccion_entrega: m.direccion_entrega.trim(),
        costo: m.costo || 0,
      };
      try {
        const envio = this.isEdit()
          ? await this.service.actualizar(Number(this.id()), datos)
          : await this.service.crear({ ...datos, venta_id: this.datosVenta()!.id });
        await this.router.navigate(['/envios', envio.id]);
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

    if (mapped.length < Object.keys(error.details).length || mapped.length === 0) {
      this.serverError.set(error.details['venta_id'] ?? error.message);
    }
    return mapped;
  }
}
