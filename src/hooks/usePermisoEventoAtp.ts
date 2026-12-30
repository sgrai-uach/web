'use client';

import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';

export interface EstadoSesionEventoAtp {
  cargandoSesion: boolean;
  tieneSesion: boolean;
  userId?: string;
  rolUsuario: string;
}

/**
 * Evalúa el estado consolidado de la sesión (JWT real con prioridad sobre la
 * sesión simulada) aplicando política Fail-Closed durante carga o hidratación.
 */
export function useEstadoSesionEventoAtp(): EstadoSesionEventoAtp {
  const auth = useContext(AuthContext);
  const session = useContext(SimulatedSessionContext);

  const cargandoSesion = Boolean(
    auth?.cargando ||
      session?.cargandoPermisos ||
      (session && !session.isMounted)
  );

  const usuarioReal = auth?.usuario ?? null;
  const usuarioSimulado = session?.usuarioActivo ?? null;

  return {
    cargandoSesion,
    tieneSesion: Boolean(usuarioReal || usuarioSimulado),
    userId: usuarioReal?.id ?? usuarioSimulado?.id,
    rolUsuario: usuarioReal?.rolNombre ?? usuarioSimulado?.rol ?? 'Usuario',
  };
}

/**
 * Evalúa un permiso granular del módulo Eventos ATP (`eventos_atp:leer`,
 * `eventos_atp:vincular` o `eventos_atp:crear`) con política Fail-Closed.
 */
export function usePermisoEventoAtp(permiso: string): boolean {
  return useAlgunPermisoEventoAtp([permiso]);
}

/**
 * Evalúa si el usuario activo posee al menos uno de los permisos indicados,
 * manteniendo la política Fail-Closed y el bypass del rol Administrador.
 */
export function useAlgunPermisoEventoAtp(permisos: string[]): boolean {
  const auth = useContext(AuthContext);
  const session = useContext(SimulatedSessionContext);

  if (auth?.cargando || session?.cargandoPermisos) {
    return false;
  }

  if (session && !session.isMounted) {
    return false;
  }

  if (auth?.usuario) {
    return (
      auth.usuario.rolCodigo === 'ADMIN' ||
      auth.usuario.rolCodigo === 'ADMINISTRADOR' ||
      permisos.some((permiso) => auth.tienePermiso(permiso))
    );
  }

  if (!session?.isMounted || !session.usuarioActivo) {
    return false;
  }

  return (
    session.usuarioActivo.rol === 'Administrador' ||
    Boolean(session.usuarioActivo.esAdmin) ||
    permisos.some((permiso) => session.hasPermission(permiso))
  );
}
