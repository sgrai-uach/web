import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { CentroMandoClient } from '../CentroMandoClient';
import { ToastProvider } from '@/components/ui/Toast';

const h24 = vi.hoisted(() => ({
  search: 'vista=historial',
  puedeVerKanban: true,
  puedeLeerMisiones: false,
  puedeVerIncidente: false,
  puedeDerivarSocial: false,
  detalleProps: null as Record<string, unknown> | null,
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(h24.search),
  usePathname: () => '/gestion/centro-incidentes',
}));

vi.mock('@/hooks/usePermisosMando', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/usePermisosMando')>();
  return {
    ...actual,
    usePuedeVerKanban: () => h24.puedeVerKanban,
    usePuedeVerMapaEncargado: () => false,
    usePuedeLeerRecuperacion: () => false,
    usePuedeLeerPrevencion: () => false,
    usePuedeLeerMisiones: () => h24.puedeLeerMisiones,
    usePuedeLeerIncidentesSupervisor: () => h24.puedeVerIncidente,
    usePuedeResolverIncidente: () => false,
  };
});

vi.mock('@/hooks/usePuedeAsignarMision', () => ({ usePuedeAsignarMision: () => false }));
vi.mock('@/hooks/usePuedeDerivarAsistenciaSocial', () => ({
  usePuedeDerivarAsistenciaSocial: () => h24.puedeDerivarSocial,
}));
vi.mock('@/hooks/usePuedeCrearEventoAtp', () => ({ usePuedeCrearEventoAtp: () => false }));
vi.mock('@/hooks/usePuedeLeerEventoAtp', () => ({ usePuedeLeerEventoAtp: () => false }));
vi.mock('@/hooks/usePrevencionSocket', () => ({ usePrevencionSocket: vi.fn() }));
vi.mock('@/hooks/useRecuperacionSocket', () => ({ useRecuperacionSocket: vi.fn() }));

vi.mock('@/hooks/useIncidentesKanban', () => ({
  useIncidentesKanban: () => ({
    userId: '00000000-0000-4000-8000-000000000003',
    setUserId: vi.fn(),
    columnas: { REPORTADO: [], VERIFICANDO: [], EN_ATENCION: [], RESUELTO: [], NO_ABORDABLE: [] },
    paginacionColumna: {},
    cargando: false,
    cargandoColumna: {},
    error: null,
    esForbidden: false,
    filtros: {
      busqueda: '',
      estado: 'TODOS',
      tipoMision: 'TODOS',
      prioridad: '',
      cuadrante: 'TODAS',
      page: 1,
      limit: 10,
    },
    setFiltros: vi.fn(),
    estadosVisibles: [],
    limpiarFiltros: vi.fn(),
    cargarMas: vi.fn(),
    recargar: vi.fn(),
    moverIncidenteAEstado: vi.fn(),
    marcarIncidenteMisionDespachada: vi.fn(),
    marcarIncidenteDerivadoSocial: vi.fn(),
    conectado: true,
    ultimoEvento: null,
    totalIncidentesVisibles: 0,
    incidenteSeleccionadoId: null,
    setIncidenteSeleccionadoId: vi.fn(),
    trazabilidadPorIncidente: {},
  }),
}));

vi.mock('@/hooks/useIncidentesKpis', () => ({
  useIncidentesKpis: () => ({
    kpis: null,
    cargando: false,
    cuadranteId: '',
    setCuadranteId: vi.fn(),
    cuadrantes: [],
    refrescarKpis: vi.fn(),
    conectado: true,
  }),
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    nombresCuadrantes: [],
    cuadrantes: [],
    cargando: false,
  }),
}));

vi.mock('@/services/cuadrillasService', () => ({
  cuadrillasService: { obtenerCuadrillas: vi.fn().mockResolvedValue({ cuadrillas: [] }) },
}));
vi.mock('@/services/patrullasService', () => ({
  patrullasService: { listar: vi.fn().mockResolvedValue({ exito: true, data: [] }) },
}));
vi.mock('@/services/prevencionService', () => ({
  listarEventosPrevencion: vi.fn().mockResolvedValue({ data: [] }),
}));
vi.mock('@/services/recuperacionService', () => ({
  listarEventosRecuperacion: vi.fn().mockResolvedValue({ data: [] }),
}));
vi.mock('@/lib/socket/client', () => ({
  getSocket: () => ({
    connected: true,
    connect: vi.fn(),
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  }),
}));
vi.mock('@/components/common/AccesoDenegadoState', () => ({
  default: () => <div>Acceso Restringido</div>,
}));
vi.mock('../historial/HistorialMisionesView', () => ({
  HistorialMisionesView: () => <div data-testid="historial-view-mock" />,
}));
vi.mock('../mision/MisionDetalleModal', () => ({
  MisionDetalleModal: (props: Record<string, unknown>) => {
    h24.detalleProps = props;
    return null;
  },
}));

function renderKanban() {
  return render(
    <ToastProvider>
      <CentroMandoClient />
    </ToastProvider>
  );
}

describe('CentroMandoClient — RBAC H24 y CTA H25', () => {
  beforeEach(() => {
    h24.search = 'vista=historial';
    h24.puedeVerKanban = true;
    h24.puedeLeerMisiones = false;
    h24.puedeVerIncidente = false;
    h24.puedeDerivarSocial = false;
    h24.detalleProps = null;
    vi.clearAllMocks();
  });

  it('muestra Acceso Restringido en ?vista=historial sin misiones:leer y no redirige silenciosamente', async () => {
    const replaceState = vi.spyOn(window.history, 'replaceState');
    renderKanban();

    await waitFor(() => expect(screen.getByText('Acceso Restringido')).toBeInTheDocument());
    expect(screen.queryByTestId('historial-view-mock')).not.toBeInTheDocument();
    expect(replaceState).not.toHaveBeenCalledWith(null, '', expect.stringContaining('vista=historial'));
  });

  it('renderiza el historial cuando el usuario posee misiones:leer', async () => {
    h24.puedeLeerMisiones = true;
    renderKanban();

    await waitFor(() => expect(screen.getByTestId('historial-view-mock')).toBeInTheDocument());
    expect(screen.queryByText('Acceso Restringido')).not.toBeInTheDocument();
  });

  it('no entrega onVerIncidente al modal H25 si faltan permisos de incidente o derivación', async () => {
    h24.puedeLeerMisiones = true;
    h24.puedeVerIncidente = true;
    h24.puedeDerivarSocial = false;

    const { rerender } = renderKanban();
    await waitFor(() => expect(h24.detalleProps).not.toBeNull());
    expect(h24.detalleProps?.onVerIncidente).toBeUndefined();

    h24.puedeDerivarSocial = true;
    rerender(
      <ToastProvider>
        <CentroMandoClient />
      </ToastProvider>
    );
    await waitFor(() => expect(h24.detalleProps?.onVerIncidente).toEqual(expect.any(Function)));
  });
});
