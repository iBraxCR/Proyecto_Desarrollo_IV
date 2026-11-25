import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, FormField, maxLength, minLength, required, submit, validate } from '@angular/forms/signals';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { FieldError } from '../../shared/field-error';
import { erroresDelServidor } from '../../shared/server-errors';
import { UsuariosService } from '../usuarios/usuarios.service';

interface ClaveModel {
  actual: string;
  nueva: string;
  repetir: string;
}

const VACIO: ClaveModel = { actual: '', nueva: '', repetir: '' };

@Component({
  selector: 'app-cuenta',
  imports: [FormField, FieldError],
  templateUrl: './cuenta.html',
  styleUrl: '../clientes/cliente-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CuentaPage {
  private readonly service = inject(UsuariosService);
  protected readonly auth = inject(AuthService);

  protected readonly serverError = signal<string | null>(null);
  protected readonly listo = signal(false);

  private readonly model = signal<ClaveModel>({ ...VACIO });
  protected readonly f = form(this.model, (c) => {
    required(c.actual, { message: 'Escriba su contraseña actual.' });
    required(c.nueva, { message: 'Escriba la nueva contraseña.' });
    minLength(c.nueva, 8, { message: 'Mínimo 8 caracteres.' });
    maxLength(c.nueva, 72, { message: 'Máximo 72 caracteres.' });
    validate(c.repetir, ({ value, valueOf }) =>
      value() !== valueOf(c.nueva) ? { kind: 'distinta', message: 'No coincide con la nueva contraseña.' } : undefined,
    );
  });

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.serverError.set(null);
    this.listo.set(false);

    await submit(this.f, async () => {
      const { actual, nueva } = this.model();
      try {
        await this.service.cambiarPassword(actual, nueva);
        this.model.set({ ...VACIO });
        this.f().reset();
        this.listo.set(true);
        return undefined;
      } catch (error) {
        return erroresDelServidor(this.f, toApiError(error), (msg) => this.serverError.set(msg));
      }
    });
  }
}
