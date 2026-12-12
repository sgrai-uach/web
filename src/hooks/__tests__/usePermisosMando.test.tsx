import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { usePuedeLeerMisiones, usePuedeLeerTelemetria } from '../usePermisosMando';

function crearWrapperAuth(overrides: Partial<AuthContextValue>) {
  const value: AuthContextValue = {
    usuario: null,
    token: null,
    estaAutenticado: false,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: () => false,
    tieneAlgunPermiso: () => false,
    refrescarPerfil: vi.fn(),
    ...overrides,
  };

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
  };
}

describe('usePuedeLeerTelemetria (HU-70)', () => {
  it('autoriza al perfil con permiso misiones:leer (Encargado / Supervisor)', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-sup',
        rut: '11.111.111-1',
        nombre: 'Supervisor',
        email: 'sup@valdivia.cl',
        rolId: 'r-sup',
        rolNombre: 'Supervisor',
        rolCodigo: 'SUPERVISOR',
        delegacionId: null,
        delegacionNombre: null,
        permisos: ['misiones:leer'],
      },
      tienePermiso: (p) => p === 'misiones:leer',
    });

    const { result } = renderHook(() => usePuedeLeerTelemetria(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('autoriza al perfil con permiso geolocalizacion:mapa:leer (HU-49)', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-mapa',
        rut: '44.444.444-4',
        nombre: 'Supervisor Mapa',
        email: 'supervisor@valdivia.cl',
        rolId: 'r-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        delegacionId: null,
        delegacionNombre: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
      tienePermiso: (p) => p === 'geolocalizacion:mapa:leer',
    });

    const { result } = renderHook(() => usePuedeLeerTelemetria(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('autoriza al perfil ADMIN independientemente de la lista explícita de permisos', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-admin',
        rut: '22.222.222-2',
        nombre: 'Administrador',
        email: 'admin@valdivia.cl',
        rolId: 'r-admin',
        rolNombre: 'Administrador',
        rolCodigo: 'ADMIN',
        delegacionId: null,
        delegacionNombre: null,
        permisos: [],
      },
      tienePermiso: () => false,
    });

    const { result } = renderHook(() => usePuedeLeerTelemetria(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('deniega el acceso si el rol autenticado no posee misiones:leer ni es ADMIN', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-cc',
        rut: '33.333.333-3',
        nombre: 'Operador Call Center',
        email: 'cc@valdivia.cl',
        rolId: 'r-cc',
        rolNombre: 'Call Center',
        rolCodigo: 'CALL_CENTER',
        delegacionId: null,
        delegacionNombre: null,
        permisos: ['incidentes:avisos:leer'],
      },
      tienePermiso: (p) => p === 'incidentes:avisos:leer',
    });

    const { result } = renderHook(() => usePuedeLeerTelemetria(), { wrapper });
    expect(result.current).toBe(false);
  });
});

describe('usePuedeLeerMisiones (H24)', () => {
  it('autoriza al Encargado con permiso misiones:leer', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-enc',
        rut: '11.111.111-1',
        nombre: 'Encargado',
        email: 'encargado@valdivia.cl',
        rolId: 'r-enc',
        rolNombre: 'Encargado',
        rolCodigo: 'ENCARGADO',
        delegacionId: null,
        delegacionNombre: null,
        permisos: ['misiones:leer'],
      },
      tienePermiso: (p) => p === 'misiones:leer',
    });

    const { result } = renderHook(() => usePuedeLeerMisiones(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('autoriza al Administrador aunque no tenga el permiso explícito', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-admin',
        rut: '22.222.222-2',
        nombre: 'Administrador',
        email: 'admin@valdivia.cl',
        rolId: 'r-admin',
        rolNombre: 'Administrador',
        rolCodigo: 'ADMIN',
        delegacionId: null,
        delegacionNombre: null,
        permisos: [],
      },
      tienePermiso: () => false,
    });

    const { result } = renderHook(() => usePuedeLeerMisiones(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('deniega el acceso a un perfil sin misiones:leer', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-cc',
        rut: '33.333.333-3',
        nombre: 'Operador Call Center',
        email: 'cc@valdivia.cl',
        rolId: 'r-cc',
        rolNombre: 'Call Center',
        rolCodigo: 'CALL_CENTER',
        delegacionId: null,
        delegacionNombre: null,
        permisos: ['incidentes:avisos:leer'],
      },
      tienePermiso: (p) => p === 'incidentes:avisos:leer',
    });

    const { result } = renderHook(() => usePuedeLeerMisiones(), { wrapper });
    expect(result.current).toBe(false);
  });
});

