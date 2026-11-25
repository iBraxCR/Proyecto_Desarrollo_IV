import { FieldTree } from '@angular/forms/signals';
import { ApiError } from '../core/api.service';

// pega cada error de la API (ej. cédula repetida) al campo del formulario con el mismo nombre;
// lo que no tenga campo se muestra arriba como mensaje general
export function erroresDelServidor(form: unknown, error: ApiError, general: (mensaje: string) => void) {
  const campos = form as Record<string, FieldTree<unknown> | undefined>;
  const errores = Object.entries(error.details)
    .filter(([campo]) => campos[campo] !== undefined)
    .map(([campo, message]) => ({ kind: 'server', message, fieldTree: campos[campo]! }));

  if (errores.length === 0 || errores.length < Object.keys(error.details).length) {
    general(error.message);
  }
  return errores;
}
