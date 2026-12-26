import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EventosPrevencionView } from '../EventosPrevencionView';
import * as prevencionService from '@/services/prevencionService';
import * as catalogosService from '@/services/catalogosService';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { SimulatedSessionContext, type UsuarioSimulado } from '@/context/SimulatedSessionContext';
import { usePuedeAsignarMision } from '@/hooks/usePuedeAsignarMision';
import type { ListarEventosPrevencionResponse } from '@/types/evento-prevencion';

vi.mock('@/services/prevencionService', () => ({
  listarEventosPrevencion: vi.fn(),
  obtenerEventoPrevencion: vi.fn(),
  PrevencionServiceError: class PrevencionServiceError extends Error {
    statusCode?: number;
    constructor(message: string, options?: { statusCode?: number }) {
      super(message);
      this.statusCode = options?.statusCode;
    }
  },
}));

vi.mock('@/services/catalogosService', () => ({
  getCatalogos: vi.fn().mockResolvedValue({
    cuadrantes: [
      { id: 'del-1', codigo: 'NORTE', nombre: 'Norte' },
      { id: 'del-2', codigo: 'SUR', nombre: 'Sur' },
    ],
  }),
  CUADRANTES_FALLBACK: [
    { id: 'del-1', codigo: 'NORTE', nombre: 'Norte' },
    { id: 'del-2', codigo: 'SUR', nombre: 'Sur' },
  ],
}));

vi.mock('@/hooks/usePrevencionSocket', () => ({
  usePrevencionSocket: vi.fn(),
}));

vi.mock('@/hooks/usePuedeAsignarMision', () => ({
  usePuedeAsignarMision: vi.fn(() => true),
}));

vi.mock('@/components/maps/LocationPickerMap', () => ({
  default: () => <div data-testid="mock-location-picker-map" />,
}));

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/gestion/centro-incidentes'),
  useSearchParams: vi.fn(() => new URLSearchParams('')),
}));

interface RenderSesionOpts {
  authCargando?: boolean;
  isMounted?: boolean;
  cargandoPermisos?: boolean;
  permisos?: string[];
  esAdmin?: boolean;
  rol?: string;
}

function renderConSesion({
  authCargando = false,
  isMounted = true,
  cargandoPermisos = false,
  permisos = [],
  esAdmin = false,
  rol = 'Encargado',
}: RenderSesionOpts = {}) {
  const usuarioSimulado: UsuarioSimulado = {
    id: 'usr-1',
    nombre: 'Usuario Prueba',
    rol: rol as UsuarioSimulado['rol'],
    esAdmin,
  };

  const authValue: AuthContextValue = {
    usuario: null,
    token: null,
    estaAutenticado: false,
    cargando: authCargando,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (p) => permisos.includes(p),
    tieneAlgunPermiso: (ps) => ps.some((p) => permisos.includes(p)),
    refrescarPerfil: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <SimulatedSessionContext.Provider
        value={{
          usuarioActivo: usuarioSimulado,
          cambiarUsuario: vi.fn(),
          hasPermission: (p) => permisos.includes(p),
          isMounted,
          cargandoPermisos,
        }}
      >
        <EventosPrevencionView />
      </SimulatedSessionContext.Provider>
    </AuthContext.Provider>
  );
}

