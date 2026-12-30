'use client';

import { usePermisoEventoAtp } from './usePermisoEventoAtp';

/**
 * Hook para evaluar si el usuario activo puede dar de baja lógicamente un
 * Evento ATP (H63).
 *
 * Aplica política Fail-Closed: mientras la sesión o los permisos no estén
 * resueltos, o cuando no existe contexto de sesión, el acceso se deniega.
 * El rol Administrador pasa automáticamente; el resto de los perfiles requiere
 * el permiso explícito `eventos_atp:eliminar`.
 */
export function usePuedeEliminarEventoAtp(): boolean {
  return usePermisoEventoAtp('eventos_atp:eliminar');
}
