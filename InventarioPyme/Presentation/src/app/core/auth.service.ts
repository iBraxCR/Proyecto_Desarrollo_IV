import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { LoginResult, Rol, Usuario } from './models';

const STORAGE_KEY = 'inventario.session';

interface Session {
  token: string;
  expiresAt: number;
  usuario: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(readSession());
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;

  readonly usuario = computed(() => this.session()?.usuario ?? null);
  readonly rol = computed<Rol | null>(() => this.session()?.usuario.rol?.nombre ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);

  constructor() {
    this.scheduleExpiry();
  }

  token(): string | null {
    const current = this.session();
    if (!current || current.expiresAt <= Date.now()) {
      return null;
    }
    return current.token;
  }

  hasRole(...roles: Rol[]): boolean {
    const rol = this.rol();
    return rol !== null && roles.includes(rol);
  }

  async login(email: string, password: string): Promise<void> {
    const result = await this.api.post<LoginResult>('auth/login', { email, password });
    const next: Session = {
      token: result.token,
      expiresAt: Date.now() + result.expires_in * 1000,
      usuario: result.usuario,
    };
    this.session.set(next);
    writeSession(next);
    this.scheduleExpiry();
  }

  logout(reason?: 'expired'): void {
    this.session.set(null);
    writeSession(null);
    clearTimeout(this.expiryTimer);
    void this.router.navigate(['/login'], reason ? { queryParams: { motivo: reason } } : {});
  }

  private scheduleExpiry(): void {
    clearTimeout(this.expiryTimer);
    const current = this.session();
    if (current) {
      const ms = Math.max(0, current.expiresAt - Date.now());
      this.expiryTimer = setTimeout(() => this.logout('expired'), Math.min(ms, 2_147_000_000));
    }
  }
}

function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Session;
    return parsed.expiresAt > Date.now() && typeof parsed.token === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function writeSession(session: Session | null): void {
  try {
    if (session) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // si el navegador bloquea sessionStorage seguimos sin guardar
  }
}
