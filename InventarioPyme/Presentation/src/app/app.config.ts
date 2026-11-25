import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsCr from '@angular/common/locales/es-CR';
import {
  NavigationError,
  provideRouter,
  withComponentInputBinding,
  withNavigationErrorHandler,
  withViewTransitions,
} from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';

registerLocaleData(localeEsCr);

function reloadOnStaleChunk(event: NavigationError): void {
  const message = event.error instanceof Error ? event.error.message : String(event.error);
  if (/dynamically imported module|Loading chunk|Importing a module script failed/i.test(message)) {
    // event.url no trae el <base href> (ej. /desarrollo/), por eso se arma contra document.baseURI
    window.location.assign(new URL(event.url.replace(/^\//, ''), document.baseURI).href);
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions(),
      withNavigationErrorHandler(reloadOnStaleChunk),
    ),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    { provide: LOCALE_ID, useValue: 'es-CR' },
  ],
};
