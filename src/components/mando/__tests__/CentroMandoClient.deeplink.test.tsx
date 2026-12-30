import React, { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, act } from '@testing-library/react';
import { CentroMandoClient } from '../CentroMandoClient';
import { ToastProvider } from '@/components/ui/Toast';

const mocks = vi.hoisted(() => ({
  search: '',
  puedeVerMapa: false,
  incidenteDrawerProps: null as {
    incidenteId: string | null;
    onCerrar: () => void;
  } | null,
  misionModalProps: null as {
    misionId: string | null;
    onCerrar: () => void;
  } | null,
  panelPatrullasProps: null as {
    isOpen: boolean;
    onSelectIncidente?: (incidenteId: string) => void;
  } | null,
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mocks.search),
  usePathname: () => '/gestion/centro-incidentes',
}));

vi.mock('@/hooks/usePermisosMando', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/usePermisosMando')>();
  return {
    ...actual,
    usePuedeVerKanban: () => true,
    usePuedeVerMapaEncargado: () => mocks.puedeVerMapa,
    usePuedeLeerRecuperacion: () => false,
    usePuedeLeerPrevencion: () => false,
    usePuedeLeerMisiones: () => true,
    usePuedeLeerIncidentesSupervisor: () => true,
    usePuedeResolverIncidente: () => false,
  };
});

vi.mock('@/hooks/usePuedeAsignarMision', () => ({ usePuedeAsignarMision: () => false }));
vi.mock('@/hooks/usePuedeDerivarAsistenciaSocial', () => ({
  usePuedeDerivarAsistenciaSocial: () => false,
}));
vi.mock('@/hooks/usePuedeCrearEventoAtp', () => ({ usePuedeCrearEventoAtp: () => false }));
vi.mock('@/hooks/usePuedeLeerEventoAtp', () => ({ usePuedeLeerEventoAtp: () => false }));
vi.mock('@/hooks/usePrevencionSocket', () => ({ usePrevencionSocket: vi.fn() }));
vi.mock('@/hooks/useRecuperacionSocket', () => ({ useRecuperacionSocket: vi.fn() }));
vi.mock('../MapaOperativoMando', () => ({
  MapaOperativoMando: (props: {
    puntoEnfocado?: { latitud: number; longitud: number; etiqueta?: string } | null;
  }) => (
    <div
      data-testid="mock-mapa-operativo-mando"
      data-punto-enfocado={props.puntoEnfocado ? JSON.stringify(props.puntoEnfocado) : ''}
    />
  ),
}));

