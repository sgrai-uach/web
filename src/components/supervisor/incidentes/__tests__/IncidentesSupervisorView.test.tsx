import React, { useSyncExternalStore } from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import IncidentesSupervisorView from '../IncidentesSupervisorView';
import {
  incidentesService,
  type IncidenteDetalle,
  type IncidenteResumen,
} from '@/services/incidentesService';
import { catalogosService } from '@/services/catalogosService';
import { listarEventosAtp } from '@/services/eventosAtpService';

const searchListeners = new Set<() => void>();
function notifySearchChange() {
  for (const listener of searchListeners) {
    listener();
  }
}

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: (url: string) => {
      window.history.replaceState(null, '', url);
      notifySearchChange();
    },
    push: (url: string) => {
      window.history.pushState(null, '', url);
      notifySearchChange();
    },
  }),
  usePathname: () => '/gestion/supervisor/incidentes',
  useSearchParams: () => {
    const search = useSyncExternalStore(
      (cb) => {
        searchListeners.add(cb);
        window.addEventListener('popstate', cb);
        return () => {
          searchListeners.delete(cb);
          window.removeEventListener('popstate', cb);
        };
      },
      () => window.location.search,
      () => ''
    );
    return new URLSearchParams(search);
  },
}));

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({
    exito: true,
    eventos: [
      {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-001',
        nombre: 'Sistema Frontal Invierno',
      },
    ],
  }),
}));

// Mock de mapa Leaflet solo lectura para entorno jsdom
vi.mock('@/components/mando/drawer/IncidenteMiniMapa', () => ({
  default: ({
    latitud,
    longitud,
    direccion,
    codigo,
  }: {
    latitud: number;
    longitud: number;
    direccion: string;
    codigo: string;
  }) => (
    <div
      data-testid="incidente-mini-mapa-leaflet"
      data-lat={latitud}
      data-lng={longitud}
      data-codigo={codigo}
      data-direccion={direccion}
      data-readonly="true"
    >
      Mapa Solo Lectura {codigo} ({latitud}, {longitud})
    </div>
  ),
}));

vi.mock('@/services/incidentesService', async () => {
  const actual = await vi.importActual<typeof import('@/services/incidentesService')>(
    '@/services/incidentesService'
  );
  return {
    ...actual,
    incidentesService: {
      ...actual.incidentesService,
      listar: vi.fn(),
      obtenerDetalle: vi.fn(),
      obtenerTiposAfectacion: vi.fn(),
    },
  };
});

vi.mock('@/services/catalogosService', async () => {
  const actual = await vi.importActual<typeof import('@/services/catalogosService')>(
    '@/services/catalogosService'
  );
  return {
    ...actual,
    catalogosService: {
      ...actual.catalogosService,
      getCatalogos: vi.fn(),
    },
  };
});

const AHORA_FIJO_MS = Date.parse('2026-11-10T18:00:00.000Z');

const CUADRANTES_MOCK = [
  { id: '30000000-0000-4000-8000-000000000001', codigo: 'CUA_NORTE', nombre: 'Norte' },
  { id: '30000000-0000-4000-8000-000000000002', codigo: 'CUA_SUR', nombre: 'Sur' },
  { id: '30000000-0000-4000-8000-000000000003', codigo: 'CUA_COSTA', nombre: 'Costa' },
];

const INCIDENTE_ACTIVO: IncidenteResumen = {
  id: '10000000-0000-4000-8000-000000000001',
  codigo: 'INC-2026-0101',
  codigoSeguimiento: '90010101',
  tipoAfectacion: 'INUNDACION',
  descripcion: 'Anegamiento en calle principal',
  direccion: 'Av. Ramón Picarte 1450',
  latitud: -39.8142,
  longitud: -73.2459,
  estado: 'EN_ATENCION',
  prioridad: 'CRITICA',
  requiereAsistenciaSocial: false,
  fuenteOrigen: 'LLAMADA_TELEFONICA',
  informanteNombre: 'Juan Pérez',
  cuadranteNombre: 'Sur',
  totalMisiones: 2,
  creadoEn: '2026-11-10T15:30:00.000Z', // 2 h 30 min antes de AHORA_FIJO_MS
  actualizadoEn: '2026-11-10T16:00:00.000Z',
  fechaCierre: null,
  motivoNoAbordable: null,
};

