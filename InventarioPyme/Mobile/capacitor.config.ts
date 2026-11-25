import type { CapacitorConfig } from '@capacitor/cli';

// androidScheme http para poder hablar con la API por http en la red local
const config: CapacitorConfig = {
  appId: 'cr.ucr.inventariopyme',
  appName: 'Inventario PYME',
  webDir: 'dist/inventario-movil/browser',
  server: { androidScheme: 'http', cleartext: true },
};

export default config;
