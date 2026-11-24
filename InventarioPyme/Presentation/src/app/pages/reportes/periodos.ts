export type Agrupar = 'dia' | 'semana' | 'mes';

export interface Punto {
  periodo: string;
  ventas: number;
  total: number;
}

const dosDigitos = (n: number) => String(n).padStart(2, '0');

// se trabaja en UTC para que el cambio de hora no mueva los dias
function leer(fecha: string): Date {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d ?? 1));
}

function clave(fecha: Date, agrupar: Agrupar): string {
  const y = fecha.getUTCFullYear();
  const m = dosDigitos(fecha.getUTCMonth() + 1);
  return agrupar === 'mes' ? `${y}-${m}` : `${y}-${m}-${dosDigitos(fecha.getUTCDate())}`;
}

// la semana se identifica por su lunes, igual que en la API
function lunes(fecha: Date): Date {
  const dia = (fecha.getUTCDay() + 6) % 7;
  return new Date(fecha.getTime() - dia * 86_400_000);
}

export function periodos(desde: string, hasta: string, agrupar: Agrupar): string[] {
  const fin = leer(hasta);
  let actual = leer(desde);
  if (agrupar === 'semana') actual = lunes(actual);
  if (agrupar === 'mes') actual = new Date(Date.UTC(actual.getUTCFullYear(), actual.getUTCMonth(), 1));

  const claves: string[] = [];
  while (actual <= fin && claves.length < 800) {
    claves.push(clave(actual, agrupar));
    actual =
      agrupar === 'mes'
        ? new Date(Date.UTC(actual.getUTCFullYear(), actual.getUTCMonth() + 1, 1))
        : new Date(actual.getTime() + (agrupar === 'semana' ? 7 : 1) * 86_400_000);
  }
  return claves;
}

// los periodos sin ventas no vienen de la API, se rellenan con 0
export function completar(filas: Punto[], desde: string, hasta: string, agrupar: Agrupar): Punto[] {
  const porClave = new Map(filas.map((f) => [f.periodo, f]));
  return periodos(desde, hasta, agrupar).map((p) => porClave.get(p) ?? { periodo: p, ventas: 0, total: 0 });
}

// tope del eje redondeado (1, 2, 2.5 o 5 por potencia de 10) y sus lineas guia
export function escala(maximo: number, lineas = 4): { tope: number; marcas: number[] } {
  if (maximo <= 0) return { tope: 1, marcas: [0] };
  const paso = maximo / lineas;
  const potencia = 10 ** Math.floor(Math.log10(paso));
  const base = [1, 2, 2.5, 5, 10].find((b) => b * potencia >= paso) ?? 10;
  const salto = base * potencia;
  const tope = Math.ceil(maximo / salto) * salto;
  const marcas: number[] = [];
  for (let v = 0; v <= tope + salto / 2; v += salto) marcas.push(Math.round(v));
  return { tope, marcas };
}

export function haceDias(hoy: Date, dias: number): string {
  const d = new Date(hoy.getTime() - dias * 86_400_000);
  return `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`;
}

export function fechaLocal(d: Date): string {
  return `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`;
}
