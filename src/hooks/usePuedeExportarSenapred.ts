'use client';

import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';

/**
 * Evalúa si el usuario activo puede acceder y exportar el Informe Alfa 37G SENAPRED (H46),
 * habilitando explícitamente al perfil Administrador (`ADMIN`) y a quienes posean el permiso
 * `reportes:senapred:exportar`, aplicando política estrictamente Fail-Closed.
 */
export function usePuedeExportarSenapred(): boolean {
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
      auth.tienePermiso('reportes:senapred:exportar')
    );
  }

  if (!session?.isMounted || !session.usuarioActivo) {
    return false;
  }

  return (
    session.usuarioActivo.rol === 'Administrador' ||
    Boolean(session.usuarioActivo.esAdmin) ||
    session.hasPermission('reportes:senapred:exportar')
  );
}
