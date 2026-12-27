import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import {
  ordenarIncidentesColumna,
  useIncidentesKanban,
} from '../useIncidentesKanban';
import * as incidentesService from '@/services/incidentesService';
import { useEncargadoKanbanSocket, type UseEncargadoKanbanSocketOptions } from '../useEncargadoKanbanSocket';

vi.mock('@/services/incidentesService', () => ({
  listarIncidentes: vi.fn(),
  ESTADOS_KANBAN: [
    'REPORTADO',
    'DERIVADO_CUADRANTE',
    'VERIFICANDO',
    'EN_ATENCION',
    'RESUELTO',
    'NO_ABORDABLE',
  ],
  DEFAULT_ENCARGADO_ID: '00000000-0000-4000-8000-000000000003',
}));

vi.mock('../useEncargadoKanbanSocket', () => ({
  useEncargadoKanbanSocket: vi.fn(() => ({
    conectado: true,
    ultimoEvento: null,
  })),
}));

const toastMock = {
  showSuccess: vi.fn(),
  showError: vi.fn(),
  showInfo: vi.fn(),
  showWarning: vi.fn(),
};

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => toastMock,
  useOptionalToast: () => toastMock,
}));

function crearIncidente(
  id: string,
  prioridad: incidentesService.PrioridadIncidente,
  overrides: Partial<incidentesService.IncidenteResumen> = {}
): incidentesService.IncidenteResumen {
  return {
    id,
    codigo: `INC-2026-${id}`,
    codigoSeguimiento: `1000${id}`,
    tipoAfectacion: 'Inundación',
    descripcion: 'Descripción de prueba',
    direccion: 'Sector de prueba',
    latitud: -39.81,
    longitud: -73.25,
    estado: 'REPORTADO',
    prioridad,
    requiereAsistenciaSocial: false,
    fuenteOrigen: 'WEB',
    informanteNombre: 'Informante',
    cuadranteNombre: 'Norte',
    totalMisiones: 0,
    creadoEn: '2026-11-01T10:00:00Z',
    actualizadoEn: '2026-11-01T10:00:00Z',
    ...overrides,
  };
}

const PAGINACION_VACIA = {
  total: 0,
  pagina: 1,
  limite: 20,
  totalPaginas: 0,
  tieneSiguiente: false,
  tieneAnterior: false,
};

describe('orden por nivel de amenaza del tablero Kanban', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ordena críticas, altas, medias y bajas y usa el criterio operativo como desempate', () => {
    const incidentes = [
      crearIncidente('media', 'MEDIA'),
      crearIncidente('critica', 'CRITICA'),
      crearIncidente('alta-normal', 'ALTA'),
      crearIncidente('baja', 'BAJA'),
      crearIncidente('alta-apoyo', 'ALTA', {
        estado: 'EN_ATENCION',
        apoyoSolicitado: true,
      }),
    ];

    const ordenados = ordenarIncidentesColumna(incidentes, 'EN_ATENCION', 'prioridad');

    expect(ordenados.map((inc) => inc.id)).toEqual([
      'critica',
      'alta-apoyo',
      'alta-normal',
      'media',
      'baja',
    ]);
  });

  it('solicita ordenarPor=prioridad a la API y ordena cada columna al activar el criterio', async () => {
    const incidentesReportado = [
      crearIncidente('baja', 'BAJA'),
      crearIncidente('critica', 'CRITICA', { creadoEn: '2026-11-02T10:00:00Z' }),
      crearIncidente('alta', 'ALTA'),
    ];

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query?.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: incidentesReportado,
          paginacion: { ...PAGINACION_VACIA, total: 3, totalPaginas: 1 },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: PAGINACION_VACIA,
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO).toHaveLength(3);
    });

    vi.mocked(incidentesService.listarIncidentes).mockClear();

    act(() => {
      result.current.setFiltros((prev) => ({
        ...prev,
        ordenNivelAmenaza: 'prioridad',
      }));
    });

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.map((inc) => inc.id)).toEqual([
        'critica',
        'alta',
        'baja',
      ]);
    });

    expect(incidentesService.listarIncidentes).toHaveBeenCalledWith(
      expect.objectContaining({
        estado: 'REPORTADO',
        ordenarPor: 'prioridad',
        orden: 'desc',
      }),
      expect.any(String)
    );
  });

  it('reordena al recibir una actualización de prioridad por Socket.IO', async () => {
    let socketCallbacks: UseEncargadoKanbanSocketOptions = {};
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketCallbacks = opts ?? {};
      return { conectado: true, ultimoEvento: null };
    });

    const baja = crearIncidente('baja', 'BAJA');
    const media = crearIncidente('media', 'MEDIA');
    const alta = crearIncidente('alta', 'ALTA');

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes: query?.estado === 'REPORTADO' ? [baja, media, alta] : [],
      paginacion:
        query?.estado === 'REPORTADO'
          ? { ...PAGINACION_VACIA, total: 3, totalPaginas: 1 }
          : PAGINACION_VACIA,
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO).toHaveLength(3);
    });

    act(() => {
      result.current.setFiltros((prev) => ({
        ...prev,
        ordenNivelAmenaza: 'prioridad',
      }));
    });

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.map((inc) => inc.id)).toEqual([
        'alta',
        'media',
        'baja',
      ]);
    });

    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'baja',
          codigo: 'INC-2026-baja',
          nuevoEstado: 'REPORTADO',
          prioridad: 'CRITICA',
          actualizadoEn: '2026-11-03T10:00:00Z',
        },
        emitidoEn: '2026-11-03T10:00:00Z',
      });
    });

    expect(result.current.columnas.REPORTADO.map((inc) => inc.id)).toEqual([
      'baja',
      'alta',
      'media',
    ]);
  });
});
