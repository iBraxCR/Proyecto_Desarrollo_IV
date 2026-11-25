import { computed, inject, Injectable, signal } from '@angular/core';
import { NavController } from '@ionic/angular/standalone';
import { Preferences } from '@capacitor/preferences';
import { ApiService } from './api.service';
import { LoginResult, Rol, Usuario } from './models';

const CLAVE = 'inventario.sesion';

interface Sesion {
  token: string;
  vence: number;
  usuario: Usuario;
}

// en el celular la sesion queda guardada hasta que venza el token
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly nav = inject(NavController);
  private readonly sesion = signal<Sesion | null>(null);

  readonly usuario = computed(() => this.sesion()?.usuario ?? null);
  readonly rol = computed<Rol | null>(() => this.sesion()?.usuario.rol?.nombre ?? null);

  async cargar(): Promise<void> {
    try {
      const { value } = await Preferences.get({ key: CLAVE });
      const guardada = value ? (JSON.parse(value) as Sesion) : null;
      this.sesion.set(guardada && guardada.vence > Date.now() ? guardada : null);
    } catch {
      this.sesion.set(null);
    }
  }

  token(): string | null {
    const actual = this.sesion();
    return actual && actual.vence > Date.now() ? actual.token : null;
  }

  puede(...roles: Rol[]): boolean {
    const rol = this.rol();
    return rol !== null && roles.includes(rol);
  }

  async login(email: string, password: string): Promise<void> {
    const res = await this.api.post<LoginResult>('auth/login', { email, password });
    const nueva: Sesion = { token: res.token, vence: Date.now() + res.expires_in * 1000, usuario: res.usuario };
    this.sesion.set(nueva);
    await Preferences.set({ key: CLAVE, value: JSON.stringify(nueva) });
  }

  async salir(motivo?: 'vencida'): Promise<void> {
    this.sesion.set(null);
    await Preferences.remove({ key: CLAVE });
    // a la raiz para que no queden pantallas abiertas con datos del usuario anterior
    await this.nav.navigateRoot(['/login'], motivo ? { queryParams: { motivo } } : {});
  }
}
