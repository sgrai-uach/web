import React from 'react';
import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { renderHook } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import {
  SimulatedSessionContext,
  type SimulatedSessionContextValue,
} from '@/context/SimulatedSessionContext';
import { usePuedeEliminarEventoAtp } from '../usePuedeEliminarEventoAtp';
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

function crearSesion(
  overrides: Partial<SimulatedSessionContextValue> = {}
): SimulatedSessionContextValue {
  return {
    usuarioActivo: usuarioEncargado,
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
  return renderHook(() => usePuedeEliminarEventoAtp(), {
    wrapper: ({ children }) => (
      <AuthContext.Provider value={auth}>
        <SimulatedSessionContext.Provider value={sesion}>
          {children}
        </SimulatedSessionContext.Provider>
      </AuthContext.Provider>
    ),
  });
}

describe('usePuedeEliminarEventoAtp (H63)', () => {
  it('permite el acceso al rol Administrador', () => {
    const { result } = renderizarHook(
      crearSesion({ usuarioActivo: usuarioAdministrador })
    );

    expect(result.current).toBe(true);
  });

  it('permite el acceso con el permiso explícito eventos_atp:eliminar', () => {
    const { result } = renderizarHook(
      crearSesion({
        permisos: new Set(['eventos_atp:eliminar']),
        hasPermission: (codigo: string) => codigo === 'eventos_atp:eliminar',
      })
    );

    expect(result.current).toBe(true);
  });

  it('deniega el acceso sin rol ni permiso', () => {
    const { result } = renderizarHook(crearSesion());

    expect(result.current).toBe(false);
  });

  it('deniega durante la hidratación o mientras cargan los permisos', () => {
    const montando = renderizarHook(crearSesion({ isMounted: false }));
    expect(montando.result.current).toBe(false);

    const cargando = renderizarHook(
      crearSesion({ cargandoPermisos: true })
    );
    expect(cargando.result.current).toBe(false);
  });

  it('valida la sesión real de AuthContext', () => {
    const { result } = renderizarHook(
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
          delegacionId: null,
          delegacionNombre: null,
          permisos: ['eventos_atp:eliminar'],
        },
        tienePermiso: (codigo: string) => codigo === 'eventos_atp:eliminar',
      })
    );

    expect(result.current).toBe(true);
  });
});
