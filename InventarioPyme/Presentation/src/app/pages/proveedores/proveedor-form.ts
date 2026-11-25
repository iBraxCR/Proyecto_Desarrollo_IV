import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { email, form, FormField, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { Proveedor, ProveedorInput } from '../../core/models';
import { FieldError } from '../../shared/field-error';
import { erroresDelServidor } from '../../shared/server-errors';
import { ProveedoresService } from './proveedores.service';

interface ProveedorModel {
  nombre: string;
  cedula_juridica: string;
  contacto: string;
  telefono: string;
  email: string;
  direccion: string;
  activo: boolean;
}

const EMPTY: ProveedorModel = {
  nombre: '',
  cedula_juridica: '',
  contacto: '',
  telefono: '',
  email: '',
  direccion: '',
  activo: true,
};

@Component({
  selector: 'app-proveedor-form',
  imports: [FormField, FieldError, RouterLink],
  templateUrl: './proveedor-form.html',
  styleUrl: '../clientes/cliente-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProveedorFormPage implements OnInit {
  private readonly service = inject(ProveedoresService);
  private readonly router = inject(Router);

  readonly id = input<string>();

  protected readonly isEdit = computed(() => this.id() !== undefined);
  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly nombreActual = signal<string | null>(null);

  // mismas reglas que ProveedorService en la API
  private readonly model = signal<ProveedorModel>({ ...EMPTY });
  protected readonly f = form(this.model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio.' });
    minLength(p.nombre, 2, { message: 'Mínimo 2 caracteres.' });
    maxLength(p.nombre, 150, { message: 'Máximo 150 caracteres.' });
    required(p.cedula_juridica, { message: 'La cédula jurídica es obligatoria.' });
    minLength(p.cedula_juridica, 9, { message: 'Mínimo 9 caracteres.' });
    maxLength(p.cedula_juridica, 20, { message: 'Máximo 20 caracteres.' });
    maxLength(p.contacto, 120, { message: 'Máximo 120 caracteres.' });
    maxLength(p.telefono, 20, { message: 'Máximo 20 caracteres.' });
    email(p.email, { message: 'Ese correo no es válido.' });
    maxLength(p.email, 150, { message: 'Máximo 150 caracteres.' });
    maxLength(p.direccion, 255, { message: 'Máximo 255 caracteres.' });
  });

  async ngOnInit(): Promise<void> {
    if (!this.isEdit()) return;
    const id = Number(this.id());
    if (!Number.isInteger(id) || id < 1) {
      void this.router.navigate(['/proveedores']);
      return;
    }

    this.loading.set(true);
    try {
      const proveedor = await this.service.get(id);
      this.nombreActual.set(proveedor.nombre);
      this.model.set(toModel(proveedor));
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
        await this.router.navigate(['/proveedores']);
        return undefined;
      } catch (error) {
        return erroresDelServidor(this.f, toApiError(error), (msg) => this.serverError.set(msg));
      }
    });
  }
}

function toModel(p: Proveedor): ProveedorModel {
  return {
    nombre: p.nombre,
    cedula_juridica: p.cedula_juridica,
    contacto: p.contacto ?? '',
    telefono: p.telefono ?? '',
    email: p.email ?? '',
    direccion: p.direccion ?? '',
    activo: p.activo,
  };
}

function toPayload(m: ProveedorModel): ProveedorInput {
  return {
    nombre: m.nombre.trim(),
    cedula_juridica: m.cedula_juridica.trim(),
    contacto: m.contacto.trim() || null,
    telefono: m.telefono.trim() || null,
    email: m.email.trim() || null,
    direccion: m.direccion.trim() || null,
    activo: m.activo,
  };
}
