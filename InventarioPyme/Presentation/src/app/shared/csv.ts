type Celda = string | number | null | undefined;

// Excel interpreta como formula lo que empieza con = + - @, por eso se le pone un apostrofe
function celda(valor: Celda): string {
  if (valor === null || valor === undefined) return '';
  let texto = String(valor);
  if (typeof valor === 'string' && /^[=+\-@]/.test(texto)) {
    texto = `'${texto}`;
  }
  return /[",;\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function toCsv(encabezados: string[], filas: Celda[][]): string {
  return [encabezados, ...filas].map((fila) => fila.map(celda).join(',')).join('\r\n');
}

export function descargarCsv(nombre: string, contenido: string): void {
  // el BOM es para que Excel lea bien las tildes
  const blob = new Blob(['﻿' + contenido], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombre;
  link.click();
  URL.revokeObjectURL(url);
}
