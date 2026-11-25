// Antes de compilar anota en que direcciones puede estar la API, para que la app la busque sola.
// Con SERVIDOR (el publicado, https) la app usa solo ese. Sin SERVIDOR prueba la IP de esta compu en la red
// y el emulador de Android (eso es http: solo sirve en un APK de prueba que permita http).
//   SERVIDOR=https://inventario.midominio.com npm run build
import { networkInterfaces } from 'node:os';
import { writeFileSync } from 'node:fs';

const PUERTO = 8000;
const SALIDA = new URL('../src/app/core/servidores.ts', import.meta.url);

// adaptadores que no son la red de verdad (Docker, WSL, VPN, maquinas virtuales)
const VIRTUALES = /vethernet|wsl|docker|virtualbox|vmware|tailscale|hyper-v|loopback|zerotier/i;

function prioridad(ip) {
  if (ip.startsWith('192.168.')) return 0;
  if (ip.startsWith('10.')) return 1;
  return 2;
}

function ipsDeLaRed() {
  const ips = [];
  for (const [nombre, direcciones] of Object.entries(networkInterfaces())) {
    if (VIRTUALES.test(nombre)) continue;
    for (const d of direcciones ?? []) {
      const privada = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(d.address);
      if (d.family === 'IPv4' && !d.internal && privada) ips.push(d.address);
    }
  }
  return ips.sort((a, b) => prioridad(a) - prioridad(b));
}

const publicado = (process.env.SERVIDOR ?? '').trim().replace(/\/+$/, '');
const servidores = publicado
  ? [publicado]
  : [
      ...ipsDeLaRed().map((ip) => `http://${ip}:${PUERTO}`),
      // asi ve el emulador de Android a la compu
      `http://10.0.2.2:${PUERTO}`,
    ];
const unicos = [...new Set(servidores)];

writeFileSync(
  SALIDA,
  `// Archivo generado por scripts/servidores.mjs al compilar. No editar a mano.\n` +
    `export const SERVIDORES: readonly string[] = ${JSON.stringify(unicos, null, 2)};\n`,
);
console.log('Servidores para la app:', unicos.join(', '));
