import { EstadoEnvio, Transportista } from '../../core/models';

export const ESTADOS: EstadoEnvio[] = ['Pendiente', 'En tránsito', 'Entregado', 'Devuelto'];

export const TRANSPORTISTAS: Transportista[] = ['Correos de Costa Rica', 'Moovin', 'Mensajero propio', 'Retiro en tienda'];

export const PROVINCIAS = ['San José', 'Alajuela', 'Cartago', 'Heredia', 'Guanacaste', 'Puntarenas', 'Limón'];

// las mismas reglas que la API (EnvioService::TRANSICIONES)
const TRANSICIONES: Record<EstadoEnvio, EstadoEnvio[]> = {
  Pendiente: ['En tránsito', 'Entregado'],
  'En tránsito': ['Entregado', 'Devuelto'],
  Devuelto: ['En tránsito'],
  Entregado: [],
};

export function siguientes(estado: EstadoEnvio): EstadoEnvio[] {
  return TRANSICIONES[estado];
}

export function estaCerrado(estado: EstadoEnvio): boolean {
  return estado === 'Entregado' || estado === 'Devuelto';
}

// Correos y Moovin siempre dan numero de guia
export function pideGuia(transportista: Transportista, nuevo: EstadoEnvio, guiaActual: string | null): boolean {
  const conGuia = transportista === 'Correos de Costa Rica' || transportista === 'Moovin';
  return conGuia && nuevo === 'En tránsito' && !guiaActual;
}

// texto del boton para cada cambio
export function accion(nuevo: EstadoEnvio, desde: EstadoEnvio): string {
  if (nuevo === 'En tránsito') return desde === 'Devuelto' ? 'Reenviar' : 'Marcar como enviado';
  if (nuevo === 'Entregado') return 'Confirmar entrega';
  return 'Marcar como devuelto';
}

export function claseEstado(estado: EstadoEnvio): string {
  return 'tag-' + estado.toLowerCase().replace(' ', '-').replace('á', 'a');
}
