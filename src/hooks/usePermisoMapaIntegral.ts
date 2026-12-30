'use client';

import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';
import { PERMISO_MAPA_INTEGRAL } from '@/types/mapaIntegral';

export interface EstadoPermisoMapaIntegral {
  cargandoSesion: boolean;
  tienePermiso: boolean;
  rolUsuario: string;
}

/**
 * Evalúa estrictamente el permiso RBAC `geolocalizacion:mapa:leer` (CA-7).
 *
 * Aplica política Fail-Closed:
 * - Mientras la sesión real o simulada está hidratándose, deniega el acceso.
 * - Nunca valida por nombre o código de rol hardcodeado.
 */
export function usePermisoMapaIntegral(): EstadoPermisoMapaIntegral {
  const auth = useContext(AuthContext);
  const session = useContext(SimulatedSessionContext);

  const cargandoSesion = Boolean(
    auth?.cargando ||
      session?.cargandoPermisos ||
      (session && !session.isMounted)
  );

  if (cargandoSesion) {
    return {
      cargandoSesion: true,
      tienePermiso: false,
      rolUsuario: auth?.usuario?.rolNombre ?? session?.usuarioActivo?.rol ?? 'Usuario',
    };
  }

  if (auth?.estaAutenticado && auth.usuario) {
    return {
      cargandoSesion: false,
      tienePermiso: auth.tienePermiso(PERMISO_MAPA_INTEGRAL),
      rolUsuario: auth.usuario.rolNombre || 'Usuario',
    };
  }

  if (session?.isMounted && session.usuarioActivo) {
    return {
      cargandoSesion: false,
      tienePermiso: session.hasPermission(PERMISO_MAPA_INTEGRAL),
      rolUsuario: session.usuarioActivo.rol || 'Usuario',
    };
  }

  return {
    cargandoSesion: false,
    tienePermiso: false,
    rolUsuario: 'Usuario',
  };
}

