'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  loginUsuario,
  obtenerUsuarioActivo,
  obtenerDetalleRol,
} from '@/services/seguridadService';
import { removeAuthCookie } from '@/lib/utils/cookieUtils';
import { limpiarAlmacenamientoNavegador } from '@/lib/api/client';
import { refreshSocketAuth } from '@/lib/socket/client';
import { clearTrazabilidadCache } from '@/lib/socket/trazabilidadStore';
import { obtenerNombreDelegacion } from '@/lib/utils/delegacionUtils';
import type {
  LoginRequest,
  UsuarioPerfilSesion,
  UsuarioActivoDetalle,
} from '@/types/seguridad';

export interface AuthContextValue {
  usuario: UsuarioPerfilSesion | null;
  token: string | null;
  estaAutenticado: boolean;
  cargando: boolean;
  login: (credenciales: LoginRequest) => Promise<UsuarioPerfilSesion>;
  logout: () => Promise<void> | void;
  tienePermiso: (codigo: string) => boolean;
  tieneAlgunPermiso: (codigos: string[]) => boolean;
  refrescarPerfil: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [usuario, setUsuario] = useState<UsuarioPerfilSesion | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);

  const sincronizarPermisosRol = useCallback(
    async (rolId: string, permisosActuales: string[]): Promise<string[]> => {
      if (!rolId) return permisosActuales;
      try {
        const rolDetalle = await obtenerDetalleRol(rolId);
        if (rolDetalle?.data?.permisos && Array.isArray(rolDetalle.data.permisos)) {
          return rolDetalle.data.permisos.map((p) => p.codigo);
        }
      } catch {
        // Mantener permisos actuales si no se puede consultar el detalle
      }
      return permisosActuales;
    },
    []
  );

  const mapDetalleAUsuarioPerfil = useCallback(
    (detalle: UsuarioActivoDetalle): UsuarioPerfilSesion => {
      const delegacionId = detalle.delegacionId || detalle.delegacion?.id || null;
      const delegacionNombre =
        detalle.delegacion?.nombre ||
        (delegacionId ? obtenerNombreDelegacion(delegacionId) : null);

      return {
        id: detalle.id,
        rut: detalle.rut,
        nombre: detalle.nombre,
        email: detalle.email,
        rolId: detalle.rol?.id || '',
        rolNombre: detalle.rol?.nombre || '',
        rolCodigo: detalle.rol?.codigo || '',
        delegacionId,
        delegacionNombre,
        permisos: Array.isArray(detalle.permisos)
          ? detalle.permisos
          : detalle.rol?.permisos || [],
      };
    },
    []
  );

  // Hidrata la sesión consultando /api/seguridad/usuario-activo usando la cookie HttpOnly
  useEffect(() => {
    let cancelado = false;
    void obtenerUsuarioActivo()
      .then(async (detalle) => {
        if (cancelado) return;
        setToken('cookie-session');
        const perfilBase = mapDetalleAUsuarioPerfil(detalle);
        const permisosReales = await sincronizarPermisosRol(
          perfilBase.rolId,
          perfilBase.permisos
        );
        if (cancelado) return;
        setUsuario({
          ...perfilBase,
          permisos: permisosReales,
        });
      })
      .catch(() => {
        if (cancelado) return;
        setToken(null);
        setUsuario(null);
      })
      .finally(() => {
        if (!cancelado) {
          setCargando(false);
        }
      });

    return () => {
      cancelado = true;
    };
  }, [mapDetalleAUsuarioPerfil, sincronizarPermisosRol]);

  const login = useCallback(
    async (credenciales: LoginRequest): Promise<UsuarioPerfilSesion> => {
      setCargando(true);
      try {
        const respuesta = await loginUsuario(credenciales);
        setToken('cookie-session');
        refreshSocketAuth('cookie-session');

        let usuarioFinal = respuesta.usuario;
        if (respuesta.usuario.rolId) {
          try {
            const permisosReales = await sincronizarPermisosRol(
              respuesta.usuario.rolId,
              respuesta.usuario.permisos
            );
            usuarioFinal = {
              ...respuesta.usuario,
              permisos: permisosReales,
            };
          } catch {
            // Mantener permisos originales de respuesta de login
          }
        }

        setUsuario(usuarioFinal);
        return usuarioFinal;
      } finally {
        setCargando(false);
      }
    },
    [sincronizarPermisosRol]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/seguridad/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Continuar limpieza local aunque falle la red
    }

    removeAuthCookie();
    refreshSocketAuth(null);
    clearTrazabilidadCache();
    limpiarAlmacenamientoNavegador();
    setToken(null);
    setUsuario(null);

    try {
      router.push('/login');
    } catch {
      if (typeof window !== 'undefined') {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = '/login';
      }
    }
  }, [router]);

  const refrescarPerfil = useCallback(async () => {
    try {
      const detalle = await obtenerUsuarioActivo();
      const perfilBase = mapDetalleAUsuarioPerfil(detalle);
      const permisosReales = await sincronizarPermisosRol(
        perfilBase.rolId,
        perfilBase.permisos
      );
      setUsuario({
        ...perfilBase,
        permisos: permisosReales,
      });
    } catch {
      // Interceptor maneja 401
    }
  }, [mapDetalleAUsuarioPerfil, sincronizarPermisosRol]);

  const tienePermiso = useCallback(
    (codigo: string): boolean => {
      if (!usuario) return false;
      return usuario.permisos.includes(codigo);
    },
    [usuario]
  );

  const tieneAlgunPermiso = useCallback(
    (codigos: string[]): boolean => {
      if (!usuario) return false;
      return codigos.some((c) => usuario.permisos.includes(c));
    },
    [usuario]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario,
      token,
      estaAutenticado: Boolean(usuario && token),
      cargando,
      login,
      logout,
      tienePermiso,
      tieneAlgunPermiso,
      refrescarPerfil,
    }),
    [
      usuario,
      token,
      cargando,
      login,
      logout,
      tienePermiso,
      tieneAlgunPermiso,
      refrescarPerfil,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un <AuthProvider>');
  }
  return context;
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext);
}