const INCIDENTE_RESUELTO: IncidenteResumen = {
  id: '10000000-0000-4000-8000-000000000002',
  codigo: 'INC-2026-0102',
  codigoSeguimiento: '90010102',
  tipoAfectacion: 'CAIDA_ARBOL',
  descripcion: 'Árbol caído en calzada',
  direccion: 'Los Robles 320, Isla Teja',
  latitud: -39.8089,
  longitud: -73.2534,
  estado: 'RESUELTO',
  prioridad: 'ALTA',
  requiereAsistenciaSocial: false,
  fuenteOrigen: 'WEB',
  informanteNombre: 'María González',
  cuadranteNombre: 'Costa',
  totalMisiones: 1,
  creadoEn: '2026-11-08T10:00:00.000Z',
  actualizadoEn: '2026-11-08T14:00:00.000Z',
  fechaCierre: '2026-11-08T11:45:00.000Z', // 1 h 45 min al cierre
  motivoNoAbordable: null,
};

const INCIDENTE_HISTORICO_CERRADO: IncidenteResumen = {
  id: '10000000-0000-4000-8000-000000000003',
  codigo: 'INC-2026-0103',
  codigoSeguimiento: '90010103',
  tipoAfectacion: 'SOCAVON',
  descripcion: 'Socavón fuera de jurisdicción municipal',
  direccion: 'Ruta T-350 Km 5',
  latitud: -39.8401,
  longitud: -73.3201,
  estado: 'NO_ABORDABLE',
  prioridad: 'MEDIA',
  requiereAsistenciaSocial: false,
  fuenteOrigen: 'CHATBOT',
  informanteNombre: 'Pedro Soto',
  cuadranteNombre: 'Norte',
  totalMisiones: 1,
  creadoEn: '2026-11-07T09:00:00.000Z',
  actualizadoEn: '2026-11-07T09:50:00.000Z', // 50 min usando actualizadoEn como fallback
  fechaCierre: null,
  motivoNoAbordable: 'Corresponde a tuición de Vialidad MOP',
};

