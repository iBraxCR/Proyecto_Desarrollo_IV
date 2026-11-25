import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { IonContent, NavController } from '@ionic/angular/standalone';
import { toApiError } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [IonContent],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);

  readonly motivo = input<string>();

  protected readonly email = signal('');
  protected readonly clave = signal('');
  protected readonly verClave = signal(false);
  protected readonly entrando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected async entrar(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.email().trim() || !this.clave()) {
      this.error.set('Escriba el correo y la contraseña.');
      return;
    }

    this.entrando.set(true);
    this.error.set(null);
    try {
      await this.auth.login(this.email().trim(), this.clave());
      // navigateRoot borra las paginas viejas: si no, Ionic vuelve a la lista que fallo con el token anterior
      await this.nav.navigateRoot('/');
    } catch (err) {
      this.error.set(toApiError(err).message);
    } finally {
      this.entrando.set(false);
    }
  }
}