describe('EventosPrevencionView (HU-76 / HU-77)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePuedeAsignarMision).mockReturnValue(true);
    vi.mocked(prevencionService.obtenerEventoPrevencion).mockImplementation(
      () => new Promise(() => {})
    );
    vi.mocked(catalogosService.getCatalogos).mockResolvedValue({
      cuadrantes: [
        { id: 'del-1', codigo: 'NORTE', nombre: 'Norte' },
        { id: 'del-2', codigo: 'SUR', nombre: 'Sur' },
      ],
    } as never);
  });

  const mockRespuesta: ListarEventosPrevencionResponse = {
    message: 'Eventos listados',
    data: [
      {
        id: 'ev-1',
        codigo: 'PREV-2026-0001',
        nombre: 'Limpieza de sumideros',
        descripcion: 'Mitigación en collico',
        sector: 'Collico',
        direccionTexto: 'Av. Balmaceda 100',
        prioridad: 'ALTA',
        estado: 'EN_EJECUCION',
        latitud: -39.81,
        longitud: -73.24,
        ubicacionGeoJson: null,
        cuadrante: { id: 'del-1', codigo: 'CALLE', nombre: 'Calle Calle' },
        puntoCritico: null,
        patrulla: { id: 'pat-1', nombre: 'Patrulla Centro-Sur', estado: 'EN_PREVENCION' },
        cuadrilla: null,
        mision: null,
        creadoEn: '2026-11-19T07:00:00Z',
        actualizadoEn: '2026-11-19T07:30:00Z',
      },
    ],
    meta: {
      total: 1,
      page: 1,
      limit: 20,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    },
  };

  it('no debe renderizar nada ni disparar HTTP mientras isMounted sea false', () => {
    const { container } = renderConSesion({ isMounted: false, esAdmin: true });
    expect(container.firstChild).toBeNull();
    expect(prevencionService.listarEventosPrevencion).not.toHaveBeenCalled();
  });

  it('debe aplicar Fail-Closed mientras AuthContext está cargando aunque SimulatedSession sea admin (BUG-H77-WEB-02)', () => {
    const { container } = renderConSesion({ authCargando: true, esAdmin: true });
    expect(container.firstChild).toBeNull();
    expect(prevencionService.listarEventosPrevencion).not.toHaveBeenCalled();
  });

  it('debe renderizar vista tabular con filtros cuando el usuario tiene permisos', async () => {
    vi.mocked(prevencionService.listarEventosPrevencion).mockResolvedValue(mockRespuesta);

    renderConSesion({ permisos: ['prevencion:eventos:leer'] });

    await waitFor(() => {
      expect(screen.getByText('PREV-2026-0001')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    expect(screen.getByPlaceholderText(/Buscar por código, sector o punto crítico/i)).toBeInTheDocument();
    expect(screen.getByText('Calle Calle')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Eventos y Operativos de Prevención/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Actualizar/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Editar PREV-2026-0001/i })).not.toBeInTheDocument();
  });

  it('debe renderizar AccesoDenegadoState sin disparar peticion HTTP ni warnings si no tiene permisos', () => {
    renderConSesion({ permisos: [], esAdmin: false, rol: 'Informante' });

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(
      screen.getByText(/No posee permisos suficientes para supervisar los eventos preventivos/i)
    ).toBeInTheDocument();
    expect(prevencionService.listarEventosPrevencion).not.toHaveBeenCalled();
  });

  it('debe abrir el Drawer al seleccionar una fila de la tabla y mostrar Editar con permiso crear', async () => {
    vi.mocked(prevencionService.listarEventosPrevencion).mockResolvedValue(mockRespuesta);

    renderConSesion({ permisos: ['prevencion:eventos:leer', 'prevencion:eventos:crear'] });

    await waitFor(() => {
      expect(screen.getByText('PREV-2026-0001')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /Editar PREV-2026-0001/i })).toBeInTheDocument();

    const botonDetalle = screen.getByTitle(/Abrir panel de detalle para PREV-2026-0001/i);
    fireEvent.click(botonDetalle);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'PREV-2026-0001' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Editar Preventivo/i })).toBeInTheDocument();
    });
  });

  it('debe mostrar mensaje de error con boton Reintentar ante fallos de carga', async () => {
    vi.mocked(prevencionService.listarEventosPrevencion).mockRejectedValueOnce(
      new Error('Fallo de red en servidor')
    );

    renderConSesion({ permisos: ['prevencion:eventos:leer'] });

    await waitFor(() => {
      expect(screen.getByText(/Fallo de red en servidor/i)).toBeInTheDocument();
    });

    const botonReintentar = screen.getByRole('button', { name: /Reintentar/i });
    vi.mocked(prevencionService.listarEventosPrevencion).mockResolvedValueOnce(mockRespuesta);
    fireEvent.click(botonReintentar);

    await waitFor(() => {
      expect(screen.getByText('PREV-2026-0001')).toBeInTheDocument();
    });
  });

  it('debe respetar Fail-Closed de usePuedeAsignarMision aunque SimulatedSessionContext sea admin', async () => {
    vi.mocked(usePuedeAsignarMision).mockReturnValue(false);
    vi.mocked(prevencionService.listarEventosPrevencion).mockResolvedValue(mockRespuesta);

    renderConSesion({ esAdmin: true });

    await waitFor(() => {
      expect(screen.getByText('PREV-2026-0001')).toBeInTheDocument();
    });

    expect(
      screen.queryByRole('link', { name: /Asignar recursos a PREV-2026-0001/i })
    ).not.toBeInTheDocument();
  });
});