const DETALLE_RESUELTO_MOCK: IncidenteDetalle = {
  id: INCIDENTE_RESUELTO.id,
  codigo: INCIDENTE_RESUELTO.codigo,
  codigoSeguimiento: INCIDENTE_RESUELTO.codigoSeguimiento,
  tipoAfectacion: INCIDENTE_RESUELTO.tipoAfectacion,
  descripcion: INCIDENTE_RESUELTO.descripcion,
  direccion: INCIDENTE_RESUELTO.direccion,
  latitud: INCIDENTE_RESUELTO.latitud,
  longitud: INCIDENTE_RESUELTO.longitud,
  estado: 'RESUELTO',
  prioridad: 'ALTA',
  requiereAsistenciaSocial: false,
  fuenteOrigen: 'WEB',
  asteriskCallId: null,
  asteriskCallerPhone: null,
  informante: {
    id: 'b0000000-0000-4000-8000-000000000002',
    rut: '12.***.***-K',
    nombre: 'María González',
    telefono: '+56 9 **** 3344',
  },
  cuadrante: {
    id: '30000000-0000-4000-8000-000000000003',
    nombre: 'Costa',
    descripcion: 'Sector costero e Isla Teja',
  },
  creadoPor: {
    id: 'c0000000-0000-4000-8000-000000000001',
    nombre: 'Operador Call Center',
    email: 'callcenter@valdivia.cl',
  },
  encargado: {
    id: 'c0000000-0000-4000-8000-000000000002',
    nombre: 'Encargado Operaciones',
    email: 'encargado@valdivia.cl',
  },
  misiones: [
    {
      id: 'm0000000-0000-4000-8000-000000000001',
      codigo: 'MIS-2026-0055',
      titulo: 'Despeje de árbol en Isla Teja',
      descripcion: 'Trozado y retiro de ramas',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'COMPLETADA',
      prioridad: 'ALTA',
      justificacionRechazo: null,
      patrulla: null,
      cuadrilla: {
        id: 'q0000000-0000-4000-8000-000000000001',
        nombre: 'Cuadrilla Forestal 1',
        estado: 'DISPONIBLE',
      },
      fechaInicio: '2026-11-08T10:20:00.000Z',
      fechaCierre: '2026-11-08T11:45:00.000Z',
      creadoEn: '2026-11-08T10:10:00.000Z',
    },
  ],
  recursosAsociados: [
    {
      recursoId: 'r0000000-0000-4000-8000-000000000001',
      nombre: 'Motosierra Stihl MS-382',
      esIndividual: true,
      cantidadAsignadaTotal: 1,
      estadoRecurso: 'DISPONIBLE',
      cuadrillaNombre: 'Cuadrilla Forestal 1',
    },
  ],
  eventoAtpId: null,
  verificado: true,
  faenasCuadrillaCompletadas: true,
  estadoTerrenoFinal: 'CONTROLADO',
  horasHombreRegistradas: 4.5,
  dictamenTerreno: 'REQUIERE_CUADRILLA',
  motivoNoAbordable: null,
  fechaCierre: '2026-11-08T11:45:00.000Z',
  reclasificadoEnTerreno: false,
  ultimoReporte: {
    origen: 'REPORTE_TERRENO',
    reporteId: 'rep-001',
    misionId: 'm0000000-0000-4000-8000-000000000001',
    misionCodigo: 'MIS-2026-0055',
    evaluadorNombre: 'Carlos Delegado',
    creadoEn: '2026-11-08T11:42:00.000Z',
    resumen: 'Calzada completamente despejada y tránsito restablecido.',
    prioridadAsignada: 'ALTA',
    dictamen: null,
    motivoNoAbordable: null,
    tipoReporte: 'REPORTE_CUADRILLA',
    estadoTerreno: 'CONTROLADO',
    etiquetaReporte: 'Informe Técnico Final de Cuadrilla',
    horasHombre: 4.5,
    materialesConsumidos: [
      {
        recursoId: 'mat-1',
        nombre: 'Combustible mezcla 2T',
        cantidad: 3,
        unidad: 'litros',
        observacion: null,
      },
    ],
    versionReporte: 2,
    esRectificacion: false,
  },
  reportesEvaluacionTerreno: [
    {
      id: 'rep-001',
      misionId: 'm0000000-0000-4000-8000-000000000001',
      tipoReporte: 'REPORTE_CUADRILLA',
      estadoTerreno: 'CONTROLADO',
      versionReporte: 2,
      esRectificacion: false,
      etiquetaReporte: 'Informe Técnico Final de Cuadrilla',
      prioridadSugerida: 'ALTA',
      prioridadAsignada: 'ALTA',
      justificacionPrioridad: null,
      resumenTecnico: 'Árbol trozado y retirado de la vía pública.',
      accionesRealizadas: 'Corte seguro con motosierra y limpieza de acera.',
      danosEstimados: 'Sin daños estructurales a viviendas.',
      observaciones: 'Sector despejado.',
      personasAfectadas: 0,
      requiereApoyoAdicional: false,
      horasHombre: 4.5,
      evaluacion: {},
      evaluador: {
        id: 'u-ev-1',
        nombre: 'Carlos Delegado',
      },
      creadoEn: '2026-11-08T11:42:00.000Z',
    },
  ],
  bitacoraHitos: [
    {
      id: 'hito-2',
      misionId: 'm0000000-0000-4000-8000-000000000001',
      misionCodigo: 'MIS-2026-0055',
      hito: 'MISION_COMPLETADA',
      descripcion: 'Faenas completadas con terreno CONTROLADO.',
      registradoPor: 'Carlos Delegado',
      metadatos: null,
      creadoEn: '2026-11-08T11:45:00.000Z',
    },
    {
      id: 'hito-1',
      misionId: 'm0000000-0000-4000-8000-000000000001',
      misionCodigo: 'MIS-2026-0055',
      hito: 'CUADRILLA_DESPACHADA',
      descripcion: 'Cuadrilla Forestal 1 despachada a Isla Teja.',
      registradoPor: 'Encargado Operaciones',
      metadatos: null,
      creadoEn: '2026-11-08T10:10:00.000Z',
    },
  ],
  adjuntos: [],
  creadoEn: INCIDENTE_RESUELTO.creadoEn,
  actualizadoEn: INCIDENTE_RESUELTO.actualizadoEn,
};

