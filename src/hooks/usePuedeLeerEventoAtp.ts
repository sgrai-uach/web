'use client';

import { usePermisoEventoAtp } from './usePermisoEventoAtp';

/**
 * Hook para evaluar si el usuario activo cuenta con el permiso institucional
 * `eventos_atp:leer` (H62).
 *
 * Aplica política Fail-Closed: mientras la sesión o los permisos no estén
 * resueltos, o cuando no existe contexto de sesión, el acceso se deniega.
 * El rol Administrador pasa automáticamente según la política de
 * `usePermisoEventoAtp`.
 */
export function usePuedeLeerEventoAtp(): boolean {
  return usePermisoEventoAtp('eventos_atp:leer');
}
