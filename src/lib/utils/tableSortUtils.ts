import type { SortDirection } from '@/components/common/SortableTableHeader';

export interface SortState<T extends string> {
  field: T;
  direction: SortDirection;
}

/**
 * Calcula el siguiente estado de ordenamiento al hacer clic en una columna.
 * Si se repite la columna activa, invierte `asc` <-> `desc`.
 * Si es una columna nueva, usa `desc` para campos incluidos en `defaultDescFields` o `asc` por defecto.
 */
export function toggleSortDirection<T extends string>(
  activeField: T | null | undefined,
  currentDirection: SortDirection,
  nextField: T,
  defaultDescFields: readonly T[] = []
): SortState<T> {
  if (activeField === nextField) {
    return {
      field: nextField,
      direction: currentDirection === 'asc' ? 'desc' : 'asc',
    };
  }
  return {
    field: nextField,
    direction: defaultDescFields.includes(nextField) ? 'desc' : 'asc',
  };
}

export function compararTextoEsCl(
  a: string | null | undefined,
  b: string | null | undefined,
  direction: SortDirection = 'asc'
): number {
  const factor = direction === 'asc' ? 1 : -1;
  return (
    (a ?? '').localeCompare(b ?? '', 'es-CL', {
      numeric: true,
      sensitivity: 'base',
    }) * factor
  );
}

export function compararNumero(
  a: number | null | undefined,
  b: number | null | undefined,
  direction: SortDirection = 'asc'
): number {
  const factor = direction === 'asc' ? 1 : -1;
  const va = typeof a === 'number' && !Number.isNaN(a) ? a : Number.NEGATIVE_INFINITY;
  const vb = typeof b === 'number' && !Number.isNaN(b) ? b : Number.NEGATIVE_INFINITY;
  if (va === vb) return 0;
  return (va < vb ? -1 : 1) * factor;
}

export function compararFechaIso(
  a: string | null | undefined,
  b: string | null | undefined,
  direction: SortDirection = 'desc'
): number {
  const ta = a ? Date.parse(a) : NaN;
  const tb = b ? Date.parse(b) : NaN;
  return compararNumero(
    Number.isNaN(ta) ? null : ta,
    Number.isNaN(tb) ? null : tb,
    direction
  );
}

export function compararBooleano(
  a: boolean,
  b: boolean,
  direction: SortDirection = 'desc'
): number {
  const factor = direction === 'asc' ? 1 : -1;
  if (a === b) return 0;
  return ((a ? 1 : 0) - (b ? 1 : 0)) * factor;
}

const PRIORIDAD_PESO: Record<string, number> = {
  CRITICA: 4,
  CRÍTICA: 4,
  ALTA: 3,
  MEDIA: 2,
  BAJA: 1,
};

export function compararPrioridad(
  a: string | null | undefined,
  b: string | null | undefined,
  direction: SortDirection = 'desc'
): number {
  const pa = PRIORIDAD_PESO[(a ?? '').trim().toUpperCase()] ?? 0;
  const pb = PRIORIDAD_PESO[(b ?? '').trim().toUpperCase()] ?? 0;
  return compararNumero(pa, pb, direction);
}
