'use client';

import { usePermisoEventoAtp } from './usePermisoEventoAtp';

/**
 * Evalúa con política Fail-Closed si el usuario activo puede listar/supervisar
 * eventos de prevención (`prevencion:eventos:leer`).
 */
export function usePuedeLeerPrevencion(): boolean {
  return usePermisoEventoAtp('prevencion:eventos:leer');
}

/**
 * Evalúa con política Fail-Closed si el usuario activo puede crear o editar
 * eventos de prevención (`prevencion:eventos:crear`).
 */
export function usePuedeEditarPrevencion(): boolean {
  return usePermisoEventoAtp('prevencion:eventos:crear');
}
