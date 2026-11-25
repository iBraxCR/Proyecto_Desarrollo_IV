import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { firstValueFrom, timeout } from 'rxjs';
import { SERVIDORES } from './servidores';

const CLAVE = 'inventario.servidor';
const ESPERA_MS = 2500;

// En el celular la app busca sola donde esta la API: prueba la ultima que funciono y las que
// anoto scripts/servidores.mjs al compilar, y se queda con la primera que conteste.
// En el navegador no hace falta: se usa el proxy de ng serve (/api).
@Injectable({ providedIn: 'root' })
export class ServidorService {
  private readonly http = inject(HttpClient);
  private buscando: Promise<boolean> | null = null;

  readonly esNativo = Capacitor.isNativePlatform();
  readonly direccion = signal('');

  async cargar(): Promise<void> {
    if (!this.esNativo) return;
    const { value } = await Preferences.get({ key: CLAVE });
    if (value) this.direccion.set(value);
    await this.detectar();
  }

  // si ya se esta buscando se espera esa misma busqueda
  detectar(): Promise<boolean> {
    if (!this.esNativo) return Promise.resolve(true);
    this.buscando ??= this.probarTodos().finally(() => (this.buscando = null));
    return this.buscando;
  }

  api(): string {
    const base = this.direccion();
    return base ? `${base}/api` : '/api';
  }

  private async probarTodos(): Promise<boolean> {
    const candidatos = [...new Set([this.direccion(), ...SERVIDORES].filter(Boolean))];
    try {
      const encontrado = await Promise.any(candidatos.map((c) => this.responde(c)));
      this.direccion.set(encontrado);
      await Preferences.set({ key: CLAVE, value: encontrado });
      return true;
    } catch {
      return false;
    }
  }

  private async responde(base: string): Promise<string> {
    await firstValueFrom(this.http.get(`${base}/api/health`).pipe(timeout(ESPERA_MS)));
    return base;
  }
}
