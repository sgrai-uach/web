'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { type UsuarioSimulado } from '@/config/usuariosSimulados';
import type { UsuarioActivoDetalle } from '@/types/seguridad';
import { AuthContext } from '@/context/AuthContext';

const UNAUTHENTICATED_GUEST: UsuarioSimulado = {
  id: '',
  nombre: 'Sin sesión',
  email: '',
  rut: '',
  rol: 'Invitado',
  esAdmin: false,
};

export interface SimulatedSessionContextValue {
  usuarioActivo: UsuarioSimulado;
  setUsuarioActivo: (usuario: UsuarioSimulado) => void;
  cambiarUsuarioPorId: (id: string) => void;
  usuariosDisponibles: UsuarioSimulado[];
  permisos: Set<string>;
  cargandoPermisos: boolean;
  refrescarPermisos: () => Promise<void>;
  hasPermission: (codigo: string) => boolean;
  hasAnyPermission: (codigos: string[]) => boolean;
  usuarioDetalleServidor: UsuarioActivoDetalle | null;
  isMounted: boolean;
}

export const SimulatedSessionContext = createContext<SimulatedSessionContextValue | null>(null);

/**
 * Proveedor de compatibilidad para vistas que consumen `useSimulatedSession`.
 * Deriva estrictamente de la sesión real autenticada en `AuthContext` (cero fallback a Admin).
 */
export function SimulatedSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMounted, setIsMounted] = useState(false);
  const [cargandoPermisos, setCargandoPermisos] = useState(false);
  const auth = useContext(AuthContext);

  useEffect(() => {
    queueMicrotask(() => {
      setIsMounted(true);
    });
  }, []);

  const usuarioActivo = useMemo<UsuarioSimulado>(() => {
    if (auth && auth.estaAutenticado && auth.usuario) {
      return {
        id: auth.usuario.id,
        nombre: auth.usuario.nombre,
        email: auth.usuario.email,
        rut: auth.usuario.rut,
        rol: auth.usuario.rolNombre,
        esAdmin: auth.tienePermiso('seguridad:roles:gestionar'),
      };
    }
    return UNAUTHENTICATED_GUEST;
  }, [auth]);

  const permisos = useMemo<Set<string>>(() => {
    if (auth && auth.estaAutenticado && auth.usuario) {
      return new Set(auth.usuario.permisos);
    }
    return new Set<string>();
  }, [auth]);

  const setUsuarioActivo = useCallback((_nuevoUsuario: UsuarioSimulado) => {
    // Suplantación deshabilitada por seguridad (PCG-03 / H-02)
  }, []);

  const cambiarUsuarioPorId = useCallback((_id: string) => {
    // Suplantación deshabilitada por seguridad (PCG-03 / H-02)
  }, []);

  const refrescarPermisos = useCallback(async () => {
    if (!auth?.estaAutenticado) return;
    setCargandoPermisos(true);
    try {
      await auth.refrescarPerfil();
    } finally {
      setCargandoPermisos(false);
    }
  }, [auth]);

  const hasPermission = useCallback(
    (codigo: string): boolean => permisos.has(codigo),
    [permisos]
  );

  const hasAnyPermission = useCallback(
    (codigos: string[]): boolean => codigos.some((c) => permisos.has(c)),
    [permisos]
  );

  const contextValue = useMemo<SimulatedSessionContextValue>(
    () => ({
      usuarioActivo,
      setUsuarioActivo,
      cambiarUsuarioPorId,
      usuariosDisponibles: [],
      permisos,
      cargandoPermisos: cargandoPermisos || Boolean(auth?.cargando),
      refrescarPermisos,
      hasPermission,
      hasAnyPermission,
      usuarioDetalleServidor: null,
      isMounted,
    }),
    [
      usuarioActivo,
      setUsuarioActivo,
      cambiarUsuarioPorId,
      permisos,
      cargandoPermisos,
      auth?.cargando,
      refrescarPermisos,
      hasPermission,
      hasAnyPermission,
      isMounted,
    ]
  );

  return (
    <SimulatedSessionContext.Provider value={contextValue}>
      {children}
    </SimulatedSessionContext.Provider>
  );
}

export function useSimulatedSession() {
  const context = useContext(SimulatedSessionContext);
  if (!context) {
    throw new Error(
      'useSimulatedSession debe ser utilizado dentro de un <SimulatedSessionProvider>'
    );
  }
  return context;
}
