import { PageMeta } from '../core/models';

// "11–20 de 34" para el pie de las listas
export function rangoDePagina(meta: PageMeta | undefined): { from: number; to: number; total: number } | null {
  if (!meta || meta.total === 0) return null;
  const from = (meta.page - 1) * meta.limit + 1;
  return { from, to: Math.min(meta.total, from + meta.limit - 1), total: meta.total };
}
