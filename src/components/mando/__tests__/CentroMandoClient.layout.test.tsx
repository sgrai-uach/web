import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CentroMandoClient } from '../CentroMandoClient';
import { ToastProvider } from '@/components/ui/Toast';

const layoutMocks = vi.hoisted(() => ({
  search: '',
  estadosVisibles: [] as string[],
  puedeLeerRecuperacion: true,
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(layoutMocks.search),
  usePathname: () => '/gestion/centro-incidentes',
}));

vi.mock('@/hooks/usePermisosMando', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/usePermisosMando')>();
  return {
    ...actual,
    usePuedeVerKanban: () => true,
    usePuedeVerMapaEncargado: () => true,
    usePuedeLeerRecuperacion: () => layoutMocks.puedeLeerRecuperacion,
    usePuedeLeerPrevencion: () => true,
    usePuedeLeerMisiones: () => true,
    usePuedeLeerIncidentesSupervisor: () => true,
    usePuedeResolverIncidente: () => true,
  };
});

vi.mock('@/hooks/usePuedeAsignarMision', () => ({ usePuedeAsignarMision: () => true }));
vi.mock('@/hooks/usePuedeDerivarAsistenciaSocial', () => ({
  usePuedeDerivarAsistenciaSocial: () => true,
}));
vi.mock('@/hooks/usePuedeCrearEventoAtp', () => ({ usePuedeCrearEventoAtp: () => true }));
vi.mock('@/hooks/usePuedeLeerEventoAtp', () => ({ usePuedeLeerEventoAtp: () => true }));
vi.mock('@/hooks/usePrevencionSocket', () => ({ usePrevencionSocket: vi.fn() }));
vi.mock('@/hooks/useRecuperacionSocket', () => ({ useRecuperacionSocket: vi.fn() }));

vi.mock('@/hooks/useIncidentesKanban', () => ({
  useIncidentesKanban: () => ({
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
      prioridad: '',
      tipoAfectacion: '',
      fuenteOrigen: '',
      cuadrante: 'TODAS',
      soloHoy: false,
    },
    setFiltros: vi.fn(),
    estadosVisibles: layoutMocks.estadosVisibles,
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

vi.mock('../CentroMandoHeader', () => ({
  CentroMandoHeader: () => <header data-testid="centro-mando-header" />,
}));
vi.mock('../IncidentesKpiCards', () => ({
  IncidentesKpiCards: () => <section data-testid="panorama-del-dia" />,
}));
vi.mock('../KanbanFiltros', () => ({
  KanbanFiltros: () => <section data-testid="filtros-tablero" />,
}));
vi.mock('../MapaOperativoMando', () => ({
  MapaOperativoMando: () => <div data-testid="vista-mapa-operativo" />,
}));
vi.mock('../prevencion/EventosPrevencionView', () => ({
  default: () => <div data-testid="vista-eventos-prevencion" />,
}));
vi.mock('../recuperacion/OperativosRecuperacionView', () => ({
  OperativosRecuperacionView: () => <div data-testid="vista-operativos-recuperacion" />,
}));
vi.mock('../historial/HistorialMisionesView', () => ({
  HistorialMisionesView: () => <div data-testid="vista-historial-misiones" />,
}));

function renderCentroMando() {
  return render(
    <ToastProvider>
      <CentroMandoClient />
    </ToastProvider>
  );
}

describe('CentroMandoClient — Jerarquía de pestañas y visibilidad de Panorama/Filtros', () => {
  beforeEach(() => {
    layoutMocks.search = '';
    layoutMocks.estadosVisibles = [];
    layoutMocks.puedeLeerRecuperacion = true;
  });

  it('renderiza CentroMandoTabs antes que Panorama del Día y Filtros del Tablero en Tablero Incidentes', () => {
    layoutMocks.search = '';
    renderCentroMando();

    const header = screen.getByTestId('centro-mando-header');
    const tabs = screen.getByRole('tablist', { name: /Selector de visualización táctica/i });
    const kpis = screen.getByTestId('panorama-del-dia');
    const filtros = screen.getByTestId('filtros-tablero');

    expect(header.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tabs.compareDocumentPosition(kpis) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(kpis.compareDocumentPosition(filtros) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it.each([
    { search: 'vista=mapa', vistaTestId: 'vista-mapa-operativo', nombre: 'Mapa Operativo' },
    { search: 'tab=prevencion', vistaTestId: 'vista-eventos-prevencion', nombre: 'Eventos Preventivos' },
    { search: 'vista=recuperacion', vistaTestId: 'vista-operativos-recuperacion', nombre: 'Recuperación' },
    { search: 'vista=historial', vistaTestId: 'vista-historial-misiones', nombre: 'Historial / Misiones Finalizadas' },
  ])(
    'oculta Panorama del Día y Filtros del Tablero en la pestaña $nombre',
    ({ search, vistaTestId }) => {
      layoutMocks.search = search;
      renderCentroMando();

      expect(screen.getByTestId(vistaTestId)).toBeInTheDocument();
      expect(screen.queryByTestId('panorama-del-dia')).not.toBeInTheDocument();
      expect(screen.queryByTestId('filtros-tablero')).not.toBeInTheDocument();
    }
  );

  it('muestra NO_ABORDABLE al final y colapsada por defecto, y permite colapsar y expandir cualquier columna', () => {
    layoutMocks.search = '';
    layoutMocks.estadosVisibles = [
      'REPORTADO',
      'DERIVADO_CUADRANTE',
      'VERIFICANDO',
      'EN_ATENCION',
      'RESUELTO',
      'NO_ABORDABLE',
    ];

    renderCentroMando();

    const idsOrdenados = Array.from(
      document.querySelectorAll('[id^="kanban-col-"]')
    ).map((el) => el.id);
    expect(idsOrdenados).toEqual([
      'kanban-col-REPORTADO',
      'kanban-col-DERIVADO_CUADRANTE',
      'kanban-col-VERIFICANDO',
      'kanban-col-EN_ATENCION',
      'kanban-col-RESUELTO',
      'kanban-col-NO_ABORDABLE',
    ]);

    // NO_ABORDABLE inicia colapsada; las demás expandidas
    expect(screen.getByTestId('toggle-columna-rail-NO_ABORDABLE')).toBeInTheDocument();
    expect(screen.getByTestId('collapse-columna-REPORTADO')).toBeInTheDocument();
    expect(screen.getByTestId('collapse-columna-EN_ATENCION')).toBeInTheDocument();

    // Colapsar REPORTADO y volver a expandirla
    fireEvent.click(screen.getByTestId('collapse-columna-REPORTADO'));
    expect(screen.getByTestId('toggle-columna-rail-REPORTADO')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('toggle-columna-rail-REPORTADO'));
    expect(screen.getByTestId('collapse-columna-REPORTADO')).toBeInTheDocument();

    // Expandir NO_ABORDABLE y volverla a colapsar
    fireEvent.click(screen.getByTestId('toggle-columna-rail-NO_ABORDABLE'));
    expect(screen.getByTestId('collapse-columna-NO_ABORDABLE')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('collapse-columna-NO_ABORDABLE'));
    expect(screen.getByTestId('toggle-columna-rail-NO_ABORDABLE')).toBeInTheDocument();
  });

  it('oculta la pestaña Recuperación cuando el usuario no tiene recuperacion:leer aunque tenga kanban', () => {
    layoutMocks.puedeLeerRecuperacion = false;
    renderCentroMando();

    expect(screen.getByRole('tab', { name: /Tablero Incidentes/i })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Recuperación/i })).not.toBeInTheDocument();
  });
});
