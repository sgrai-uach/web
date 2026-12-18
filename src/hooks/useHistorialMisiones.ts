'use client';

import { useMisiones } from './useMisiones';
import type { FiltrosMisiones } from '@/types/misiones';
import { DEFAULT_ENCARGADO_ID } from '@/services/incidentesService';

/**
 * Filtros base del Historial / Misiones Finalizadas (H24).
 * La vista siempre consulta misiones en estado COMPLETADA y ordena por fecha de cierre.
 */
export const FILTROS_HISTORIAL_MISIONES_DEFECTO: Partial<FiltrosMisiones> = {
  busqueda: '',
  estado: 'COMPLETADA',
  tipoMision: 'TODOS',
  prioridad: '',
  delegacion: 'TODAS',
  fechaDesde: '',
  fechaHasta: '',
  ordenarPor: 'fechaCierre',
  orden: 'desc',
  page: 1,
  limit: 10,
};

export function useHistorialMisiones(
  userId: string = DEFAULT_ENCARGADO_ID,
  enabled: boolean = true
) {
  return useMisiones(userId, enabled, {
    initialLimit: FILTROS_HISTORIAL_MISIONES_DEFECTO.limit,
    filtrosIniciales: FILTROS_HISTORIAL_MISIONES_DEFECTO,
  });
}
