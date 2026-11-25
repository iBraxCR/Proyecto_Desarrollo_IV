import { bootstrapApplication } from '@angular/platform-browser';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { App } from './app/app';
import { appConfig } from './app/app.config';

// en el navegador la camara de Capacitor usa estos componentes
defineCustomElements(window);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
