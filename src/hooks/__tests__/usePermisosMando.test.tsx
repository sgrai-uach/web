import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import {
  SimulatedSessionContext,
  type SimulatedSessionContextValue,
} from '@/context/SimulatedSessionContext';
import {
  usePuedeLeerMisiones,
  usePuedeLeerTelemetria,
  usePuedeResolverIncidente,
} from '../usePermisosMando';
import type { UsuarioSimulado } from '@/config/usuariosSimulados';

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
        cuadranteId: null,
        cuadranteNombre: null,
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
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
      tienePermiso: (p) => p === 'geolocalizacion:mapa:leer',
    });

    const { result } = renderHook(() => usePuedeLeerTelemetria(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('autoriza al perfil ADMIN cuando posee misiones:leer en permisos[]', () => {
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
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['misiones:leer'],
      },
      tienePermiso: (p) => p === 'misiones:leer',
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
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['incidentes:avisos:leer'],
      },
      tienePermiso: (p) => p === 'incidentes:avisos:leer',
    });

    const { result } = renderHook(() => usePuedeLeerTelemetria(), { wrapper });
    expect(result.current).toBe(false);
  });
});

const usuarioAdminSimulado: UsuarioSimulado = {
  id: 'sim-admin',
  nombre: 'Administrador General',
  email: 'admin@valdivia.cl',
  rut: '11.111.111-1',
  rol: 'Administrador',
  esAdmin: true,
};

function crearSesionSimulada(
  overrides: Partial<SimulatedSessionContextValue> = {}
): SimulatedSessionContextValue {
  return {
    usuarioActivo: usuarioAdminSimulado,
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

function crearWrapperCompleto(
  authOverrides: Partial<AuthContextValue>,
  simulated: SimulatedSessionContextValue | null
) {
  const authValue: AuthContextValue = {
    usuario: null,
    token: null,
    estaAutenticado: false,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: () => false,
    tieneAlgunPermiso: () => false,
    refrescarPerfil: vi.fn(),
    ...authOverrides,
  };

  return function Wrapper({ children }: { children: React.ReactNode }) {
    const contenido = simulated ? (
      <SimulatedSessionContext.Provider value={simulated}>
        {children}
      </SimulatedSessionContext.Provider>
    ) : (
      children
    );
    return <AuthContext.Provider value={authValue}>{contenido}</AuthContext.Provider>;
  };
}

describe('usePuedeResolverIncidente (HU-86) RBAC Fail-Closed', () => {
  it('autoriza a ADMIN autenticado cuando posee incidentes:kanban', () => {
    const wrapper = crearWrapperCompleto(
      {
        estaAutenticado: true,
        token: 'jwt',
        usuario: {
          id: 'u-admin',
          rut: '22.222.222-2',
          nombre: 'Administradora',
          email: 'admin@valdivia.cl',
          rolId: 'r-admin',
          rolNombre: 'Administrador',
          rolCodigo: 'ADMIN',
          cuadranteId: null,
          cuadranteNombre: null,
          permisos: ['incidentes:kanban'],
        },
        tienePermiso: (p) => p === 'incidentes:kanban',
      },
      null
    );

    const { result } = renderHook(() => usePuedeResolverIncidente(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('deniega a ADMIN autenticado si no posee incidentes:kanban', () => {
    const wrapper = crearWrapperCompleto(
      {
        estaAutenticado: true,
        token: 'jwt',
        usuario: {
          id: 'u-admin2',
          rut: '22.222.222-3',
          nombre: 'Administrador',
          email: 'admin2@valdivia.cl',
          rolId: 'r-admin',
          rolNombre: 'Administrador',
          rolCodigo: 'ADMIN',
          cuadranteId: null,
          cuadranteNombre: null,
          permisos: [],
        },
        tienePermiso: () => false,
      },
      null
    );

    const { result } = renderHook(() => usePuedeResolverIncidente(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('autoriza a ENCARGADO con permiso incidentes:kanban', () => {
    const wrapper = crearWrapperCompleto(
      {
        estaAutenticado: true,
        token: 'jwt',
        usuario: {
          id: 'u-enc',
          rut: '33.333.333-3',
          nombre: 'Encargado',
          email: 'encargado@valdivia.cl',
          rolId: 'r-enc',
          rolNombre: 'Encargado',
          rolCodigo: 'ENCARGADO',
          cuadranteId: null,
          cuadranteNombre: null,
          permisos: ['incidentes:kanban'],
        },
        tienePermiso: (p) => p === 'incidentes:kanban',
      },
      null
    );

    const { result } = renderHook(() => usePuedeResolverIncidente(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('deniega sin sesión autenticada y sin sesión simulada', () => {
    const wrapper = crearWrapperCompleto(
      { estaAutenticado: false, cargando: false },
      null
    );

    const { result } = renderHook(() => usePuedeResolverIncidente(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('deniega durante la hidratación de la sesión simulada (isMounted: false)', () => {
    const wrapper = crearWrapperCompleto(
      { estaAutenticado: false, cargando: false },
      crearSesionSimulada({ isMounted: false })
    );

    const { result } = renderHook(() => usePuedeResolverIncidente(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('deniega mientras cargan permisos simulados', () => {
    const wrapper = crearWrapperCompleto(
      { estaAutenticado: false, cargando: false },
      crearSesionSimulada({ cargandoPermisos: true })
    );

    const { result } = renderHook(() => usePuedeResolverIncidente(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('deniega mientras AuthContext está cargando', () => {
    const wrapper = crearWrapperCompleto(
      { estaAutenticado: false, cargando: true },
      null
    );

    const { result } = renderHook(() => usePuedeResolverIncidente(), { wrapper });
    expect(result.current).toBe(false);
  });
});


describe('usePuedeLeerMisiones (H24)', () => {
  it('autoriza con misiones:leer y con rol Administrador', () => {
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
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['misiones:leer'],
      },
      tienePermiso: (p) => p === 'misiones:leer',
    });
    expect(renderHook(() => usePuedeLeerMisiones(), { wrapper }).result.current).toBe(true);

    const wrapperAdmin = crearWrapperAuth({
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
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: [],
      },
      tienePermiso: () => false,
    });
    expect(renderHook(() => usePuedeLeerMisiones(), { wrapper: wrapperAdmin }).result.current).toBe(false);
  });

  it('deniega a un perfil sin misiones:leer', () => {
    const wrapper = crearWrapperAuth({
      estaAutenticado: true,
      token: 'jwt',
      usuario: {
        id: 'u-cc',
        rut: '33.333.333-3',
        nombre: 'Call Center',
        email: 'cc@valdivia.cl',
        rolId: 'r-cc',
        rolNombre: 'Call Center',
        rolCodigo: 'CALL_CENTER',
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['incidentes:avisos:leer'],
      },
      tienePermiso: (p) => p === 'incidentes:avisos:leer',
    });
    expect(renderHook(() => usePuedeLeerMisiones(), { wrapper }).result.current).toBe(false);
  });
});
