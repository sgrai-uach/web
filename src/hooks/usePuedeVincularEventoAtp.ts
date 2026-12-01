'use client';

import { usePermisoEventoAtp } from './usePermisoEventoAtp';

/**
 * Hook para evaluar si el usuario activo cuenta con el permiso institucional
 * `eventos_atp:vincular` (H60).
 *
 * Aplica política Fail-Closed: mientras la sesión o los permisos no estén
 * resueltos, o cuando no existe contexto de sesión, el acceso se deniega.
 * Considera la sesión real (`AuthContext`) y la sesión simulada
 * (`SimulatedSessionContext`) de los despliegues de demostración.
 */
export function usePuedeVincularEventoAtp(): boolean {
  return usePermisoEventoAtp('eventos_atp:vincular');
}
