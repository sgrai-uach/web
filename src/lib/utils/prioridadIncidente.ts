export type PrioridadIncidenteNormalizada =
  | 'CRITICA'
  | 'ALTA'
  | 'MEDIA'
  | 'BAJA'
  | 'DESCONOCIDA';

export type OrdenNivelAmenaza = 'operativo' | 'prioridad';

/**
 * Normaliza la prioridad canónica de un incidente para comparaciones visuales y de orden.
 * Acepta variantes con tildes, minúsculas o espacios sin alterar el contrato de la API.
 */
export function normalizarPrioridadIncidente(
  prioridad?: string | null
): PrioridadIncidenteNormalizada {
  const limpio = (prioridad ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();

  switch (limpio) {
    case 'CRITICA':
      return 'CRITICA';
    case 'ALTA':
      return 'ALTA';
    case 'MEDIA':
      return 'MEDIA';
    case 'BAJA':
      return 'BAJA';
    default:
      return 'DESCONOCIDA';
  }
}

/**
 * Rango numérico descendente del nivel de amenaza: crítica (4) a baja (1).
 */
export function obtenerRangoPrioridadIncidente(prioridad?: string | null): number {
  switch (normalizarPrioridadIncidente(prioridad)) {
    case 'CRITICA':
      return 4;
    case 'ALTA':
      return 3;
    case 'MEDIA':
      return 2;
    case 'BAJA':
      return 1;
    default:
      return 0;
  }
}

/**
 * Compara dos prioridades para ordenar de mayor a menor nivel de amenaza.
 */
export function compararPrioridadDescendente(
  a?: string | null,
  b?: string | null
): number {
  return obtenerRangoPrioridadIncidente(b) - obtenerRangoPrioridadIncidente(a);
}
