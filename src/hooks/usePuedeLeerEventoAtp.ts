'use client';

import { useAlgunPermisoEventoAtp } from './usePermisoEventoAtp';

/**
 * Hook para evaluar si el usuario activo puede consultar Eventos ATP (H62).
 *
 * Acepta `eventos_atp:leer` o `eventos_atp:vincular`, este último por
 * compatibilidad con los selectores y paneles del contrato H60. El rol
 * Administrador pasa automáticamente. Aplica política Fail-Closed.
 */
export function usePuedeLeerEventoAtp(): boolean {
  return useAlgunPermisoEventoAtp([
    'eventos_atp:leer',
    'eventos_atp:vincular',
  ]);
}
