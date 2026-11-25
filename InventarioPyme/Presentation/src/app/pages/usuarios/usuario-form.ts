import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, resource, signal } from '@angular/core';
import { disabled, email, form, FormField, maxLength, minLength, required, submit, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { UsuarioInput } from '../../core/models';
import { FieldError } from '../../shared/field-error';
import { erroresDelServidor } from '../../shared/server-errors';
import { UsuariosService } from './usuarios.service';

const MIN_PASSWORD = 8;

interface UsuarioModel {
  nombre_completo: string;
  email: string;
  rol_id: string;
  password: string;
  activo: boolean;
}

@Component({
  selector: 'app-usuario-form',
  imports: [FormField, FieldError, RouterLink],
  templateUrl: './usuario-form.html',
  styleUrl: '../clientes/cliente-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioFormPage implements OnInit {
  private readonly service = inject(UsuariosService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly id = input<string>();

  protected readonly isEdit = computed(() => this.id() !== undefined);
  protected readonly esYo = computed(() => Number(this.id()) === this.auth.usuario()?.id);
  protected readonly loading = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly nombreActual = signal<string | null>(null);

  protected readonly roles = resource({ loader: () => this.service.roles() });

  private readonly model = signal<UsuarioModel>({ nombre_completo: '', email: '', rol_id: '', password: '', activo: true });
  protected readonly f = form(this.model, (u) => {
    required(u.nombre_completo, { message: 'El nombre es obligatorio.' });
    minLength(u.nombre_completo, 3, { message: 'Mínimo 3 caracteres.' });
    maxLength(u.nombre_completo, 150, { message: 'Máximo 150 caracteres.' });
    required(u.email, { message: 'El correo es obligatorio.' });
    email(u.email, { message: 'Ese correo no es válido.' });
    required(u.rol_id, { message: 'Elija un rol.' });
    // uno mismo no se puede desactivar (la API tambien lo impide)
    disabled(u.activo, () => this.esYo());
    // al crear es obligatoria; al editar solo si se quiere cambiar
    validate(u.password, ({ value }) => {
      const clave = value();
      if (!clave && !this.isEdit()) return { kind: 'required', message: 'La contraseña es obligatoria.' };
      if (clave && clave.length < MIN_PASSWORD) return { kind: 'minLength', message: `Mínimo ${MIN_PASSWORD} caracteres.` };
      if (clave.length > 72) return { kind: 'maxLength', message: 'Máximo 72 caracteres.' };
      return undefined;
    });
  });

  async ngOnInit(): Promise<void> {
    if (!this.isEdit()) return;
    const id = Number(this.id());
    if (!Number.isInteger(id) || id < 1) {
      void this.router.navigate(['/usuarios']);
      return;
    }

    this.loading.set(true);
    try {
      const u = await this.service.get(id);
      this.nombreActual.set(u.nombre_completo);
      this.model.set({ nombre_completo: u.nombre_completo, email: u.email, rol_id: String(u.rol_id), password: '', activo: u.activo });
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
      const m = this.model();
      const payload: UsuarioInput = {
        nombre_completo: m.nombre_completo.trim(),
        email: m.email.trim(),
        rol_id: Number(m.rol_id),
        activo: m.activo,
        ...(m.password ? { password: m.password } : {}),
      };
      try {
        if (this.isEdit()) {
          await this.service.update(Number(this.id()), payload);
        } else {
          await this.service.create(payload);
        }
        await this.router.navigate(['/usuarios']);
        return undefined;
      } catch (error) {
        return erroresDelServidor(this.f, toApiError(error), (msg) => this.serverError.set(msg));
      }
    });
  }
}
