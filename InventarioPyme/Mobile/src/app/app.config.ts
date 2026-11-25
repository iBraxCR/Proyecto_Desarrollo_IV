import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeEsCr from '@angular/common/locales/es-CR';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { provideRouter, RouteReuseStrategy, withComponentInputBinding } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth';
import { AuthService } from './core/auth.service';
import { ServidorService } from './core/servidor.service';

registerLocaleData(localeEsCr);

// mismo color que --paper, para que la barra de arriba no se vea como otra franja
const COLOR_BARRA = '#F6F2EA';

// en Android la barra venia con iconos blancos sobre fondo claro y no se veia la hora
async function arreglarBarraDeEstado(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: COLOR_BARRA });
  } catch {
    // si falla solo se ve fea la barra, la app sigue funcionando
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es-CR' },
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({ mode: 'md' }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
    // antes de arrancar se lee la sesion y el servidor guardados
    provideAppInitializer(async () => {
      const servidor = inject(ServidorService);
      const auth = inject(AuthService);
      await Promise.all([servidor.cargar(), arreglarBarraDeEstado()]);
      await auth.cargar();
    }),
  ],
};