function createSupervisorAuth(
  permisos: string[] = ['incidentes:leer'],
  rolCodigo = 'SUPERVISOR'
): AuthContextValue {
  const usuario = {
    id: '00000000-0000-4000-8000-000000000010',
    rut: '44.444.444-4',
    nombre: 'Supervisor Estratégico',
    email: 'supervisor@valdivia.cl',
    rolId: 'rol-supervisor',
    rolNombre: 'Supervisor Estratégico',
    rolCodigo,
    cuadranteId: null,
    permisos,
  };

  return {
    usuario,
    token: 'jwt-supervisor-token',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => permisos.includes(cod),
    tieneAlgunPermiso: (cods) => cods.some((c) => permisos.includes(c)),
    refrescarPerfil: vi.fn(),
  };
}

function renderView(authValue: AuthContextValue = createSupervisorAuth()) {
  return render(
    <AuthContext.Provider value={authValue}>
      <IncidentesSupervisorView ahoraMsOverride={AHORA_FIJO_MS} />
    </AuthContext.Provider>
  );
}

describe('H47 — IncidentesSupervisorView (Listado Comunal de Incidentes Solo Lectura)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/gestion/supervisor/incidentes');

    vi.mocked(catalogosService.getCatalogos).mockResolvedValue({
      roles: [],
      cuadrantes: CUADRANTES_MOCK,
      especialidades: [],
      cargos: [],
    });

    vi.mocked(listarEventosAtp).mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-001',
          nombre: 'Sistema Frontal Invierno',
        } as never,
      ],
      mensaje: 'OK',
    });

    vi.mocked(incidentesService.obtenerTiposAfectacion).mockResolvedValue([
      'INUNDACION',
      'CAIDA_ARBOL',
      'SOCAVON',
    ]);

    vi.mocked(incidentesService.listar).mockResolvedValue({
      exito: true,
      incidentes: [INCIDENTE_ACTIVO, INCIDENTE_RESUELTO, INCIDENTE_HISTORICO_CERRADO],
      meta: {
        total: 42,
        page: 1,
        limit: 20,
        totalPages: 3,
        hasNext: true,
        hasPrev: false,
      },
      mensaje: 'Listado obtenido exitosamente',
    });

    vi.mocked(incidentesService.obtenerDetalle).mockResolvedValue({
      exito: true,
      datos: DETALLE_RESUELTO_MOCK,
      mensaje: 'Detalle obtenido',
    });
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/gestion/supervisor/incidentes');
  });

  it('renderiza las 7 columnas requeridas, paginación H34 y cálculo de tiempo transcurrido (activo vs cerrado con fechaCierre y respaldo actualizadoEn)', async () => {
    renderView();

    await waitFor(() => {
      expect(screen.getByTestId('fila-incidente-INC-2026-0101')).toBeInTheDocument();
    });

    // Verificar las 7 cabeceras requeridas
    const headers = screen.getAllByRole('columnheader').map((th) => th.textContent?.trim());
    expect(headers).toEqual([
      'Código / Folio',
      'Tipología',
      'Prioridad',
      'Cuadrante territorial',
      'Estado canónico',
      'Fecha y hora de creación',
      'Tiempo transcurrido',
    ]);

    // Verificar consumo con vista=supervision
    expect(incidentesService.listar).toHaveBeenCalledWith(
      expect.objectContaining({
        vista: 'supervision',
        page: 1,
        limit: 20,
      })
    );

    // Verificar tiempo transcurrido: activo (2 h 30 min En curso)
    const tiempoActivo = screen.getByTestId('tiempo-incidente-INC-2026-0101');
    expect(tiempoActivo).toHaveTextContent('2 h 30 min');
    expect(tiempoActivo).toHaveTextContent('En curso');

    // Cerrado con fechaCierre (1 h 45 min Al cierre)
    const tiempoCerrado = screen.getByTestId('tiempo-incidente-INC-2026-0102');
    expect(tiempoCerrado).toHaveTextContent('1 h 45 min');
    expect(tiempoCerrado).toHaveTextContent('Al cierre');

    // Cerrado sin fechaCierre (usa actualizadoEn -> 50 min Al cierre)
    const tiempoFallback = screen.getByTestId('tiempo-incidente-INC-2026-0103');
    expect(tiempoFallback).toHaveTextContent('50 min');
    expect(tiempoFallback).toHaveTextContent('Al cierre');

    // Verificar paginación H34 usando meta
    expect(screen.getByTestId('badge-total-incidentes')).toHaveTextContent('42 incidentes');
    const paginacion = screen.getByRole('navigation', { name: /Paginación/i });
    expect(within(paginacion).getByText(/Pág\. 1 de 3/i)).toBeInTheDocument();
    expect(within(paginacion).getByText('42')).toBeInTheDocument();

    // Avanzar a página 2
    fireEvent.click(screen.getByRole('button', { name: /Página siguiente/i }));

    await waitFor(() => {
      expect(incidentesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          vista: 'supervision',
          page: 2,
          limit: 20,
        })
      );
    });
    expect(window.location.search).toContain('page=2');
  });

  it('sincroniza filtros con la URL, lee filtros iniciales desde URL, resetea page=1 al cambiar filtros y valida rango de fechas', async () => {
    window.history.replaceState(
      null,
      '',
      '/gestion/supervisor/incidentes?page=2&estado=RESUELTO&prioridad=ALTA&cuadranteId=30000000-0000-4000-8000-000000000003'
    );

    renderView();

    await waitFor(() => {
      expect(incidentesService.listar).toHaveBeenCalledWith(
        expect.objectContaining({
          vista: 'supervision',
          page: 2,
          estado: 'RESUELTO',
          prioridad: 'ALTA',
          cuadranteId: '30000000-0000-4000-8000-000000000003',
        })
      );
    });

    // Al cambiar fechaDesde, debe resetear page=1 y actualizar URL
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    const inputDesde = screen.getByLabelText(/^Fecha desde$/i);
    const inputHasta = screen.getByLabelText(/^Fecha hasta$/i);

    fireEvent.change(inputDesde, { target: { value: '2026-10-01' } });
    fireEvent.change(inputHasta, { target: { value: '2026-10-31' } });

    await waitFor(() => {
      expect(incidentesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          vista: 'supervision',
          page: 1,
          fechaDesde: '2026-10-01',
          fechaHasta: '2026-10-31',
        })
      );
    });
    expect(window.location.search).not.toContain('page=2');
    expect(window.location.search).toContain('fechaDesde=2026-10-01');
    expect(window.location.search).toContain('fechaHasta=2026-10-31');

    // Si fechaDesde > fechaHasta, muestra validación y NO dispara llamada con rango inválido
    const llamadasAntes = vi.mocked(incidentesService.listar).mock.calls.length;
    fireEvent.change(inputDesde, { target: { value: '2026-12-01' } });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/no puede ser posterior/i);
    });
    expect(vi.mocked(incidentesService.listar).mock.calls.length).toBe(llamadasAntes);

    // Limpiar todos los filtros
    fireEvent.click(screen.getByRole('button', { name: /Limpiar Filtros/i }));

    await waitFor(() => {
      expect(window.location.search).toBe('');
      expect(screen.getByTestId('aviso-ventana-defecto')).toHaveTextContent(/últimos 30 días/i);
    });
  });

  it('despliega el componente institucional EmptyState cuando no hay resultados', async () => {
    vi.mocked(incidentesService.listar).mockResolvedValueOnce({
      exito: true,
      incidentes: [],
      meta: {
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'Sin resultados',
    });

    renderView();

    await waitFor(() => {
      expect(
        screen.getByText(/No existen incidentes registrados en este período/i)
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('abre el drawer de solo lectura al hacer clic (y por teclado), muestra mapa solo lectura, bitácora cronológica, resumen técnico en RESUELTO e informante enmascarado', async () => {
    renderView();

    const filaResuelto = await screen.findByTestId('fila-incidente-INC-2026-0102');
    fireEvent.click(filaResuelto);

    await waitFor(() => {
      expect(incidentesService.obtenerDetalle).toHaveBeenCalledWith(INCIDENTE_RESUELTO.id);
      expect(screen.getByTestId('supervisor-incidente-drawer')).toBeInTheDocument();
    });

    const drawer = screen.getByTestId('supervisor-incidente-drawer');

    // Mapa solo lectura con coordenadas exactas (resuelto por next/dynamic)
    const mapa = await within(drawer).findByTestId('incidente-mini-mapa-leaflet');
    expect(mapa).toHaveAttribute('data-lat', String(DETALLE_RESUELTO_MOCK.latitud));
    expect(mapa).toHaveAttribute('data-lng', String(DETALLE_RESUELTO_MOCK.longitud));
    expect(mapa).toHaveAttribute('data-readonly', 'true');

    // Resumen técnico de incidente RESUELTO
    expect(within(drawer).getByTestId('drawer-reporte-tecnico-section')).toBeInTheDocument();
    expect(
      within(drawer).getByText(/Calzada completamente despejada y tránsito restablecido/i)
    ).toBeInTheDocument();
    expect(within(drawer).getAllByText(/4,5 horas hombre/i).length).toBeGreaterThanOrEqual(1);
    expect(within(drawer).getByText(/Combustible mezcla 2T/i)).toBeInTheDocument();

    // Informante respetando enmascaramiento PII del backend (en pestaña Resumen)
    const informanteSection = within(drawer).getByTestId('drawer-informante-section');
    expect(informanteSection).toHaveTextContent('12.***.***-K');
    expect(informanteSection).toHaveTextContent('+56 9 **** 3344');

    // Bitácora cronológica en la pestaña Historial (hito-1 10:10 antes de hito-2 11:45)
    fireEvent.click(within(drawer).getByRole('tab', { name: /Historial/i }));
    const bitacoraItems = within(drawer).getAllByTestId(/^incidente-bitacora-item-/);
    expect(bitacoraItems).toHaveLength(2);
    expect(bitacoraItems[0]).toHaveAttribute(
      'data-testid',
      'incidente-bitacora-item-CUADRILLA_DESPACHADA'
    );
    expect(bitacoraItems[1]).toHaveAttribute(
      'data-testid',
      'incidente-bitacora-item-MISION_COMPLETADA'
    );

    // Cierre accesible por tecla Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('supervisor-incidente-drawer')).not.toBeInTheDocument();
    });

    // Apertura accesible por teclado (Enter)
    fireEvent.keyDown(filaResuelto, { key: 'Enter' });
    await waitFor(() => {
      expect(screen.getByTestId('supervisor-incidente-drawer')).toBeInTheDocument();
    });
  });

  it('PRUEBA OBLIGATORIA DE SOLO LECTURA: no renderiza controles de edición, drag-and-drop, creación manual, reclasificación ni despacho táctico en tabla ni drawer', async () => {
    const { container } = renderView();

    const filaResuelto = await screen.findByTestId('fila-incidente-INC-2026-0102');
    fireEvent.click(filaResuelto);

    await waitFor(() => {
      expect(screen.getByTestId('supervisor-incidente-drawer')).toBeInTheDocument();
    });

    // Cero elementos arrastrables (sin Kanban ni drag-and-drop)
    expect(container.querySelectorAll('[draggable="true"]')).toHaveLength(0);
    expect(screen.queryByText(/Tablero Kanban/i)).not.toBeInTheDocument();

    // Cero botones de mutación o despacho táctico
    const accionesProhibidas = [
      /Nuevo incidente/i,
      /Crear incidente/i,
      /Ingreso manual/i,
      /Asignar patrulla/i,
      /Asignar cuadrilla/i,
      /Despachar/i,
      /Reclasificar/i,
      /Cambiar prioridad/i,
      /Editar/i,
      /Eliminar/i,
      /Reasignar/i,
      /Derivar/i,
      /Crear Evento FIBE/i,
    ];

    for (const patron of accionesProhibidas) {
      expect(screen.queryByRole('button', { name: patron })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: patron })).not.toBeInTheDocument();
    }
  });

  it('maneja acceso denegado sin permiso incidentes:leer y respuestas 403 del backend sin romper la UI', async () => {
    // 1. Usuario sin permiso incidentes:leer ni incidentes:kanban
    const { unmount } = renderView(createSupervisorAuth(['recursos:leer'], 'OBSERVADOR'));

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(incidentesService.listar).not.toHaveBeenCalled();
    unmount();

    // 2. Backend responde 403 Forbidden
    vi.mocked(incidentesService.listar).mockResolvedValueOnce({
      exito: false,
      incidentes: [],
      codigoError: 403,
      mensaje: 'Permiso denegado',
    });

    renderView(createSupervisorAuth(['incidentes:leer'], 'SUPERVISOR'));

    await waitFor(() => {
      expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    });
  });

  it('expone atributos responsivos data-label en cada celda de la tabla y contenedor scrollable', async () => {
    renderView();

    const fila = await screen.findByTestId('fila-incidente-INC-2026-0101');
    const wrapper = screen.getByTestId('tabla-incidentes-supervisor-wrapper');
    expect(wrapper).toBeInTheDocument();

    const celdas = within(fila).getAllByRole('cell');
    expect(celdas).toHaveLength(7);
    expect(celdas.map((td) => td.getAttribute('data-label'))).toEqual([
      'Código / Folio',
      'Tipología',
      'Prioridad',
      'Cuadrante territorial',
      'Estado canónico',
      'Fecha y hora de creación',
      'Tiempo transcurrido',
    ]);
    // BUG-H47-WEB-05: preservar rol nativo row de <tr> sin sobreescribir con role="button"
    expect(fila.getAttribute('role')).toBeNull();
  });

  it('BUG-H47-WEB-03: ante error HTTP no-403 despliega estado de error con Reintentar sin mostrar EmptyState falso', async () => {
    vi.mocked(incidentesService.listar).mockResolvedValueOnce({
      exito: false,
      incidentes: [],
      codigoError: 500,
      mensaje: 'Fallo temporal de base de datos',
    });

    renderView();

    await waitFor(() => {
      expect(screen.getByTestId('error-listado-supervisor')).toBeInTheDocument();
    });
    expect(screen.getByText(/Fallo temporal de base de datos/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/No existen incidentes registrados en este período/i)
    ).not.toBeInTheDocument();

    // Reintentar recupera el listado
    fireEvent.click(screen.getByTestId('btn-reintentar-listado-supervisor'));

    await waitFor(() => {
      expect(screen.getByTestId('fila-incidente-INC-2026-0101')).toBeInTheDocument();
    });
  });

  it('BUG-H47-WEB-04: sanea cuadranteId no UUID y limit no soportado en URL y sincroniza ante evento popstate', async () => {
    window.history.replaceState(
      null,
      '',
      '/gestion/supervisor/incidentes?cuadranteId=invalido&limit=15&page=1'
    );

    renderView();

    await waitFor(() => {
      expect(incidentesService.listar).toHaveBeenCalledWith(
        expect.objectContaining({
          vista: 'supervision',
          page: 1,
          limit: 20,
          cuadranteId: undefined,
        })
      );
    });

    // Simular navegación Atrás/Adelante del historial (popstate)
    window.history.replaceState(null, '', '/gestion/supervisor/incidentes?estado=VERIFICANDO&limit=50');
    fireEvent(window, new PopStateEvent('popstate'));

    await waitFor(() => {
      expect(incidentesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          vista: 'supervision',
          estado: 'VERIFICANDO',
          limit: 50,
        })
      );
    });
  });

  it('BUG-H47-WEB-05: maneja rechazo inesperado al abrir drawer mostrando alerta con botón Reintentar', async () => {
    vi.mocked(incidentesService.obtenerDetalle).mockRejectedValueOnce(new Error('Network down'));

    renderView();

    const fila = await screen.findByTestId('fila-incidente-INC-2026-0102');
    fireEvent.click(fila);

    await waitFor(() => {
      expect(screen.getByTestId('drawer-error')).toBeInTheDocument();
    });
    expect(screen.getByText(/Error inesperado al consultar el detalle/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() => {
      expect(screen.getByTestId('drawer-reporte-tecnico-section')).toBeInTheDocument();
    });
  });

  it('BUG-H51-WEB-01: integra BarraFiltrosSupervisor con Evento ATP, Prioridad y Tipología sincronizados con URL', async () => {
    renderView();

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    const selectEvento = await screen.findByLabelText('Evento ATP:');
    await waitFor(() => {
      expect(selectEvento).toHaveTextContent(/ATP-2026-001/);
    });

    fireEvent.change(selectEvento, {
      target: { value: '50000000-0000-4000-8000-000000000001' },
    });
    fireEvent.change(screen.getByLabelText('Prioridad:'), {
      target: { value: 'CRITICA' },
    });

    await waitFor(() => {
      expect(incidentesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          vista: 'supervision',
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
          prioridad: 'CRITICA',
        })
      );
    });

    expect(window.location.search).toContain('eventoAtpId=50000000-0000-4000-8000-000000000001');
    expect(window.location.search).toContain('prioridad=CRITICA');
  });
});
