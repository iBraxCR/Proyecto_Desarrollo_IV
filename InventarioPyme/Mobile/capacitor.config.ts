import type { CapacitorConfig } from '@capacitor/cli';

// la API va por https, asi que la app tambien usa https y no se permite trafico http
const config: CapacitorConfig = {
  appId: 'cr.ucr.inventariopyme',
  appName: 'Inventario PYME',
  webDir: 'dist/inventario-movil/browser',
  server: { androidScheme: 'https' },
};

export default config;
