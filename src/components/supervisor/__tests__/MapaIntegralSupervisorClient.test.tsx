import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MapaIntegralSupervisorClient from '../MapaIntegralSupervisorClient';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';

const {
  mockUseMapaIntegralSupervisor,
  mockReplace,
  mockUseSearchParams,
  mockListarEventosAtp,
} = vi.hoisted(() => ({
  mockUseMapaIntegralSupervisor: vi.fn(),
  mockReplace: vi.fn(),
  mockUseSearchParams: vi.fn(),
  mockListarEventosAtp: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: vi.fn() }),
  usePathname: () => '/gestion/supervisor/mapa',
  useSearchParams: () => mockUseSearchParams(),
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    cuadrantes: [
      {
        id: '30000000-0000-4000-8000-000000000001',
        codigo: 'CUA_NORTE',
        nombre: 'Cuadrante Norte',
      },
    ],
    resolverNombre: (id: string) =>
      id === '30000000-0000-4000-8000-000000000001'
        ? 'Cuadrante Norte'
        : undefined,
  }),
}));

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: (...args: unknown[]) => mockListarEventosAtp(...args),
}));

vi.mock('@/hooks/useMapaIntegralSupervisor', () => ({
  useMapaIntegralSupervisor: (opts: unknown) => mockUseMapaIntegralSupervisor(opts),
}));

