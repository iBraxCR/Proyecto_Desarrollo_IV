import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { FieldError } from '../../shared/field-error';

interface Credenciales {
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  imports: [FormField, FieldError],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly motivo = input<string>();

  protected readonly serverError = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  private readonly model = signal<Credenciales>({ email: '', password: '' });
  protected readonly f = form(this.model, (path) => {
    required(path.email, { message: 'Escriba su correo.' });
    email(path.email, { message: 'Ese correo no parece válido.' });
    required(path.password, { message: 'Escriba su contraseña.' });
  });

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.serverError.set(null);

    await submit(this.f, async () => {
      const { email: correo, password } = this.model();
      try {
        await this.auth.login(correo.trim(), password);
      } catch (error) {
        this.serverError.set(toApiError(error).message);
        return undefined;
      }
      // navegar fuera del try, si no un error de carga sale como error de login
      await this.router.navigateByUrl('/');
      return undefined;
    });
  }
}