vi.mock('@/hooks/useIncidentesKanban', () => ({
  useIncidentesKanban: () => {
    const [incidenteSeleccionadoId, setIncidenteSeleccionadoId] = useState<string | null>(null);
    return {
      userId: '00000000-0000-4000-8000-000000000003',
      setUserId: vi.fn(),
      columnas: {
        REPORTADO: [],
        DERIVADO_CUADRANTE: [],
        VERIFICANDO: [],
        EN_ATENCION: [],
        RESUELTO: [],
        NO_ABORDABLE: [],
      },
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
      incidenteSeleccionadoId,
      setIncidenteSeleccionadoId,
      trazabilidadPorIncidente: {},
    };
  },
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

vi.mock('../CentroMandoHeader', () => ({
  CentroMandoHeader: (props: { onAbrirPatrullas?: () => void }) => (
    <button type="button" onClick={props.onAbrirPatrullas}>
      Abrir Patrullas
    </button>
  ),
}));

vi.mock('../IncidenteDetalleDrawer', () => ({
  IncidenteDetalleDrawer: (props: {
    incidenteId: string | null;
    onCerrar: () => void;
  }) => {
    mocks.incidenteDrawerProps = props;
    return null;
  },
}));

vi.mock('../mision/MisionDetalleModal', () => ({
  MisionDetalleModal: (props: {
    misionId: string | null;
    onCerrar: () => void;
  }) => {
    mocks.misionModalProps = props;
    return null;
  },
}));

vi.mock('../patrullas/PanelPatrullasModal', () => ({
  PanelPatrullasModal: (props: {
    isOpen: boolean;
    onSelectIncidente?: (incidenteId: string) => void;
  }) => {
    mocks.panelPatrullasProps = props;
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

describe('CentroMandoClient — Deep-links de incidente/misión y PanelPatrullasModal', () => {
  beforeEach(() => {
    mocks.search = '';
    mocks.puedeVerMapa = false;
    mocks.incidenteDrawerProps = null;
    mocks.misionModalProps = null;
    mocks.panelPatrullasProps = null;
    window.history.replaceState(null, '', '/gestion/centro-incidentes');
    vi.clearAllMocks();
  });

  it('abre IncidenteDetalleDrawer con query param canónico ?incidenteId= y limpia la URL al cerrar', async () => {
    const incId = 'a1000000-0000-4000-8000-000000007267';
    mocks.search = `incidenteId=${incId}`;
    window.history.replaceState(null, '', `/gestion/centro-incidentes?incidenteId=${incId}`);
    const replaceState = vi.spyOn(window.history, 'replaceState');

    renderKanban();

    await waitFor(() => {
      expect(mocks.incidenteDrawerProps?.incidenteId).toBe(incId);
    });

    act(() => {
      mocks.incidenteDrawerProps?.onCerrar();
    });

    await waitFor(() => {
      expect(mocks.incidenteDrawerProps?.incidenteId).toBeNull();
    });
    expect(replaceState).toHaveBeenCalledWith(null, '', '/gestion/centro-incidentes');
  });

  it('abre IncidenteDetalleDrawer con query param legacy ?incidente= y limpia la URL al cerrar', async () => {
    const incId = 'a1000000-0000-4000-8000-000000007268';
    mocks.search = `incidente=${incId}`;
    window.history.replaceState(null, '', `/gestion/centro-incidentes?incidente=${incId}`);
    const replaceState = vi.spyOn(window.history, 'replaceState');

    renderKanban();

    await waitFor(() => {
      expect(mocks.incidenteDrawerProps?.incidenteId).toBe(incId);
    });

    act(() => {
      mocks.incidenteDrawerProps?.onCerrar();
    });

    await waitFor(() => {
      expect(mocks.incidenteDrawerProps?.incidenteId).toBeNull();
    });
    expect(replaceState).toHaveBeenCalledWith(null, '', '/gestion/centro-incidentes');
  });

  it('abre MisionDetalleModal con ?misionId= y limpia la URL al cerrar', async () => {
    const misId = 'd1000000-0000-4000-8000-000000007503';
    mocks.search = `misionId=${misId}`;
    window.history.replaceState(null, '', `/gestion/centro-incidentes?misionId=${misId}`);
    const replaceState = vi.spyOn(window.history, 'replaceState');

    renderKanban();

    await waitFor(() => {
      expect(mocks.misionModalProps?.misionId).toBe(misId);
    });

    act(() => {
      mocks.misionModalProps?.onCerrar();
    });

    await waitFor(() => {
      expect(mocks.misionModalProps?.misionId).toBeNull();
    });
    expect(replaceState).toHaveBeenCalledWith(null, '', '/gestion/centro-incidentes');
  });

  it('abre MisionDetalleModal con query param legacy ?mision= y limpia la URL al cerrar', async () => {
    const misId = 'd1000000-0000-4000-8000-000000007504';
    mocks.search = `mision=${misId}`;
    window.history.replaceState(null, '', `/gestion/centro-incidentes?mision=${misId}`);
    const replaceState = vi.spyOn(window.history, 'replaceState');

    renderKanban();

    await waitFor(() => {
      expect(mocks.misionModalProps?.misionId).toBe(misId);
    });

    act(() => {
      mocks.misionModalProps?.onCerrar();
    });

    await waitFor(() => {
      expect(mocks.misionModalProps?.misionId).toBeNull();
    });
    expect(replaceState).toHaveBeenCalledWith(null, '', '/gestion/centro-incidentes');
  });

  it('cierra PanelPatrullasModal al seleccionar un incidente para no ocultar IncidenteDetalleDrawer', async () => {
    const incId = 'a1000000-0000-4000-8000-000000009999';
    const { getByRole } = renderKanban();

    act(() => {
      getByRole('button', { name: 'Abrir Patrullas' }).click();
    });

    await waitFor(() => {
      expect(mocks.panelPatrullasProps?.isOpen).toBe(true);
    });

    act(() => {
      mocks.panelPatrullasProps?.onSelectIncidente?.(incId);
    });

    await waitFor(() => {
      expect(mocks.panelPatrullasProps?.isOpen).toBe(false);
      expect(mocks.incidenteDrawerProps?.incidenteId).toBe(incId);
    });
  });

  it('enfoca coordenadas recibidas por query params cuando se abre con ?vista=mapa&lat=...&lng=...', async () => {
    mocks.puedeVerMapa = true;
    mocks.search = 'vista=mapa&lat=-39.8142&lng=-73.2459&etiqueta=AS-2026-0001';

    const { getByTestId } = renderKanban();

    await waitFor(() => {
      expect(getByTestId('mock-mapa-operativo-mando')).toHaveAttribute(
        'data-punto-enfocado',
        JSON.stringify({
          latitud: -39.8142,
          longitud: -73.2459,
          etiqueta: 'AS-2026-0001',
        })
      );
    });
  });
});