vi.mock('@/components/mando/MapaOperativoMando', () => ({
  __esModule: true,
  default: (props: {
    readOnly?: boolean;
    modoIntegral?: boolean;
    puntoEnfocado?: { latitud: number; longitud: number; etiqueta?: string } | null;
  }) => (
    <div
      data-testid="mapa-integral-supervisor-render"
      data-readonly={String(Boolean(props.readOnly))}
      data-modo-integral={String(Boolean(props.modoIntegral))}
      data-punto-enfocado={props.puntoEnfocado ? JSON.stringify(props.puntoEnfocado) : ''}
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
    mockUseSearchParams.mockReturnValue(new URLSearchParams());
    mockListarEventosAtp.mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-001',
          nombre: 'Sistema Frontal Invierno',
        },
      ],
    });
    mockUseMapaIntegralSupervisor.mockReturnValue({
      incidentes: [],
      puntosCriticos: [],
      recursos: [],
      unidadesTerreno: [],
      limitesCuadrantes: [],
      cuadrantesCatalogo: [],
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

  it('autoriza el acceso exclusivamente por permiso geolocalizacion:mapa:leer aunque el rol no sea SUPERVISOR', async () => {
    const auth = crearAuthContext({
      usuario: {
        id: 'u-custom',
        rut: '12.345.678-9',
        nombre: 'Analista Territorial',
        email: 'analista@valdivia.cl',
        rolId: 'rol-custom',
        rolNombre: 'Analista Externo',
        rolCodigo: 'ANALISTA_TERRITORIAL',
        cuadranteId: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    await waitFor(() => {
      expect(mockListarEventosAtp).toHaveBeenCalled();
    });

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
        cuadranteId: null,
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

  it('BUG-H51-WEB-01: lee los 6 filtros H51 desde URLSearchParams, permite limpiar filtros y muestra EmptyState sin resultados', async () => {
    mockUseSearchParams.mockReturnValue(
      new URLSearchParams(
        'cuadranteId=30000000-0000-4000-8000-000000000001&estado=EN_ATENCION&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=50000000-0000-4000-8000-000000000001&busqueda=Picarte'
      )
    );

    const auth = crearAuthContext({
      usuario: {
        id: 'u-sup',
        rut: '44.444.444-4',
        nombre: 'Supervisor Estratégico',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    await waitFor(() => {
      expect(
        screen.getAllByText(/ATP-2026-001 · Sistema Frontal Invierno/).length
      ).toBeGreaterThanOrEqual(1);
    });

    expect(mockUseMapaIntegralSupervisor).toHaveBeenCalledWith({
      enabled: true,
      cuadranteId: '30000000-0000-4000-8000-000000000001',
      estado: 'EN_ATENCION',
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      busqueda: 'Picarte',
    });

    expect(screen.getByText('Sin elementos cartográficos coincidentes')).toBeInTheDocument();
    const botonesLimpiar = screen.getAllByRole('button', { name: /Limpiar Filtros/i });
    fireEvent.click(botonesLimpiar[0]);
    expect(mockReplace).toHaveBeenCalledWith('/gestion/supervisor/mapa', { scroll: false });
  });

  it('BUG-H51-WEB-01: bloquea consultas cartográficas (enabled: false) si el rango de fechas es inválido', async () => {
    mockUseSearchParams.mockReturnValue(
      new URLSearchParams('fechaDesde=2026-11-10&fechaHasta=2026-11-01')
    );

    const auth = crearAuthContext({
      usuario: {
        id: 'u-sup',
        rut: '44.444.444-4',
        nombre: 'Supervisor Estratégico',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/no puede ser posterior/i);
    });

    expect(mockUseMapaIntegralSupervisor).toHaveBeenCalledWith(
      expect.objectContaining({
        enabled: false,
        fechaDesde: '2026-11-10',
        fechaHasta: '2026-11-01',
      })
    );
  });

  it('BUG-H51-WEB-08: muestra InlineNotice informativo no bloqueante si hay 0 incidentes coincidentes pero otras capas tienen elementos', async () => {
    mockUseSearchParams.mockReturnValue(
      new URLSearchParams('estado=EN_ATENCION&busqueda=Inexistente')
    );

    mockUseMapaIntegralSupervisor.mockReturnValue({
      incidentes: [],
      puntosCriticos: [
        {
          id: 'pc-1',
          codigo: 'PC-01',
          nombre: 'Punto Crítico 1',
          latitud: -39.81,
          longitud: -73.24,
          prioridadRiesgo: 'ALTA',
          cuadranteNombre: 'Norte',
          misionesActivas: 0,
        },
      ],
      recursos: [],
      limitesCuadrantes: [],
      unidadesTerreno: [],
      cuadrantesCatalogo: [],
      estadoConexion: 'en_vivo',
      cargandoInicial: false,
      recargando: false,
      ultimaActualizacion: '2026-12-09T04:00:00.000Z',
      truncadoPorCapa: {},
      erroresPorCapa: {},
      refrescarTodo: vi.fn(),
    });

    const auth = crearAuthContext({
      usuario: {
        id: 'u-sup',
        rut: '44.444.444-4',
        nombre: 'Supervisor Estratégico',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    await waitFor(() => {
      expect(
        screen.getByText('Sin incidentes coincidentes con los filtros aplicados')
      ).toBeInTheDocument();
    });
    expect(screen.queryByText('Sin elementos cartográficos coincidentes')).not.toBeInTheDocument();
    expect(screen.getByTestId('mapa-integral-supervisor-render')).toBeInTheDocument();
  });

  it('reenvía puntoEnfocado al MapaOperativoMando cuando llegan lat, lng y etiqueta por query params', () => {
    mockUseSearchParams.mockReturnValue(
      new URLSearchParams('lat=-39.8456&lng=-73.2389&etiqueta=PC-ANG-01')
    );

    const auth = crearAuthContext({
      usuario: {
        id: 'u-sup',
        rut: '44.444.444-4',
        nombre: 'Supervisor Estratégico',
        email: 'supervisor@valdivia.cl',
        rolId: 'rol-sup',
        rolNombre: 'Supervisor Estratégico',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        permisos: ['geolocalizacion:mapa:leer'],
      },
    });

    render(
      <AuthContext.Provider value={auth}>
        <MapaIntegralSupervisorClient />
      </AuthContext.Provider>
    );

    const mapa = screen.getByTestId('mapa-integral-supervisor-render');
    expect(mapa).toHaveAttribute(
      'data-punto-enfocado',
      JSON.stringify({
        latitud: -39.8456,
        longitud: -73.2389,
        etiqueta: 'PC-ANG-01',
      })
    );
  });
});

