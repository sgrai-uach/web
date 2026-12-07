'use client';

import { usePermisoEventoAtp } from './usePermisoEventoAtp';

/**
 * Hook para evaluar si el usuario activo puede registrar un Evento de Alerta
 * Temprana Preventiva (H61).
 *
 * Aplica política Fail-Closed: mientras la sesión o los permisos no estén
 * resueltos, o cuando no existe contexto de sesión, el acceso se deniega.
 * Se admiten tanto la sesión real (`AuthContext`) como la sesión simulada
 * (`SimulatedSessionContext`) de los despliegues de demostración.
 */
export function usePuedeCrearEventoAtp(): boolean {
  return usePermisoEventoAtp('eventos_atp:crear');
}
