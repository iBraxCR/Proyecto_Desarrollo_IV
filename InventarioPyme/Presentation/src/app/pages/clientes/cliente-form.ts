import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { email, form, FormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { Cliente } from '../../core/models';
import { FieldError } from '../../shared/field-error';
import { erroresDelServidor } from '../../shared/server-errors';
import { PROVINCIAS } from '../envios/estados';
import { ClienteInput, ClientesService } from './clientes.service';

interface ClienteModel {
  cedula: string;
  nombre_completo: string;
  email: string;
  telefono: string;
  provincia: string;
  direccion: string;
}

const EMPTY: ClienteModel = { cedula: '', nombre_completo: '', email: '', telefono: '', provincia: '', direccion: '' };

@Component({
  selector: 'app-cliente-form',
  imports: [FormField, FieldError, RouterLink],
  templateUrl: './cliente-form.html',
  styleUrl: './cliente-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClienteFormPage implements OnInit {
  private readonly service = inject(ClientesService);
  private readonly router = inject(Router);

  readonly id = input<string>();

  protected readonly provincias = PROVINCIAS;
  protected readonly isEdit = computed(() => this.id() !== undefined);
  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly nombreActual = signal<string | null>(null);

  // mismas reglas que ClienteService en la API
  private readonly model = signal<ClienteModel>({ ...EMPTY });
  protected readonly f = form(this.model, (c) => {
    required(c.cedula, { message: 'La cédula es obligatoria.' });
    minLength(c.cedula, 9, { message: 'Mínimo 9 caracteres.' });
    maxLength(c.cedula, 20, { message: 'Máximo 20 caracteres.' });
    required(c.nombre_completo, { message: 'El nombre es obligatorio.' });
    minLength(c.nombre_completo, 3, { message: 'Mínimo 3 caracteres.' });
    maxLength(c.nombre_completo, 150, { message: 'Máximo 150 caracteres.' });
    email(c.email, { message: 'Ese correo no es válido.' });
    maxLength(c.email, 150, { message: 'Máximo 150 caracteres.' });
    maxLength(c.telefono, 20, { message: 'Máximo 20 caracteres.' });
    maxLength(c.direccion, 255, { message: 'Máximo 255 caracteres.' });
  });

  async ngOnInit(): Promise<void> {
    if (!this.isEdit()) return;
    const id = Number(this.id());
    if (!Number.isInteger(id) || id < 1) {
      void this.router.navigate(['/clientes']);
      return;
    }

    this.loading.set(true);
    try {
      const cliente = await this.service.get(id);
      this.nombreActual.set(cliente.nombre_completo);
      this.model.set(toModel(cliente));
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
      const payload = toPayload(this.model());
      try {
        if (this.isEdit()) {
          await this.service.update(Number(this.id()), payload);
        } else {
          await this.service.create(payload);
        }
        await this.router.navigate(['/clientes']);
        return undefined;
      } catch (error) {
        return erroresDelServidor(this.f, toApiError(error), (msg) => this.serverError.set(msg));
      }
    });
  }
}

function toModel(c: Cliente): ClienteModel {
  return {
    cedula: c.cedula,
    nombre_completo: c.nombre_completo,
    email: c.email ?? '',
    telefono: c.telefono ?? '',
    provincia: c.provincia ?? '',
    direccion: c.direccion ?? '',
  };
}

function toPayload(m: ClienteModel): ClienteInput {
  return {
    cedula: m.cedula.trim(),
    nombre_completo: m.nombre_completo.trim(),
    email: m.email.trim() || null,
    telefono: m.telefono.trim() || null,
    provincia: m.provincia || null,
    direccion: m.direccion.trim() || null,
  };
}
