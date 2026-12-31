import React from 'react';
import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { renderHook } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import {
  SimulatedSessionContext,
  type SimulatedSessionContextValue,
} from '@/context/SimulatedSessionContext';
import { usePuedeEditarEventoAtp } from '../usePuedeEditarEventoAtp';
import type { UsuarioSimulado } from '@/config/usuariosSimulados';

const usuarioAdministrador: UsuarioSimulado = {
  id: '00000000-0000-4000-8000-000000000001',
  nombre: 'Administrador General',
  email: 'admin@valdivia.cl',
  rut: '11.111.111-1',
  rol: 'Administrador',
  esAdmin: true,
};

const usuarioEncargado: UsuarioSimulado = {
  id: '00000000-0000-4000-8000-000000000003',
  nombre: 'Encargado Territorial',
  email: 'encargado@valdivia.cl',
  rut: '33.333.333-3',
  rol: 'Encargado',
  esAdmin: false,
};

const usuarioInformante: UsuarioSimulado = {
  id: '00000000-0000-4000-8000-000000000005',
  nombre: 'Ciudadano Informante',
  email: 'informante@correo.cl',
  rut: '55.555.555-5',
  rol: 'Informante',
  esAdmin: false,
};

function crearSesion(
  overrides: Partial<SimulatedSessionContextValue> = {}
): SimulatedSessionContextValue {
  return {
    usuarioActivo: usuarioInformante,
    setUsuarioActivo: () => undefined,
    cambiarUsuarioPorId: () => undefined,
    usuariosDisponibles: [],
    permisos: new Set<string>(),
    cargandoPermisos: false,
    refrescarPermisos: async () => undefined,
    hasPermission: () => false,
    hasAnyPermission: () => false,
    usuarioDetalleServidor: null,
    isMounted: true,
    ...overrides,
  } as SimulatedSessionContextValue;
}

function crearAuth(
  overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
  return {
    usuario: null,
    token: null,
    estaAutenticado: false,
    cargando: false,
    login: async () => {
      throw new Error('no implementado');
    },
    logout: () => undefined,
    tienePermiso: () => false,
    tieneAlgunPermiso: () => false,
    refrescarPerfil: async () => undefined,
    ...overrides,
  } as AuthContextValue;
}

function renderizarHook(
  sesion: SimulatedSessionContextValue,
  auth: AuthContextValue = crearAuth()
) {
  return renderHook(() => usePuedeEditarEventoAtp(), {
    wrapper: ({ children }) => (
      <AuthContext.Provider value={auth}>
        <SimulatedSessionContext.Provider value={sesion}>
          {children}
        </SimulatedSessionContext.Provider>
      </AuthContext.Provider>
    ),
  });
}

describe('usePuedeEditarEventoAtp (H64)', () => {
  it('debe permitir la edición con rol Administrador', () => {
    const { result } = renderizarHook(
      crearSesion({ usuarioActivo: usuarioAdministrador })
    );

    expect(result.current).toBe(true);
  });

  it('debe permitir la edición con el permiso granular eventos_atp:editar sin ser administrador', () => {
    const { result } = renderizarHook(
      crearSesion({
        usuarioActivo: usuarioEncargado,
        permisos: new Set(['eventos_atp:editar']),
        hasPermission: (codigo: string) => codigo === 'eventos_atp:editar',
      })
    );

    expect(result.current).toBe(true);
  });

  it('debe denegar el acceso a un usuario sin el permiso eventos_atp:editar aunque tenga otros permisos ATP', () => {
    const { result } = renderizarHook(
      crearSesion({
        usuarioActivo: usuarioEncargado,
        permisos: new Set(['eventos_atp:leer', 'eventos_atp:vincular']),
        hasPermission: (codigo: string) =>
          ['eventos_atp:leer', 'eventos_atp:vincular'].includes(codigo),
      })
    );

    expect(result.current).toBe(false);
  });

  it('debe denegar el acceso mientras la sesión no está montada', () => {
    const { result } = renderizarHook(
      crearSesion({
        usuarioActivo: usuarioAdministrador,
        isMounted: false,
      })
    );

    expect(result.current).toBe(false);
  });

  it('debe denegar el acceso mientras la sesión real o los permisos están cargando', () => {
    const conAuthCargando = renderizarHook(
      crearSesion({ usuarioActivo: usuarioAdministrador }),
      crearAuth({ cargando: true })
    );
    expect(conAuthCargando.result.current).toBe(false);

    const conPermisosCargando = renderizarHook(
      crearSesion({
        usuarioActivo: usuarioAdministrador,
        cargandoPermisos: true,
      })
    );
    expect(conPermisosCargando.result.current).toBe(false);
  });

  it('debe permitir con sesión real ADMIN solo cuando posee eventos_atp:editar', () => {
    const conRolAdmin = renderizarHook(
      crearSesion(),
      crearAuth({
        estaAutenticado: true,
        usuario: {
          id: '00000000-0000-4000-8000-000000000001',
          rut: '11.111.111-1',
          nombre: 'Administrador General',
          email: 'admin@valdivia.cl',
          rolId: '20000000-0000-4000-8000-000000000001',
          rolNombre: 'Administrador',
          rolCodigo: 'ADMIN',
          cuadranteId: null,
          cuadranteNombre: null,
          permisos: ['eventos_atp:editar'],
        },
        tienePermiso: (codigo: string) => codigo === 'eventos_atp:editar',
      })
    );
    expect(conRolAdmin.result.current).toBe(true);

    const conPermisoGranular = renderizarHook(
      crearSesion(),
      crearAuth({
        estaAutenticado: true,
        usuario: {
          id: '00000000-0000-4000-8000-000000000003',
          rut: '33.333.333-3',
          nombre: 'Encargado Territorial',
          email: 'encargado@valdivia.cl',
          rolId: '20000000-0000-4000-8000-000000000003',
          rolNombre: 'Encargado',
          rolCodigo: 'ENCARGADO',
          cuadranteId: null,
          cuadranteNombre: null,
          permisos: ['eventos_atp:editar'],
        },
        tienePermiso: (codigo: string) => codigo === 'eventos_atp:editar',
      })
    );
    expect(conPermisoGranular.result.current).toBe(true);
  });

  it('debe denegar con sesión real sin el permiso eventos_atp:editar', () => {
    const { result } = renderizarHook(
      crearSesion(),
      crearAuth({
        estaAutenticado: true,
        usuario: {
          id: '00000000-0000-4000-8000-000000000003',
          rut: '33.333.333-3',
          nombre: 'Encargado Territorial',
          email: 'encargado@valdivia.cl',
          rolId: '20000000-0000-4000-8000-000000000003',
          rolNombre: 'Encargado',
          rolCodigo: 'ENCARGADO',
          cuadranteId: null,
          cuadranteNombre: null,
          permisos: ['eventos_atp:leer'],
        },
        tienePermiso: (codigo: string) => codigo === 'eventos_atp:leer',
      })
    );

    expect(result.current).toBe(false);
  });

  it('debe denegar el acceso fuera de los proveedores de sesión', () => {
    const { result } = renderHook(() => usePuedeEditarEventoAtp());

    expect(result.current).toBe(false);
  });
});
