import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import MapaIntegralSupervisorClient from '../MapaIntegralSupervisorClient';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';

const { mockUseMapaIntegralSupervisor } = vi.hoisted(() => ({
  mockUseMapaIntegralSupervisor: vi.fn(),
}));

vi.mock('@/hooks/useMapaIntegralSupervisor', () => ({
  useMapaIntegralSupervisor: (opts: unknown) => mockUseMapaIntegralSupervisor(opts),
}));

vi.mock('@/components/mando/MapaOperativoMando', () => ({
  __esModule: true,
  default: (props: { readOnly?: boolean; modoIntegral?: boolean }) => (
    <div
      data-testid="mapa-integral-supervisor-render"
      data-readonly={String(Boolean(props.readOnly))}
      data-modo-integral={String(Boolean(props.modoIntegral))}
    />
  ),
}));

function crearAuthContext(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  const usuario = overrides.usuario ?? null;
  return {
    usuario,
    token: usuario ? 'jwt-test' : null,
    estaAutenticado: Boolean(usuario),
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (p) => Boolean(usuario?.permisos.includes(p)),
    tieneAlgunPermiso: (ps) => ps.some((p) => Boolean(usuario?.permisos.includes(p))),
    refrescarPerfil: vi.fn(),
    ...overrides,
  };
}

describe('MapaIntegralSupervisorClient — Control de Acceso RBAC (HU-49 CA-7)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseMapaIntegralSupervisor.mockReturnValue({
      incidentes: [],
      puntosCriticos: [],
      recursos: [],
      unidadesTerreno: [],
      limitesDelegaciones: [],
      delegacionesCatalogo: [],
      cargandoInicial: false,
      recargando: false,
      esForbidden: false,
      erroresPorCapa: {},
      truncadoPorCapa: {},
      estadoConexion: 'en_vivo',
      ultimaActualizacion: null,
      refrescarTodo: vi.fn(),
    });
  });

  it('autoriza el acceso exclusivamente por permiso geolocalizacion:mapa:leer aunque el rol no sea SUPERVISOR', () => {
    const auth = crearAuthContext({
      usuario: {
        id: 'u-custom',
        rut: '12.345.678-9',
        nombre: 'Analista Territorial',
        email: 'analista@valdivia.cl',
        rolId: 'rol-custom',
        rolNombre: 'Analista Externo',
        rolCodigo: 'ANALISTA_TERRITORIAL',
        delegacionId: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    expect(mockUseMapaIntegralSupervisor).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: true })
    );
    const mapa = screen.getByTestId('mapa-integral-supervisor-render');
    expect(mapa).toHaveAttribute('data-readonly', 'true');
    expect(mapa).toHaveAttribute('data-modo-integral', 'true');
  });

  it('bloquea el acceso con AccesoDenegadoState si rol SUPERVISOR carece del permiso geolocalizacion:mapa:leer', () => {
    const auth = crearAuthContext({
      usuario: {
        id: 'u-sup-sin-permiso',
        rut: '44.444.444-4',
        nombre: 'Supervisor Sin Mapa',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        delegacionId: null,
        permisos: ['recursos:leer', 'misiones:leer'],
      },
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    expect(mockUseMapaIntegralSupervisor).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false })
    );
    expect(screen.queryByTestId('mapa-integral-supervisor-render')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/Permisos insuficientes/i);
    expect(screen.getByRole('alert')).toHaveTextContent(/Visualización del Mapa Cartográfico Integral/i);
  });

  it('aplica política Fail-Closed mientras la sesión está cargando', () => {
    const auth = crearAuthContext({
      cargando: true,
      estaAutenticado: false,
      usuario: null,
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    expect(mockUseMapaIntegralSupervisor).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false })
    );
    expect(screen.getByRole('status')).toHaveTextContent(/Validando privilegios/i);
  });
});

