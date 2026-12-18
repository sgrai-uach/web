export interface RecursoPrevencionConsolidable {
  recursoId: string;
  nombre: string;
  esIndividual?: boolean | null;
  cantidadAsignada: number;
}

export interface RecursoPrevencionConsolidado {
  recursoId: string;
  nombre: string;
  esIndividual: boolean;
  cantidadAsignada: number;
}

/**
 * Consolida las asignaciones de recursos de un evento preventivo por `recursoId`,
 * sumando cantidades y propagando `esIndividual` si alguna fila corresponde a un activo individual.
 * Evita claves duplicadas en React y recursos repetidos en el payload `consumos[]` al cerrar (H78).
 */
export function consolidarRecursosPorId<T extends RecursoPrevencionConsolidable>(
  recursos: readonly T[] | null | undefined
): RecursoPrevencionConsolidado[] {
  const consolidados = new Map<string, RecursoPrevencionConsolidado>();

  for (const recurso of recursos ?? []) {
    if (!recurso || typeof recurso.recursoId !== 'string' || recurso.recursoId.trim() === '') {
      continue;
    }

    const existente = consolidados.get(recurso.recursoId);
    if (existente) {
      existente.cantidadAsignada += Number(recurso.cantidadAsignada ?? 0);
      existente.esIndividual = existente.esIndividual || Boolean(recurso.esIndividual);
    } else {
      consolidados.set(recurso.recursoId, {
        recursoId: recurso.recursoId,
        nombre: recurso.nombre,
        esIndividual: Boolean(recurso.esIndividual),
        cantidadAsignada: Number(recurso.cantidadAsignada ?? 0),
      });
    }
  }

  return Array.from(consolidados.values());
}
