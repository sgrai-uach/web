'use client';

import { usePermisoEventoAtp } from './usePermisoEventoAtp';

/**
 * Evalúa si el usuario activo cuenta con el permiso institucional
 * `eventos_atp:editar` (H64).
 *
 * Aplica política Fail-Closed: mientras la sesión o los permisos no estén
 * resueltos, o cuando no existe contexto de sesión, el acceso se deniega.
 * El rol Administrador pasa automáticamente según `usePermisoEventoAtp`.
 */
export function usePuedeEditarEventoAtp(): boolean {
  return usePermisoEventoAtp('eventos_atp:editar');
}
