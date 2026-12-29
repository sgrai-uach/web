import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useIncidentesKanban } from '../useIncidentesKanban';
import * as incidentesService from '@/services/incidentesService';
import * as misionesService from '@/services/misionesService';
import {
  useEncargadoKanbanSocket,
  type UseEncargadoKanbanSocketOptions,
} from '../useEncargadoKanbanSocket';
import {
  clearTrazabilidadCache,
  getIncidentePorMision,
  setTrazabilidadEstado,
} from '@/lib/socket/trazabilidadStore';

vi.mock('@/services/incidentesService', () => ({
  listarIncidentes: vi.fn(),
  ESTADOS_KANBAN: ['REPORTADO', 'VERIFICANDO', 'EN_ATENCION', 'RESUELTO', 'NO_ABORDABLE'],
  DEFAULT_ENCARGADO_ID: '00000000-0000-4000-8000-000000000003',
}));

let socketCallbacks: UseEncargadoKanbanSocketOptions = {};

vi.mock('@/services/misionesService', () => ({
  obtenerDetalleMision: vi.fn(),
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

vi.mock('../useEncargadoKanbanSocket', () => ({
  useEncargadoKanbanSocket: vi.fn((opts) => {
    socketCallbacks = opts || {};
    return {
      conectado: true,
      ultimoEvento: null,
    };
  }),
}));

describe('useIncidentesKanban - HU-20 y BUG-04', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearTrazabilidadCache();
    socketCallbacks = {};
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketCallbacks = opts || {};
      return {
        conectado: true,
        ultimoEvento: null,
      };
    });
  });

  it('debe mover de columna e incrementar totalMisiones y actualizar paginacionColumna dinámicamente', async () => {
    const mockReportado: incidentesService.IncidenteResumen = {
      id: 'inc-100',
      codigo: 'INC-2026-100',
      codigoSeguimiento: '10001000',
      tipoAfectacion: 'Inundación',
      descripcion: 'Agua entrando al domicilio',
      direccion: 'Sector Isla Teja',
      latitud: -39.81,
      longitud: -73.25,
      estado: 'REPORTADO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Juan',
      cuadranteNombre: 'Isla Teja',
      totalMisiones: 0,
      creadoEn: '2026-10-01T10:00:00Z',
      actualizadoEn: '2026-10-01T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportado],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 10,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 10,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    // Esperar a que cargue
    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    expect(result.current.columnas.REPORTADO.length).toBe(1);
    expect(result.current.columnas.VERIFICANDO.length).toBe(0);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(1);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(0);

    // Mover a VERIFICANDO por despacho de patrulla
    act(() => {
      result.current.moverIncidenteAEstado('inc-100', 'VERIFICANDO');
    });

    // 1. Debe haber salido de REPORTADO y entrado a VERIFICANDO
    expect(result.current.columnas.REPORTADO.length).toBe(0);
    expect(result.current.columnas.VERIFICANDO.length).toBe(1);

    // 2. totalMisiones debe incrementarse (BUG-H20-WEB-04)
    const incidenteMovido = result.current.columnas.VERIFICANDO[0];
    expect(incidenteMovido.estado).toBe('VERIFICANDO');
    expect(incidenteMovido.totalMisiones).toBe(1);

    // 3. paginacionColumna debe actualizarse dinámicamente para ambas columnas (BUG-H20-WEB-04)
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(0);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(1);
  });

  it('debe actualizar inmediatamente tipología y prioridad con justificación ante evento incidente:actualizado (H37)', async () => {
    const mockIncidente: incidentesService.IncidenteResumen = {
      id: '50000000-0000-4000-8000-000000000001',
      codigo: 'INC-2026-001',
      codigoSeguimiento: '20260001',
      tipoAfectacion: 'Anegamiento menor',
      descripcion: 'Agua acumulada en frontis',
      direccion: 'Av. Alemania 450',
      latitud: -39.82,
      longitud: -73.23,
      estado: 'VERIFICANDO',
      prioridad: 'BAJA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'CHATBOT',
      informanteNombre: 'Carlos',
      cuadranteNombre: 'Isla Teja',
      totalMisiones: 1,
      creadoEn: '2026-11-10T02:00:00Z',
      actualizadoEn: '2026-11-10T02:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'VERIFICANDO') {
        return {
          exito: true,
          incidentes: [mockIncidente],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 10,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 10,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    });

    // Simular recepción de reclasificación presencial en terreno desde la patrulla
    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-001',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          tipoIncidenteId: '40000000-0000-4000-8000-000000000001',
          tipoAfectacion: 'Inundación',
          justificacion: 'Tras evaluación presencial se constata desborde de cauce con ingreso de agua a viviendas.',
          actualizadoEn: '2026-11-10T03:30:00.000Z',
        },
        emitidoEn: '2026-11-10T03:30:00.000Z',
      });
    });

    // Validar que la tarjeta se actualizó de inmediato en memoria
    const tarjetaActualizada = result.current.columnas.VERIFICANDO[0];
    expect(tarjetaActualizada.tipoAfectacion).toBe('Inundación');
    expect(tarjetaActualizada.prioridad).toBe('ALTA');
    expect(tarjetaActualizada.reclasificadoEnTerreno).toBe(true);
    expect(tarjetaActualizada.justificacionReclasificacion).toBe(
      'Tras evaluación presencial se constata desborde de cauce con ingreso de agua a viviendas.'
    );
  });

  it('debe marcar tieneMisionDespachada a true al despachar patrulla manteniéndose en REPORTADO (H69)', async () => {
    const mockReportado: incidentesService.IncidenteResumen = {
      id: 'inc-h69-1',
      codigo: 'INC-2026-691',
      codigoSeguimiento: '20260691',
      tipoAfectacion: 'Derrumbe',
      descripcion: 'Caída de tierra',
      direccion: 'Camino a Niebla km 5',
      latitud: -39.85,
      longitud: -73.35,
      estado: 'REPORTADO',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: null,
      cuadranteNombre: 'Costa',
      totalMisiones: 0,
      tieneMisionDespachada: false,
      creadoEn: '2026-11-10T02:00:00Z',
      actualizadoEn: '2026-11-10T02:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportado],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 10,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 10,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    // Marcar misión despachada
    act(() => {
      result.current.marcarIncidenteMisionDespachada('inc-h69-1', true);
    });

    // Debe permanecer en REPORTADO pero con tieneMisionDespachada en true
    expect(result.current.columnas.REPORTADO.length).toBe(1);
    expect(result.current.columnas.REPORTADO[0].tieneMisionDespachada).toBe(true);
    expect(result.current.columnas.VERIFICANDO.length).toBe(0);
  });

  it('debe manejar mision:rechazada manteniendo el incidente en REPORTADO y reseteando tieneMisionDespachada (H69)', async () => {
    const mockReportadoDespachado: incidentesService.IncidenteResumen = {
      id: 'inc-h69-2',
      codigo: 'INC-2026-692',
      codigoSeguimiento: '20260692',
      tipoAfectacion: 'Inundación',
      descripcion: 'Agua acumulada',
      direccion: 'Simpson 230',
      latitud: -39.83,
      longitud: -73.22,
      estado: 'REPORTADO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: null,
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      tieneMisionDespachada: true,
      creadoEn: '2026-11-10T02:00:00Z',
      actualizadoEn: '2026-11-10T02:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportadoDespachado],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 10,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 10,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const mockOnMisionRechazada = vi.fn();
    const { result } = renderHook(() =>
      useIncidentesKanban({ onMisionRechazada: mockOnMisionRechazada })
    );

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    // Simular recepción de evento de rechazo de patrulla
    act(() => {
      socketCallbacks.onMisionRechazada?.({
        misionId: 'mis-rechazada-1',
        codigo: 'MIS-2026-0099',
        tipoMision: 'VERIFICACION',
        motivo: 'Patrulla sin vehículo operativo disponible en este momento',
        incidenteId: 'inc-h69-2',
        incidenteCodigo: 'INC-2026-692',
        rechazadoEn: '2026-11-10T04:00:00Z',
      });
    });

    expect(mockOnMisionRechazada).toHaveBeenCalledTimes(1);
    const incidentePostRechazo = result.current.columnas.REPORTADO[0];
    expect(incidentePostRechazo.estado).toBe('REPORTADO');
    expect(incidentePostRechazo.tieneMisionDespachada).toBe(false);
  });

  it('debe reclasificar automáticamente a la columna VERIFICANDO si un incidente recibido en REPORTADO tiene tieneMisionEnCurso: true', async () => {
    const mockIncidenteEnCurso: incidentesService.IncidenteResumen = {
      id: 'inc-en-curso-1',
      codigo: 'INC-592395-562',
      codigoSeguimiento: '592395562',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Agua en patio',
      direccion: 'Arauco 642, Villa Coltauco',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Vecino',
      cuadranteNombre: 'Valdivia',
      totalMisiones: 1,
      tieneMisionDespachada: false,
      tieneMisionEnCurso: true,
      creadoEn: '2026-11-10T10:00:00Z',
      actualizadoEn: '2026-11-10T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockIncidenteEnCurso],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 10,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 10,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      // Debe haber sido extraído de REPORTADO y colocado en VERIFICANDO
      expect(result.current.columnas.REPORTADO.length).toBe(0);
      expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    });

    const incVerificando = result.current.columnas.VERIFICANDO[0];
    expect(incVerificando.codigo).toBe('INC-592395-562');
    expect(incVerificando.estado).toBe('VERIFICANDO');
  });

  it('debe mover automáticamente a NO_ABORDABLE con motivo y fechaCierre al recibir dictamen NO_ABORDABLE (H39)', async () => {
    const mockIncidenteVerificando: incidentesService.IncidenteResumen = {
      id: 'inc-h39-noab',
      codigo: 'INC-2026-390',
      codigoSeguimiento: '20260390',
      tipoAfectacion: 'Derrumbe',
      descripcion: 'Posible deslizamiento en quebrada',
      direccion: 'Parcela privada s/n',
      latitud: -39.84,
      longitud: -73.26,
      estado: 'VERIFICANDO',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'LLAMADA_TELEFONICA',
      informanteNombre: 'Rosa',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      tieneMisionEnCurso: true,
      creadoEn: '2026-11-15T09:00:00Z',
      actualizadoEn: '2026-11-15T09:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'VERIFICANDO') {
        return {
          exito: true,
          incidentes: [mockIncidenteVerificando],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    });

    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-h39-noab',
          codigo: 'INC-2026-390',
          nuevoEstado: 'NO_ABORDABLE',
          prioridad: 'MEDIA',
          dictamen: 'NO_ABORDABLE',
          motivoNoAbordable: 'Faja fiscal concesionada externa sin afectación municipal.',
          fechaCierre: '2026-11-15T10:45:00Z',
          verificado: true,
          actualizadoEn: '2026-11-15T10:45:00Z',
        },
        emitidoEn: '2026-11-15T10:45:00Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO.length).toBe(0);
    expect(result.current.columnas.NO_ABORDABLE.length).toBe(1);
    const tarjetaNoAbordable = result.current.columnas.NO_ABORDABLE[0];
    expect(tarjetaNoAbordable.estado).toBe('NO_ABORDABLE');
    expect(tarjetaNoAbordable.dictamenTerreno).toBe('NO_ABORDABLE');
    expect(tarjetaNoAbordable.motivoNoAbordable).toBe(
      'Faja fiscal concesionada externa sin afectación municipal.'
    );
    expect(tarjetaNoAbordable.fechaCierre).toBe('2026-11-15T10:45:00Z');
    expect(tarjetaNoAbordable.tieneMisionEnCurso).toBe(false);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(0);
    expect(result.current.paginacionColumna.NO_ABORDABLE?.total).toBe(1);
  });

  it('debe mantener en VERIFICANDO al tope con verificado: true y FIBE al recibir dictamen REQUIERE_CUADRILLA (H39)', async () => {
    const mockIncSinVerificar: incidentesService.IncidenteResumen = {
      id: 'inc-sin-verif',
      codigo: 'INC-2026-391',
      codigoSeguimiento: '20260391',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Agua en patio',
      direccion: 'Calle A 123',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'VERIFICANDO',
      prioridad: 'BAJA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: null,
      cuadranteNombre: 'Norte',
      totalMisiones: 1,
      verificado: false,
      creadoEn: '2026-11-15T12:00:00Z',
      actualizadoEn: '2026-11-15T12:00:00Z',
    };

    const mockIncACerrar: incidentesService.IncidenteResumen = {
      ...mockIncSinVerificar,
      id: 'inc-cierre-cuadrilla',
      codigo: 'INC-2026-392',
      codigoSeguimiento: '20260392',
      tieneMisionEnCurso: true,
      creadoEn: '2026-11-15T08:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'VERIFICANDO') {
        return {
          exito: true,
          incidentes: [mockIncSinVerificar, mockIncACerrar],
          paginacion: {
            total: 2,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO.length).toBe(2);
    });

    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-cierre-cuadrilla',
          codigo: 'INC-2026-392',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          verificado: true,
          requiereAsistenciaSocial: true,
          dictamen: 'REQUIERE_CUADRILLA',
          actualizadoEn: '2026-11-15T12:30:00Z',
        },
        emitidoEn: '2026-11-15T12:30:00Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO.length).toBe(2);
    const primero = result.current.columnas.VERIFICANDO[0];
    expect(primero.id).toBe('inc-cierre-cuadrilla');
    expect(primero.verificado).toBe(true);
    expect(primero.prioridad).toBe('ALTA');
    expect(primero.requiereAsistenciaSocial).toBe(true);
    expect(primero.dictamenTerreno).toBe('REQUIERE_CUADRILLA');
    expect(primero.tieneMisionEnCurso).toBe(false);
  });

  it('BUG-H35-WEB-07: resuelve el vínculo misión-incidente vía obtenerDetalleMision solo si la misión no estaba vinculada', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementationOnce((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    vi.mocked(incidentesService.listarIncidentes).mockResolvedValue({
      exito: true,
      incidentes: [],
      paginacion: {
        total: 0,
        pagina: 1,
        limite: 10,
        totalPaginas: 0,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    });

    vi.mocked(misionesService.obtenerDetalleMision).mockResolvedValue({
      exito: true,
      datos: {
        id: 'mis-nueva-99',
        codigo: 'MIS-2026-0099',
        titulo: 'Verificación en terreno',
        descripcion: null,
        tipoMision: 'VERIFICACION',
        estado: 'DESPACHADA',
        prioridad: 'ALTA',
        justificacionRechazo: null,
        fechaInicio: null,
        fechaCierre: null,
        creadoEn: '2026-11-12T10:00:00Z',
        actualizadoEn: '2026-11-12T10:00:00Z',
        creadoPor: null,
        encargado: null,
        incidente: {
          id: 'inc-resuelto-99',
          codigo: 'INC-2026-0099',
          tipoAfectacion: 'Inundación',
          direccion: 'Av. España 123',
          estado: 'VERIFICANDO',
          prioridad: 'ALTA',
        },
        prevencion: null,
        cuadrilla: null,
        patrulla: null,
        bitacoraTiempos: [],
        reportesTerreno: [],
      },
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(socketOptions?.onNotificacionTrazabilidadActualizada).toBeDefined();
    });

    act(() => {
      setTrazabilidadEstado('mis-nueva-99', 'RECIBIDA');
      socketOptions?.onNotificacionTrazabilidadActualizada?.({
        notificacionId: 'notif-99',
        misionId: 'mis-nueva-99',
        patrullaId: 'pat-1',
        estado: 'RECIBIDA',
      });
    });

    await waitFor(() => {
      expect(misionesService.obtenerDetalleMision).toHaveBeenCalledWith(
        'mis-nueva-99',
        '00000000-0000-4000-8000-000000000003'
      );
      expect(getIncidentePorMision('mis-nueva-99')).toBe('inc-resuelto-99');
      expect(result.current.trazabilidadPorIncidente['inc-resuelto-99']).toBe('RECIBIDA');
    });

    // Segunda notificación para la misma misión ya vinculada no debe consultar nuevamente la API
    vi.mocked(misionesService.obtenerDetalleMision).mockClear();
    act(() => {
      setTrazabilidadEstado('mis-nueva-99', 'LEIDA');
      socketOptions?.onNotificacionTrazabilidadActualizada?.({
        notificacionId: 'notif-99',
        misionId: 'mis-nueva-99',
        patrullaId: 'pat-1',
        estado: 'LEIDA',
      });
    });

    expect(misionesService.obtenerDetalleMision).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(result.current.trazabilidadPorIncidente['inc-resuelto-99']).toBe('LEIDA');
    });
  });

  it('debe revertir el incidente a REPORTADO, limpiar tieneMisionDespachada y actualizar contadores ante mision:rechazada (HU-69)', async () => {
    const mockVerificando: incidentesService.IncidenteResumen = {
      id: 'inc-200',
      codigo: 'INC-2026-200',
      codigoSeguimiento: '20002000',
      tipoAfectacion: 'Derrumbe',
      descripcion: 'Deslizamiento de tierra',
      direccion: 'Av. Picarte 1200',
      latitud: -39.82,
      longitud: -73.23,
      estado: 'VERIFICANDO',
      prioridad: 'CRITICA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'María',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      tieneMisionDespachada: true,
      creadoEn: '2026-10-01T11:00:00Z',
      actualizadoEn: '2026-10-01T11:00:00Z',
    };

    const onMisionRechazadaCallback = vi.fn();

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'VERIFICANDO') {
        return {
          exito: true,
          incidentes: [mockVerificando],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() =>
      useIncidentesKanban({ onMisionRechazada: onMisionRechazadaCallback })
    );

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    });

    const calls = vi.mocked(useEncargadoKanbanSocket).mock.calls;
    const socketOptions = calls[calls.length - 1]?.[0] as UseEncargadoKanbanSocketOptions;
    expect(socketOptions?.onMisionRechazada).toBeDefined();

    const payloadRechazo = {
      misionId: 'mis-200',
      codigo: 'MIS-2026-200',
      tipoMision: 'VERIFICACION',
      motivo: 'Patrulla con falla mecánica',
      justificacionRechazo: 'Patrulla con falla mecánica',
      incidenteId: 'inc-200',
      incidenteCodigo: 'INC-2026-200',
      rechazadoEn: '2026-10-01T12:00:00Z',
    };

    await act(async () => {
      socketOptions.onMisionRechazada?.(payloadRechazo);
    });

    expect(result.current.columnas.VERIFICANDO.length).toBe(0);
    expect(result.current.columnas.REPORTADO.length).toBe(1);

    const incidenteRevertido = result.current.columnas.REPORTADO[0];
    expect(incidenteRevertido.id).toBe('inc-200');
    expect(incidenteRevertido.estado).toBe('REPORTADO');
    expect(incidenteRevertido.tieneMisionDespachada).toBe(false);

    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(0);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(1);
    expect(onMisionRechazadaCallback).toHaveBeenCalledWith(payloadRechazo);
  });

  it('debe preservar tieneMisionDespachada tras invocar recargar() (BUG-H69-WEB-03)', async () => {
    const mockReportado: incidentesService.IncidenteResumen = {
      id: 'inc-300',
      codigo: 'INC-2026-300',
      codigoSeguimiento: '30003000',
      tipoAfectacion: 'Árbol caído',
      descripcion: 'Obstrucción de vía',
      direccion: 'Sector Costanera',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Carlos',
      cuadranteNombre: 'Costa',
      totalMisiones: 0,
      creadoEn: '2026-10-01T09:00:00Z',
      actualizadoEn: '2026-10-01T09:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [{ ...mockReportado }],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    act(() => {
      result.current.marcarIncidenteMisionDespachada('inc-300', true);
    });

    expect(result.current.columnas.REPORTADO[0].tieneMisionDespachada).toBe(true);

    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.columnas.REPORTADO[0].tieneMisionDespachada).toBe(true);
  });

  it('debe exponer el mensaje de error cuando listarIncidentes falla con error 500 en lugar de mostrar el tablero vacío silenciosamente', async () => {
    vi.mocked(incidentesService.listarIncidentes).mockResolvedValue({
      exito: false,
      incidentes: [],
      codigoError: 500,
      mensaje: 'Error interno del servidor al listar incidentes',
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    expect(result.current.esForbidden).toBe(false);
    expect(result.current.error).toBe('Error interno del servidor al listar incidentes');
  });

  it('HU-41: revierte incidente verificado desde EN_ATENCION hacia VERIFICANDO ante mision:rechazada de cuadrilla', async () => {
    const mockEnAtencion: incidentesService.IncidenteResumen = {
      id: 'inc-cuad-1',
      codigo: 'INC-2026-0001',
      codigoSeguimiento: '10001000',
      tipoAfectacion: 'Inundación',
      descripcion: 'Aniego en calzada',
      direccion: 'Av. Picarte 500',
      latitud: -39.814,
      longitud: -73.245,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Juan',
      cuadranteNombre: 'Norte',
      totalMisiones: 2,
      verificado: true,
      creadoEn: '2026-11-16T20:00:00Z',
      actualizadoEn: '2026-11-16T20:00:00Z',
    };

    const onMisionRechazadaCallback = vi.fn();

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockEnAtencion],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() =>
      useIncidentesKanban({ onMisionRechazada: onMisionRechazadaCallback })
    );

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    const calls = vi.mocked(useEncargadoKanbanSocket).mock.calls;
    const socketOptions = calls[calls.length - 1]?.[0] as UseEncargadoKanbanSocketOptions;

    const payloadRechazo = {
      misionId: 'mis-cuad-1',
      codigo: 'MIS-2026-0005',
      tipoMision: 'ATENCION_CUADRILLA',
      motivo: 'Camión tolva presenta falla hidráulica en ruta de salida desde base.',
      justificacionRechazo: 'Camión tolva presenta falla hidráulica en ruta de salida desde base.',
      cuadrillaId: 'cuad-1',
      cuadrillaNombre: 'Cuadrilla Vías y Canales 1',
      incidenteId: 'inc-cuad-1',
      incidenteCodigo: 'INC-2026-0001',
      rechazadoEn: '2026-11-16T23:15:00.000Z',
    };

    act(() => {
      socketOptions?.onMisionRechazada?.(payloadRechazo);
    });

    expect(result.current.columnas.EN_ATENCION.length).toBe(0);
    expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    expect(result.current.columnas.VERIFICANDO[0].estado).toBe('VERIFICANDO');
    expect(result.current.columnas.VERIFICANDO[0].verificado).toBe(true);
    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(0);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(1);
    expect(onMisionRechazadaCallback).toHaveBeenCalledWith(payloadRechazo);
  });

  it('HU-41: revierte incidente sin verificación previa desde EN_ATENCION hacia REPORTADO ante mision:rechazada de cuadrilla', async () => {
    const mockDirecto: incidentesService.IncidenteResumen = {
      id: 'inc-cuad-2',
      codigo: 'INC-2026-0002',
      codigoSeguimiento: '20002000',
      tipoAfectacion: 'Árbol caído',
      descripcion: 'Obstrucción de vía',
      direccion: 'Sector Costanera',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Pedro',
      cuadranteNombre: 'Costa',
      totalMisiones: 1,
      verificado: false,
      creadoEn: '2026-11-16T20:00:00Z',
      actualizadoEn: '2026-11-16T20:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockDirecto],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    const calls = vi.mocked(useEncargadoKanbanSocket).mock.calls;
    const socketOptions = calls[calls.length - 1]?.[0] as UseEncargadoKanbanSocketOptions;

    act(() => {
      socketOptions?.onMisionRechazada?.({
        misionId: 'mis-cuad-2',
        codigo: 'MIS-2026-0006',
        tipoMision: 'ATENCION_CUADRILLA',
        motivo: 'Motosierra con avería en ruta',
        cuadrillaId: 'cuad-2',
        cuadrillaNombre: 'Cuadrilla Poda 2',
        incidenteId: 'inc-cuad-2',
        incidenteCodigo: 'INC-2026-0002',
      });
    });

    expect(result.current.columnas.EN_ATENCION.length).toBe(0);
    expect(result.current.columnas.REPORTADO.length).toBe(1);
    expect(result.current.columnas.REPORTADO[0].estado).toBe('REPORTADO');
    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(0);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(1);
  });


  it('debe exponer el mensaje de error cuando listarIncidentes falla con error 500 en lugar de mostrar el tablero vacío silenciosamente', async () => {
    vi.mocked(incidentesService.listarIncidentes).mockResolvedValue({
      exito: false,
      incidentes: [],
      codigoError: 500,
      mensaje: 'Error interno del servidor al listar incidentes',
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    expect(result.current.esForbidden).toBe(false);
    expect(result.current.error).toBe('Error interno del servidor al listar incidentes');
  });

  it('BUG-H37-WEB-01: NO debe marcar verificado ni reclasificadoEnTerreno ni duplicar totalMisiones ante incidente:actualizado sin reclasificación', async () => {
    const mockReportadoConMision: incidentesService.IncidenteResumen = {
      id: 'inc-h37-01',
      codigo: 'INC-2026-3701',
      codigoSeguimiento: '37013701',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Agua en calle',
      direccion: 'Calle Picarte 100',
      latitud: -39.814,
      longitud: -73.245,
      estado: 'REPORTADO',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Luis',
      cuadranteNombre: 'Centro',
      totalMisiones: 1,
      tieneMisionDespachada: true,
      tieneMisionEnCurso: false,
      verificado: false,
      reclasificadoEnTerreno: false,
      creadoEn: '2026-11-10T10:00:00Z',
      actualizadoEn: '2026-11-10T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportadoConMision],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-h37-01',
          codigo: 'INC-2026-3701',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'MEDIA',
          actualizadoEn: '2026-11-10T10:05:00Z',
        },
        emitidoEn: '2026-11-10T10:05:00Z',
      });
    });

    expect(result.current.columnas.REPORTADO.length).toBe(0);
    expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    const movido = result.current.columnas.VERIFICANDO[0];
    expect(movido.verificado).toBe(false);
    expect(movido.reclasificadoEnTerreno).toBe(false);
    expect(movido.tieneMisionDespachada).toBe(false);
    expect(movido.tieneMisionEnCurso).toBe(true);
    expect(movido.totalMisiones).toBe(1);
  });

  it('debe revertir el incidente a REPORTADO, limpiar tieneMisionDespachada y actualizar contadores ante mision:rechazada (HU-69)', async () => {
    const mockVerificando: incidentesService.IncidenteResumen = {
      id: 'inc-200',
      codigo: 'INC-2026-200',
      codigoSeguimiento: '20002000',
      tipoAfectacion: 'Derrumbe',
      descripcion: 'Deslizamiento de tierra',
      direccion: 'Av. Picarte 1200',
      latitud: -39.82,
      longitud: -73.23,
      estado: 'VERIFICANDO',
      prioridad: 'CRITICA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'María',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      tieneMisionDespachada: true,
      creadoEn: '2026-10-01T11:00:00Z',
      actualizadoEn: '2026-10-01T11:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'VERIFICANDO') {
        return {
          exito: true,
          incidentes: [mockVerificando],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const onMisionRechazadaCallback = vi.fn();
    const { result } = renderHook(() =>
      useIncidentesKanban({ onMisionRechazada: onMisionRechazadaCallback })
    );

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    });

    const calls = vi.mocked(useEncargadoKanbanSocket).mock.calls;
    const socketOptions = calls[calls.length - 1]?.[0] as UseEncargadoKanbanSocketOptions;
    expect(socketOptions?.onMisionRechazada).toBeDefined();

    const payloadRechazo = {
      misionId: 'mis-200',
      codigo: 'MIS-2026-200',
      tipoMision: 'VERIFICACION',
      motivo: 'Patrulla con falla mecánica',
      justificacionRechazo: 'Patrulla con falla mecánica',
      incidenteId: 'inc-200',
      incidenteCodigo: 'INC-2026-200',
      rechazadoEn: '2026-10-01T12:00:00Z',
    };

    await act(async () => {
      socketOptions.onMisionRechazada?.(payloadRechazo);
    });

    expect(result.current.columnas.VERIFICANDO.length).toBe(0);
    expect(result.current.columnas.REPORTADO.length).toBe(1);

    const incidenteRevertido = result.current.columnas.REPORTADO[0];
    expect(incidenteRevertido.id).toBe('inc-200');
    expect(incidenteRevertido.estado).toBe('REPORTADO');
    expect(incidenteRevertido.tieneMisionDespachada).toBe(false);

    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(0);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(1);
    expect(onMisionRechazadaCallback).toHaveBeenCalledWith(payloadRechazo);
  });

  it('debe preservar tieneMisionDespachada tras invocar recargar() (BUG-H69-WEB-03)', async () => {
    const mockReportado: incidentesService.IncidenteResumen = {
      id: 'inc-300',
      codigo: 'INC-2026-300',
      codigoSeguimiento: '30003000',
      tipoAfectacion: 'Árbol caído',
      descripcion: 'Obstrucción de vía',
      direccion: 'Sector Costanera',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Carlos',
      cuadranteNombre: 'Costa',
      totalMisiones: 0,
      creadoEn: '2026-10-01T09:00:00Z',
      actualizadoEn: '2026-10-01T09:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [{ ...mockReportado }],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    act(() => {
      result.current.marcarIncidenteMisionDespachada('inc-300', true);
    });

    expect(result.current.columnas.REPORTADO[0].tieneMisionDespachada).toBe(true);

    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.columnas.REPORTADO[0].tieneMisionDespachada).toBe(true);
  });

  it('HU-41: revierte incidente sin verificación previa desde EN_ATENCION hacia REPORTADO ante mision:rechazada de cuadrilla', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const mockDirecto: incidentesService.IncidenteResumen = {
      id: 'inc-cuad-2',
      codigo: 'INC-2026-0002',
      codigoSeguimiento: '20002000',
      tipoAfectacion: 'Árbol caído',
      descripcion: 'Obstrucción de vía',
      direccion: 'Sector Costanera',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Pedro',
      cuadranteNombre: 'Costa',
      totalMisiones: 1,
      verificado: false,
      creadoEn: '2026-11-16T20:00:00Z',
      actualizadoEn: '2026-11-16T20:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockDirecto],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    act(() => {
      socketOptions?.onMisionRechazada?.({
        misionId: 'mis-cuad-2',
        codigo: 'MIS-2026-0006',
        tipoMision: 'ATENCION_CUADRILLA',
        motivo: 'Motosierra con avería en ruta',
        cuadrillaId: 'cuad-2',
        cuadrillaNombre: 'Cuadrilla Poda 2',
        incidenteId: 'inc-cuad-2',
        incidenteCodigo: 'INC-2026-0002',
      });
    });

    expect(result.current.columnas.EN_ATENCION.length).toBe(0);
    expect(result.current.columnas.REPORTADO.length).toBe(1);
    expect(result.current.columnas.REPORTADO[0].estado).toBe('REPORTADO');
    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(0);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(1);
  });

  it('HU-40: mueve el incidente a EN_ATENCION, emite Toast sin duplicados e invoca onMisionAceptada al aceptar misión de cuadrilla', async () => {
    const mockReportado: incidentesService.IncidenteResumen = {
      id: 'inc-400',
      codigo: 'INC-2026-400',
      codigoSeguimiento: '40004000',
      tipoAfectacion: 'Inundación',
      descripcion: 'Anegamiento en calzada',
      direccion: 'Av. Alemania 500',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Luis',
      cuadranteNombre: 'Norte',
      totalMisiones: 1,
      tieneMisionDespachada: true,
      creadoEn: '2026-11-22T10:00:00Z',
      actualizadoEn: '2026-11-22T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportado],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const onMisionAceptada = vi.fn();
    const { result } = renderHook(() =>
      useIncidentesKanban({ onMisionAceptada })
    );

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    const calls = vi.mocked(useEncargadoKanbanSocket).mock.calls;
    const socketOptions = calls[calls.length - 1]?.[0] as UseEncargadoKanbanSocketOptions;
    expect(socketOptions?.onMisionActualizada).toBeDefined();

    const payloadAceptacion = {
      misionId: 'mis-400',
      codigo: 'MIS-2026-0400',
      estado: 'EN_CURSO',
      tipoMision: 'ATENCION_CUADRILLA',
      cuadrillaId: 'cuad-400',
      incidenteId: 'inc-400',
      hito: {
        id: 'hito-400',
        hito: 'MISION_ACEPTADA',
        descripcion: 'Misión Aceptada por Cuadrilla',
      },
    };

    act(() => {
      socketOptions.onMisionActualizada?.(payloadAceptacion);
      socketOptions.onMisionHitoRegistrado?.({
        misionId: 'mis-400',
        codigoMision: 'MIS-2026-0400',
        hito: 'MISION_ACEPTADA',
        descripcion: 'Misión Aceptada por Cuadrilla',
        registradoEn: '2026-11-22T15:00:00Z',
        nuevoEstadoMision: 'EN_CURSO',
      });
    });

    expect(result.current.columnas.REPORTADO.length).toBe(0);
    expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    expect(result.current.columnas.EN_ATENCION[0].tieneMisionDespachada).toBe(false);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(0);
    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(1);
    expect(toastMock.showInfo).toHaveBeenCalledTimes(1);
    expect(toastMock.showInfo).toHaveBeenCalledWith(
      expect.stringContaining('MIS-2026-0400'),
      'Asignación Aceptada por Cuadrilla'
    );
    expect(onMisionAceptada).toHaveBeenCalledWith(payloadAceptacion);
  });

  it('HU-42: resuelve incidenteId vía obtenerDetalleMision ante LLEGADA_TERRENO sin incidenteId previo, actualiza cuadrillaEnTerreno y no dispara toast falso de aceptación', async () => {
    clearTrazabilidadCache();

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query?.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [
            {
              id: 'inc-h42-live',
              codigo: 'INC-2026-0420',
              codigoSeguimiento: 'SEG-420',
              tipoAfectacion: 'Inundación',
              descripcion: 'Agua en calzada',
              direccion: 'Av. Picarte 1500',
              latitud: -39.82,
              longitud: -73.24,
              estado: 'EN_ATENCION',
              prioridad: 'ALTA',
              requiereAsistenciaSocial: false,
              fuenteOrigen: 'CALL_CENTER',
              informanteNombre: 'Vecino',
              cuadranteNombre: 'Sur',
              totalMisiones: 1,
              cuadrillaEnTerreno: false,
              tieneMisionEnCurso: true,
              creadoEn: '2026-12-01T10:00:00Z',
              actualizadoEn: '2026-12-01T10:00:00Z',
            },
          ],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }

      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    vi.mocked(misionesService.obtenerDetalleMision).mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'mis-h42-live',
        codigo: 'MIS-2026-0420',
        titulo: 'Atención inundación',
        descripcion: null,
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'EN_CURSO',
        prioridad: 'ALTA',
        justificacionRechazo: null,
        fechaInicio: '2026-12-01T12:00:00Z',
        fechaCierre: null,
        creadoEn: '2026-12-01T11:00:00Z',
        actualizadoEn: '2026-12-01T12:00:00Z',
        creadoPor: null,
        encargado: null,
        incidente: {
          id: 'inc-h42-live',
          codigo: 'INC-2026-0420',
          codigoSeguimiento: 'SEG-420',
          tipoAfectacion: 'Inundación',
          descripcion: null,
          direccion: 'Av. Picarte 1500',
          latitud: -39.82,
          longitud: -73.24,
          estado: 'EN_ATENCION',
          prioridad: 'ALTA',
          requiereAsistenciaSocial: false,
          cuadranteNombre: 'Sur',
        },
        prevencion: null,
        cuadrilla: null,
        patrulla: null,
        bitacoraTiempos: [],
        reportesTerreno: [],
      },
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    const calls = vi.mocked(useEncargadoKanbanSocket).mock.calls;
    const socketOptions = calls[calls.length - 1]?.[0] as UseEncargadoKanbanSocketOptions;

    await act(async () => {
      socketOptions.onMisionHitoRegistrado?.({
        misionId: 'mis-h42-live',
        codigoMision: 'MIS-2026-0420',
        hito: 'LLEGADA_TERRENO',
        descripcion: 'Cuadrilla reportó llegada a terreno',
        latitud: -39.82,
        longitud: -73.24,
        registradoPor: { id: 'usr-1', nombre: 'Delegado Sur' },
        registradoEn: '2026-12-01T12:00:00Z',
        nuevoEstadoMision: 'EN_CURSO',
      });
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION[0].cuadrillaEnTerreno).toBe(true);
    });
    expect(getIncidentePorMision('mis-h42-live')).toBe('inc-h42-live');

    act(() => {
      socketOptions.onMisionActualizada?.({
        id: 'mis-h42-live',
        misionId: 'mis-h42-live',
        codigo: 'MIS-2026-0420',
        estado: 'EN_CURSO',
        tipoMision: 'ATENCION_CUADRILLA',
        cuadrillaId: 'cuad-1',
        hito: {
          hito: 'LLEGADA_TERRENO',
          descripcion: 'Llegada a terreno',
        },
      });
    });

    expect(toastMock.showInfo).toHaveBeenCalledTimes(1);
    expect(toastMock.showInfo).toHaveBeenCalledWith(
      expect.stringContaining('MIS-2026-0420'),
      'Llegada a Terreno'
    );
  });

  it('BUG-H38-WEB-02: evento sintético sin prioridad conserva prioridad y verificado del incidente en Kanban', async () => {
    const mockReportadoCritica: incidentesService.IncidenteResumen = {
      id: 'inc-h38-sint-1',
      codigo: 'INC-2026-3802',
      codigoSeguimiento: '38023802',
      tipoAfectacion: 'Inundación',
      descripcion: 'Agua en vivienda',
      direccion: 'Av. Francia 200',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'CRITICA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Ana',
      cuadranteNombre: 'Centro',
      totalMisiones: 1,
      verificado: false,
      creadoEn: '2026-11-10T10:00:00Z',
      actualizadoEn: '2026-11-10T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportadoCritica],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        esSintetico: true,
        datos: {
          id: 'inc-h38-sint-1',
          codigo: 'INC-2026-3802',
          nuevoEstado: 'VERIFICANDO',
          actualizadoEn: '2026-11-10T10:05:00Z',
        },
        emitidoEn: '2026-11-10T10:05:00Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    const movido = result.current.columnas.VERIFICANDO[0];
    expect(movido.prioridad).toBe('CRITICA');
    expect(movido.verificado).toBe(false);
  });

  it('BUG-H41-WEB-03: inicializa paginacionColumna desde null, recarga si el incidente no está en memoria y preserva verificado al volver EN_ATENCION -> VERIFICANDO', async () => {
    const mockEnAtencionSinVerifLocal: incidentesService.IncidenteResumen = {
      id: 'inc-h41-w03',
      codigo: 'INC-2026-4103',
      codigoSeguimiento: '41034103',
      tipoAfectacion: 'Inundación',
      descripcion: 'Aniego en vía pública',
      direccion: 'Av. Ramón Picarte 1200',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Laura',
      cuadranteNombre: 'Norte',
      totalMisiones: 2,
      verificado: false,
      creadoEn: '2026-11-16T20:00:00Z',
      actualizadoEn: '2026-11-16T20:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockEnAtencionSinVerifLocal],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: false,
        incidentes: [],
        mensaje: 'Sin datos',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    expect(result.current.paginacionColumna.REPORTADO).toBeNull();

    // 1. mision:rechazada con paginacionColumna.REPORTADO en null inicializa el contador
    act(() => {
      socketCallbacks.onMisionRechazada?.({
        misionId: 'mis-w03-1',
        codigo: 'MIS-2026-4103',
        tipoMision: 'ATENCION_CUADRILLA',
        motivo: 'Falla mecánica',
        cuadrillaId: 'cuad-1',
        incidenteId: 'inc-h41-w03',
      });
    });

    expect(result.current.columnas.REPORTADO.length).toBe(1);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(1);

    // 2. incidente:actualizado devolviendo a VERIFICANDO desde EN_ATENCION marca verificado: true
    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-h41-w03',
          codigo: 'INC-2026-4103',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          verificado: true,
          actualizadoEn: '2026-11-16T23:16:00Z',
        },
        emitidoEn: '2026-11-16T23:16:00Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    expect(result.current.columnas.VERIFICANDO[0].verificado).toBe(true);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(1);

    // 3. mision:rechazada sobre un incidente fuera de memoria dispara recarga silenciosa
    const llamadasAntes = vi.mocked(incidentesService.listarIncidentes).mock.calls.length;
    act(() => {
      socketCallbacks.onMisionRechazada?.({
        misionId: 'mis-fuera-mem',
        codigo: 'MIS-2026-9999',
        tipoMision: 'ATENCION_CUADRILLA',
        motivo: 'Falla en ruta',
        cuadrillaId: 'cuad-2',
        incidenteId: 'inc-fuera-de-memoria',
      });
    });

    await waitFor(() => {
      expect(vi.mocked(incidentesService.listarIncidentes).mock.calls.length).toBeGreaterThan(
        llamadasAntes
      );
    });
  });

  it('BUG-INT-29: moverIncidenteAEstado desde VERIFICANDO hacia EN_ATENCION actualiza la paginación de la columna origen real', async () => {
    const mockReportado: incidentesService.IncidenteResumen = {
      id: 'inc-rep-keep',
      codigo: 'INC-2026-9001',
      codigoSeguimiento: '90019001',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Anegamiento en calzada',
      direccion: 'Av. Picarte 500',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Rosa',
      cuadranteNombre: 'Centro',
      totalMisiones: 0,
      creadoEn: '2026-11-25T10:00:00Z',
      actualizadoEn: '2026-11-25T10:00:00Z',
    };

    const mockVerificando: incidentesService.IncidenteResumen = {
      ...mockReportado,
      id: 'inc-verif-move',
      codigo: 'INC-2026-9002',
      codigoSeguimiento: '90029002',
      estado: 'VERIFICANDO',
      totalMisiones: 1,
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportado],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      if (query.estado === 'VERIFICANDO') {
        return {
          exito: true,
          incidentes: [mockVerificando],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
      expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    });

    act(() => {
      result.current.moverIncidenteAEstado('inc-verif-move', 'EN_ATENCION');
    });

    expect(result.current.columnas.REPORTADO.length).toBe(1);
    expect(result.current.columnas.VERIFICANDO.length).toBe(0);
    expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(1);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(0);
    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(1);
  });

  it('BUG-INT-29: incidente:actualizado actualiza paginacionColumna y enriquece tipoAnterior desde columnasRef sin depender de updater síncrono', async () => {
    const mockReportado: incidentesService.IncidenteResumen = {
      id: 'inc-sock-29',
      codigo: 'INC-2026-9029',
      codigoSeguimiento: '90299029',
      tipoAfectacion: 'Anegamiento menor',
      descripcion: 'Agua acumulada',
      direccion: 'Av. Francia 900',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Pedro',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      tieneMisionDespachada: true,
      creadoEn: '2026-11-25T10:00:00Z',
      actualizadoEn: '2026-11-25T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'REPORTADO') {
        return {
          exito: true,
          incidentes: [mockReportado],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const onIncidenteActualizadoSocket = vi.fn();
    const { result } = renderHook(() =>
      useIncidentesKanban({ onIncidenteActualizadoSocket })
    );

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO.length).toBe(1);
    });

    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-sock-29',
          codigo: 'INC-2026-9029',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          tipoAfectacion: 'Inundación',
          justificacion: 'Desborde de estero confirmado en terreno.',
          actualizadoEn: '2026-11-25T10:15:00Z',
        },
        emitidoEn: '2026-11-25T10:15:00Z',
      });
    });

    expect(result.current.paginacionColumna.REPORTADO?.total).toBe(0);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(1);
    expect(onIncidenteActualizadoSocket).toHaveBeenCalledWith(
      expect.objectContaining({
        datos: expect.objectContaining({
          id: 'inc-sock-29',
          tipoAnterior: 'Anegamiento menor',
          tipoAfectacion: 'Inundación',
        }),
      })
    );
  });

  it('BUG-INT-33: evita doble conteo en paginacionColumna cuando mision:rechazada e incidente:actualizado llegan en el mismo lote React 19', async () => {
    const mockEnAtencion: incidentesService.IncidenteResumen = {
      id: 'inc-batch-33',
      codigo: 'INC-2026-3301',
      codigoSeguimiento: '33013301',
      tipoAfectacion: 'Inundación',
      descripcion: 'Aniego en calzada',
      direccion: 'Av. Picarte 500',
      latitud: -39.814,
      longitud: -73.245,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Juan',
      cuadranteNombre: 'Norte',
      totalMisiones: 2,
      verificado: true,
      tieneMisionDespachada: true,
      tieneMisionEnCurso: true,
      creadoEn: '2026-11-26T10:00:00Z',
      actualizadoEn: '2026-11-26T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockEnAtencion],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    // Secuencia exacta emitida por rechazarMisionService en sgrai-api dentro del mismo lote
    act(() => {
      socketCallbacks.onMisionRechazada?.({
        misionId: 'mis-cuad-33',
        codigo: 'MIS-2026-3301',
        tipoMision: 'ATENCION_CUADRILLA',
        motivo: 'Falla hidráulica en camión tolva.',
        cuadrillaId: 'cuad-1',
        cuadrillaNombre: 'Cuadrilla 1',
        incidenteId: 'inc-batch-33',
        incidenteCodigo: 'INC-2026-3301',
        rechazadoEn: '2026-11-26T16:00:00Z',
      });
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-batch-33',
          codigo: 'INC-2026-3301',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          verificado: true,
          actualizadoEn: '2026-11-26T16:00:00Z',
        },
        emitidoEn: '2026-11-26T16:00:00Z',
      });
    });

    expect(result.current.columnas.EN_ATENCION.length).toBe(0);
    expect(result.current.columnas.VERIFICANDO.length).toBe(1);
    expect(result.current.columnas.VERIFICANDO[0].tieneMisionEnCurso).toBe(false);
    expect(result.current.columnas.VERIFICANDO[0].tieneMisionDespachada).toBe(false);
    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(0);
    expect(result.current.paginacionColumna.VERIFICANDO?.total).toBe(1);
  });

  it('BUG-INT-33: restablece tieneMisionEnCurso y tieneMisionDespachada en false al retornar a REPORTADO tras rechazo', async () => {
    const mockDirectoEnCurso: incidentesService.IncidenteResumen = {
      id: 'inc-rech-33',
      codigo: 'INC-2026-3302',
      codigoSeguimiento: '33023302',
      tipoAfectacion: 'Árbol caído',
      descripcion: 'Rama en calzada',
      direccion: 'Av. España 200',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Ana',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      verificado: false,
      tieneMisionDespachada: true,
      tieneMisionEnCurso: true,
      creadoEn: '2026-11-26T10:00:00Z',
      actualizadoEn: '2026-11-26T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockDirectoEnCurso],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    act(() => {
      socketCallbacks.onMisionRechazada?.({
        misionId: 'mis-cuad-33-2',
        codigo: 'MIS-2026-3302',
        tipoMision: 'ATENCION_CUADRILLA',
        motivo: 'Motosierra con falla.',
        cuadrillaId: 'cuad-2',
        cuadrillaNombre: 'Cuadrilla 2',
        incidenteId: 'inc-rech-33',
        incidenteCodigo: 'INC-2026-3302',
      });
    });

    expect(result.current.columnas.REPORTADO.length).toBe(1);
    expect(result.current.columnas.REPORTADO[0].estado).toBe('REPORTADO');
    expect(result.current.columnas.REPORTADO[0].tieneMisionDespachada).toBe(false);
    expect(result.current.columnas.REPORTADO[0].tieneMisionEnCurso).toBe(false);
  });

  it('HU-68: mantiene el incidente en EN_ATENCION al recibir REPORTE_CUADRILLA y marca faenasCuadrillaCompletadas', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const mockEnAtencion: incidentesService.IncidenteResumen = {
      id: 'inc-h68-1',
      codigo: 'INC-2026-0068',
      codigoSeguimiento: '68686868',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Anegamiento de pasaje',
      direccion: 'Pasaje Los Robles 120',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Laura',
      cuadranteNombre: 'Norte',
      totalMisiones: 2,
      verificado: true,
      tieneMisionEnCurso: true,
      creadoEn: '2026-11-18T10:00:00Z',
      actualizadoEn: '2026-11-18T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockEnAtencion],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const onReporteTerrenoRecibido = vi.fn();
    const { result } = renderHook(() =>
      useIncidentesKanban({ onReporteTerrenoRecibido })
    );

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        emitidoEn: '2026-11-18T18:00:00Z',
        datos: {
          id: 'inc-h68-1',
          codigo: 'INC-2026-0068',
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          requiereAsistenciaSocial: true,
          reporteTerreno: {
            id: 'rep-cuad-1',
            misionId: 'mis-cuad-1',
            tipoReporte: 'REPORTE_CUADRILLA',
            etiquetaReporte: 'Informe Técnico Final de Cuadrilla (Cierre de Misión)',
            estadoTerreno: 'CONTROLADO',
            horasHombre: 5,
            materialesConsumidos: [{ recursoId: 'rec-1', nombre: 'Sacos', cantidad: 15, unidad: 'sacos' }],
            versionReporte: 1,
            esRectificacion: false,
            prioridadSugerida: null,
            prioridadAsignada: null,
            justificacionPrioridad: null,
            resumenTecnico: 'Despeje de sumidero y contención con sacos.',
            accionesRealizadas: null,
            danosEstimados: null,
            observaciones: null,
            personasAfectadas: 0,
            requiereApoyoAdicional: false,
            evaluacion: {},
            evaluador: { id: 'u-del', nombre: 'Delegado' },
            creadoEn: '2026-11-18T18:00:00Z',
          },
          actualizadoEn: '2026-11-18T18:00:00Z',
        },
      });
    });

    expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    expect(result.current.columnas.RESUELTO.length).toBe(0);
    expect(result.current.columnas.EN_ATENCION[0].faenasCuadrillaCompletadas).toBe(true);
    expect(result.current.columnas.EN_ATENCION[0].estadoTerrenoFinal).toBe('CONTROLADO');
    expect(result.current.columnas.EN_ATENCION[0].horasHombreRegistradas).toBe(5);
    expect(result.current.columnas.EN_ATENCION[0].tieneMisionEnCurso).toBe(false);
    expect(result.current.columnas.EN_ATENCION[0].requiereAsistenciaSocial).toBe(true);
    expect(onReporteTerrenoRecibido).toHaveBeenCalledTimes(1);

    // Respaldo ante llegada posterior de mision:actualizada COMPLETADA con el mismo reporteId: no duplica totalReportesTerreno
    const reportesTrasIncidente = result.current.columnas.EN_ATENCION[0].totalReportesTerreno;
    act(() => {
      socketOptions?.onMisionActualizada?.({
        id: 'mis-cuad-1',
        misionId: 'mis-cuad-1',
        codigo: 'MIS-2026-0068',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'COMPLETADA',
        incidenteId: 'inc-h68-1',
        incidenteCodigo: 'INC-2026-0068',
        reporteTerreno: {
          id: 'rep-cuad-1',
          misionId: 'mis-cuad-1',
          tipoReporte: 'REPORTE_CUADRILLA',
          estadoTerreno: 'CONTROLADO',
          horasHombre: 5,
          versionReporte: 1,
          esRectificacion: false,
          prioridadSugerida: null,
          prioridadAsignada: null,
          justificacionPrioridad: null,
          resumenTecnico: 'Despeje de sumidero y contención con sacos.',
          accionesRealizadas: null,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 0,
          requiereApoyoAdicional: false,
          evaluacion: {},
          evaluador: { id: 'u-del', nombre: 'Delegado' },
          creadoEn: '2026-11-18T18:00:00Z',
        },
      });
    });

    expect(result.current.columnas.EN_ATENCION[0].totalReportesTerreno).toBe(reportesTrasIncidente);
  });

  it('HU-68: ordena arriba en EN_ATENCION los incidentes con faenasCuadrillaCompletadas y actualiza por mision:actualizada', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incActivo: incidentesService.IncidenteResumen = {
      id: 'inc-activo',
      codigo: 'INC-2026-0005',
      codigoSeguimiento: '10000005',
      tipoAfectacion: 'Caída de árbol',
      descripcion: null,
      direccion: 'Collico 230',
      latitud: -39.8,
      longitud: -73.22,
      estado: 'EN_ATENCION',
      prioridad: 'CRITICA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'LLAMADA_TELEFONICA',
      informanteNombre: 'Pedro',
      cuadranteNombre: 'Calle Calle',
      totalMisiones: 1,
      totalReportesTerreno: 0,
      faenasCuadrillaCompletadas: false,
      verificado: false,
      creadoEn: '2026-11-19T12:00:00Z',
      actualizadoEn: '2026-11-19T12:00:00Z',
    };

    const incCerradoDespues: incidentesService.IncidenteResumen = {
      ...incActivo,
      id: 'inc-0004',
      codigo: 'INC-2026-0004',
      codigoSeguimiento: '10000004',
      tipoAfectacion: 'Anegamiento de calzada',
      faenasCuadrillaCompletadas: true,
      estadoTerrenoFinal: 'CRITICO',
      totalReportesTerreno: 1,
      creadoEn: '2026-11-18T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [incActivo, incCerradoDespues],
          paginacion: {
            total: 2,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(2);
    });

    // El incidente con faenas completadas queda primero en EN_ATENCION
    expect(result.current.columnas.EN_ATENCION[0].codigo).toBe('INC-2026-0004');
    expect(result.current.columnas.EN_ATENCION[1].codigo).toBe('INC-2026-0005');

    // Si el segundo incidente recibe respaldo mision:actualizada COMPLETADA
    act(() => {
      socketOptions?.onMisionActualizada?.({
        id: 'mis-0005',
        misionId: 'mis-0005',
        codigo: 'MIS-2026-0005',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'COMPLETADA',
        incidenteId: 'inc-activo',
        incidenteCodigo: 'INC-2026-0005',
        reporteTerreno: {
          id: 'rep-0005',
          misionId: 'mis-0005',
          tipoReporte: 'REPORTE_CUADRILLA',
          estadoTerreno: 'CRITICO',
          horasHombre: 3,
          versionReporte: 1,
          esRectificacion: false,
          prioridadSugerida: null,
          prioridadAsignada: null,
          justificacionPrioridad: null,
          resumenTecnico: 'Árbol trozado y calzada liberada.',
          accionesRealizadas: null,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 0,
          requiereApoyoAdicional: false,
          evaluacion: {},
          evaluador: { id: 'u-del', nombre: 'Delegado' },
          creadoEn: '2026-11-19T18:00:00Z',
        },
      });
    });

    const actualizado = result.current.columnas.EN_ATENCION.find((i) => i.id === 'inc-activo');
    expect(actualizado?.faenasCuadrillaCompletadas).toBe(true);
    expect(actualizado?.estadoTerrenoFinal).toBe('CRITICO');
    expect(actualizado?.horasHombreRegistradas).toBe(3);
    expect(actualizado?.totalReportesTerreno).toBe(1);
  });

  it('HU-40: transiciona el incidente de VERIFICANDO a EN_ATENCION con tieneMisionEnCurso: true y limpia faenas previas ante aceptación', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incVerificando: incidentesService.IncidenteResumen = {
      id: '30000000-0000-4000-8000-000000000001',
      codigo: 'INC-2026-0001',
      codigoSeguimiento: '20260001',
      tipoAfectacion: 'Inundación',
      descripcion: 'Anegamiento en vía pública',
      direccion: 'Av. Picarte 1200',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'VERIFICANDO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'María',
      cuadranteNombre: 'Norte',
      totalMisiones: 2,
      verificado: true,
      tieneMisionDespachada: true,
      tieneMisionEnCurso: false,
      faenasCuadrillaCompletadas: false,
      creadoEn: '2026-11-22T12:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'VERIFICANDO') {
        return {
          exito: true,
          incidentes: [incVerificando],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO).toHaveLength(1);
    });

    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        esSintetico: true,
        datos: {
          id: '30000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-0001',
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          actualizadoEn: '2026-11-22T14:00:00.000Z',
        },
        emitidoEn: '2026-11-22T14:00:00.000Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO).toHaveLength(0);
    expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    const movido = result.current.columnas.EN_ATENCION[0];
    expect(movido.estado).toBe('EN_ATENCION');
    expect(movido.tieneMisionEnCurso).toBe(true);
    expect(movido.tieneMisionDespachada).toBe(false);
    expect(movido.faenasCuadrillaCompletadas).toBe(false);
  });

  it('BUG-H40-WEB-03: no duplica conteo paginacionColumna, ni fuerza verificado: true ni degrada prioridad ante ráfaga dual (esSintetico + incidente:actualizado)', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incidenteReportado: incidentesService.IncidenteResumen = {
      id: '30000000-0000-4000-8000-000000000099',
      codigo: 'INC-2026-0099',
      codigoSeguimiento: '10000099',
      tipoAfectacion: 'Inundación',
      descripcion: 'Emergencia crítica sin verificación previa',
      direccion: 'Av. Picarte 1500',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'CRITICA',
      verificado: false,
      tieneMisionDespachada: true,
      tieneMisionEnCurso: false,
      totalMisiones: 1,
      creadoEn: '2026-11-22T13:00:00.000Z',
      actualizadoEn: '2026-11-22T13:00:00.000Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (params) => ({
      exito: true,
      incidentes: params.estado === 'REPORTADO' ? [incidenteReportado] : [],
      paginacion: { total: params.estado === 'REPORTADO' ? 1 : 0, pagina: 1, limite: 20, totalPaginas: 1 },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
      expect(result.current.columnas.REPORTADO).toHaveLength(1);
    });

    expect(result.current.paginacionColumna.REPORTADO.total).toBe(1);
    expect(result.current.paginacionColumna.EN_ATENCION.total).toBe(0);

    // Ráfaga en el mismo tick: evento sintético de mision:actualizada + evento real incidente:actualizado
    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        esSintetico: true,
        datos: {
          id: '30000000-0000-4000-8000-000000000099',
          codigo: 'INC-2026-0099',
          nuevoEstado: 'EN_ATENCION',
          actualizadoEn: '2026-11-22T14:00:00.000Z',
        },
        emitidoEn: '2026-11-22T14:00:00.000Z',
      });
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: '30000000-0000-4000-8000-000000000099',
          codigo: 'INC-2026-0099',
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'CRITICA',
          actualizadoEn: '2026-11-22T14:00:00.000Z',
        },
        emitidoEn: '2026-11-22T14:00:00.000Z',
      });
    });

    expect(result.current.columnas.REPORTADO).toHaveLength(0);
    expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    expect(result.current.paginacionColumna.REPORTADO.total).toBe(0);
    expect(result.current.paginacionColumna.EN_ATENCION.total).toBe(1);

    const movido = result.current.columnas.EN_ATENCION[0];
    expect(movido.prioridad).toBe('CRITICA');
    expect(movido.verificado).toBe(false);
  });

  it('HU-40: mantiene cuadrillaAceptada=false al despachar, la marca true al aceptar (incluso si ya estaba en EN_ATENCION) y vuelve a false ante rechazo', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incVerificado: incidentesService.IncidenteResumen = {
      id: '40000000-0000-4000-8000-000000000001',
      codigo: 'INC-466106-503',
      codigoSeguimiento: '46610650',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Anegamiento en acceso',
      direccion: 'Vicente Pérez Rosales 774',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Luis',
      cuadranteNombre: 'Sur',
      totalMisiones: 2,
      verificado: true,
      dictamenTerreno: 'REQUIERE_CUADRILLA',
      tieneMisionDespachada: true,
      tieneMisionEnCurso: false,
      cuadrillaAceptada: false,
      faenasCuadrillaCompletadas: false,
      creadoEn: '2026-11-23T20:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes: query.estado === 'EN_ATENCION' ? [incVerificado] : [],
      paginacion: {
        total: query.estado === 'EN_ATENCION' ? 1 : 0,
        pagina: 1,
        limite: 20,
        totalPaginas: query.estado === 'EN_ATENCION' ? 1 : 0,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    });

    // Mientras solo está DESPACHADA (cuadrillaAceptada: false), sigue en false
    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: incVerificado.id,
          codigo: incVerificado.codigo,
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          cuadrillaAceptada: false,
          actualizadoEn: '2026-11-23T20:05:00Z',
        },
        emitidoEn: '2026-11-23T20:05:00Z',
      });
    });

    expect(result.current.columnas.EN_ATENCION[0].cuadrillaAceptada).toBe(false);
    expect(result.current.columnas.EN_ATENCION[0].tieneMisionEnCurso).toBe(false);

    // Si rechaza, vuelve a VERIFICANDO manteniendo dictamenTerreno y cuadrillaAceptada=false
    act(() => {
      socketOptions?.onMisionRechazada?.({
        misionId: 'mis-cuad-40',
        codigo: 'MIS-2026-0040',
        tipoMision: 'ATENCION_CUADRILLA',
        incidenteId: incVerificado.id,
        cuadrillaId: 'cuad-1',
        justificacionRechazo: 'Vehículo en panne',
        rechazadoEn: '2026-11-23T20:10:00Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO).toHaveLength(1);
    expect(result.current.columnas.VERIFICANDO[0].cuadrillaAceptada).toBe(false);
    expect(result.current.columnas.VERIFICANDO[0].dictamenTerreno).toBe('REQUIERE_CUADRILLA');

    // Al despachar nuevamente y aceptar la cuadrilla (mision:actualizada EN_CURSO), marca cuadrillaAceptada=true
    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: incVerificado.id,
          codigo: incVerificado.codigo,
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          cuadrillaAceptada: false,
          actualizadoEn: '2026-11-23T20:12:00Z',
        },
        emitidoEn: '2026-11-23T20:12:00Z',
      });
      socketOptions?.onMisionActualizada?.({
        misionId: 'mis-cuad-41',
        codigo: 'MIS-2026-0041',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'EN_CURSO',
        incidenteId: incVerificado.id,
        cuadrillaId: 'cuad-2',
      });
    });

    expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    expect(result.current.columnas.EN_ATENCION[0].cuadrillaAceptada).toBe(true);
    expect(result.current.columnas.EN_ATENCION[0].tieneMisionEnCurso).toBe(true);
  });

  it('HU-44 A3: prioriza requiereCuadrillaAdicional arriba de apoyo simple en EN_ATENCION y apaga apoyoSolicitado cuando llega incidente:actualizado con apoyoSolicitado=false', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incApoyoSimple: incidentesService.IncidenteResumen = {
      id: 'inc-apoyo-simple',
      codigo: 'INC-2026-0050',
      codigoSeguimiento: '20260050',
      tipoAfectacion: 'Inundación',
      descripcion: 'Aniego de calzada',
      direccion: 'Calle A',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'CHATBOT',
      informanteNombre: 'Luis',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      creadoEn: '2026-11-23T19:00:00Z',
      actualizadoEn: '2026-11-23T19:00:00Z',
      apoyoSolicitado: true,
      requiereCuadrillaAdicional: false,
      detalleApoyoRequerido: 'Combustible adicional',
    };

    const incApoyoCuadrilla: incidentesService.IncidenteResumen = {
      ...incApoyoSimple,
      id: 'inc-apoyo-cuad',
      codigo: 'INC-2026-0051',
      codigoSeguimiento: '20260051',
      apoyoSolicitado: true,
      requiereCuadrillaAdicional: true,
      detalleApoyoRequerido: 'Segunda cuadrilla',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes: query.estado === 'EN_ATENCION' ? [incApoyoSimple, incApoyoCuadrilla] : [],
      paginacion: {
        total: query.estado === 'EN_ATENCION' ? 2 : 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 1,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(2);
    });

    // Cuadrilla adicional solicitada (peso 2) se ordena antes que apoyo simple (peso 1)
    expect(result.current.columnas.EN_ATENCION[0].id).toBe('inc-apoyo-cuad');
    expect(result.current.columnas.EN_ATENCION[1].id).toBe('inc-apoyo-simple');

    // Al despacharse cuadrilla adicional, A3 emite apoyoSolicitado=false -> apaga ambos flags y reordena
    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-apoyo-cuad',
          codigo: 'INC-2026-0051',
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          apoyoSolicitado: false,
          requiereCuadrillaAdicional: false,
          detalleApoyoRequerido: null,
          tieneMisionEnCurso: true,
          faenasCuadrillaCompletadas: false,
          actualizadoEn: '2026-11-23T21:00:00Z',
        },
        emitidoEn: '2026-11-23T21:00:00Z',
      });
    });

    const incDespues = result.current.columnas.EN_ATENCION.find(
      (i) => i.id === 'inc-apoyo-cuad'
    );
    expect(incDespues?.apoyoSolicitado).toBe(false);
    expect(incDespues?.requiereCuadrillaAdicional).toBe(false);
    expect(incDespues?.detalleApoyoRequerido).toBeNull();
    expect(result.current.columnas.EN_ATENCION[0].id).toBe('inc-apoyo-simple');
  });

  it('HU-44: marca apoyoSolicitado y detalleApoyoRequerido ante mision:apoyo_solicitado, prioriza arriba en EN_ATENCION e invoca callback', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incPrimeroNormal: incidentesService.IncidenteResumen = {
      id: 'inc-normal-atencion',
      codigo: 'INC-2026-0011',
      codigoSeguimiento: '11110011',
      tipoAfectacion: 'Inundación',
      descripcion: null,
      direccion: 'Av. Francia 400',
      latitud: -39.82,
      longitud: -73.23,
      estado: 'EN_ATENCION',
      prioridad: 'MEDIA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Ana',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      faenasCuadrillaCompletadas: true,
      apoyoSolicitado: false,
      creadoEn: '2026-11-23T12:00:00Z',
      actualizadoEn: '2026-11-23T12:00:00Z',
    };

    const incConApoyoDespues: incidentesService.IncidenteResumen = {
      ...incPrimeroNormal,
      id: 'inc-apoyo-44',
      codigo: 'INC-2026-0010',
      codigoSeguimiento: '10100010',
      tipoAfectacion: 'Deslizamiento',
      faenasCuadrillaCompletadas: false,
      apoyoSolicitado: false,
      creadoEn: '2026-11-23T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [incPrimeroNormal, incConApoyoDespues],
          paginacion: {
            total: 2,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    const onMisionApoyoSolicitado = vi.fn();
    const { result } = renderHook(() =>
      useIncidentesKanban({ onMisionApoyoSolicitado })
    );

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(2);
    });

    // Antes del evento, el incidente con faenas completadas está arriba
    expect(result.current.columnas.EN_ATENCION[0].id).toBe('inc-normal-atencion');

    const payloadApoyo = {
      reporteId: 'rep-apoyo-44',
      misionId: 'mis-apoyo-44',
      misionCodigo: 'MIS-2026-0042',
      incidenteId: 'inc-apoyo-44',
      incidenteCodigo: 'INC-2026-0010',
      cuadrillaId: 'cuad-1',
      cuadrillaNombre: 'Cuadrilla Norte 1',
      evaluadorId: 'usr-1',
      evaluadorNombre: 'Juan Pérez',
      requiereApoyoAdicional: true,
      detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
      prioridadAlerta: 'ALTA',
      solicitadoEn: '2026-11-23T20:15:00.000Z',
    };

    act(() => {
      socketOptions?.onMisionApoyoSolicitado?.(payloadApoyo);
    });

    expect(onMisionApoyoSolicitado).toHaveBeenCalledWith(payloadApoyo);
    // Tras el evento, el incidente con apoyoSolicitado sube al primer lugar en EN_ATENCION
    expect(result.current.columnas.EN_ATENCION[0].id).toBe('inc-apoyo-44');
    expect(result.current.columnas.EN_ATENCION[0].apoyoSolicitado).toBe(true);
    expect(result.current.columnas.EN_ATENCION[0].detalleApoyoRequerido).toBe(
      'Se solicita motoniveladora y cuadrilla adicional de despeje'
    );
  });

  it('HU-44 multi-cuadrilla: al recibir mision:rechazada con incidenteEstado EN_ATENCION mantiene el incidente en EN_ATENCION y preserva cuadrillaAceptada/apoyo', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incEnAtencionMulti: incidentesService.IncidenteResumen = {
      id: 'inc-multi-rej',
      codigo: 'INC-2026-0088',
      codigoSeguimiento: '20260088',
      tipoAfectacion: 'Deslizamiento',
      descripcion: 'Remoción en masa',
      direccion: 'Sector Norte',
      latitud: -39.81,
      longitud: -73.23,
      estado: 'EN_ATENCION',
      prioridad: 'CRITICA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'CHATBOT',
      informanteNombre: 'Ana',
      cuadranteNombre: 'Norte',
      totalMisiones: 2,
      creadoEn: '2026-11-24T10:00:00Z',
      actualizadoEn: '2026-11-24T10:30:00Z',
      cuadrillaAceptada: true,
      tieneMisionEnCurso: true,
      tieneMisionDespachada: true,
      apoyoSolicitado: true,
      requiereCuadrillaAdicional: true,
      detalleApoyoRequerido: 'Se requiere otra cuadrilla',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes: query.estado === 'EN_ATENCION' ? [incEnAtencionMulti] : [],
      paginacion: {
        total: query.estado === 'EN_ATENCION' ? 1 : 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 1,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    });

    act(() => {
      socketOptions?.onMisionRechazada?.({
        misionId: 'mis-extra-rech',
        codigo: 'MIS-2026-0089',
        tipoMision: 'ATENCION_CUADRILLA',
        incidenteId: 'inc-multi-rej',
        incidenteEstado: 'EN_ATENCION',
        justificacion: 'Sin acceso por corte de puente',
        rechazadoEn: '2026-11-24T11:00:00Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO).toHaveLength(0);
    expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    expect(result.current.columnas.EN_ATENCION[0].cuadrillaAceptada).toBe(true);
    expect(result.current.columnas.EN_ATENCION[0].tieneMisionEnCurso).toBe(true);
    expect(result.current.columnas.EN_ATENCION[0].tieneMisionDespachada).toBe(false);
    expect(result.current.columnas.EN_ATENCION[0].apoyoSolicitado).toBe(true);
    expect(result.current.columnas.EN_ATENCION[0].requiereCuadrillaAdicional).toBe(true);
  });

  it('limpia trazabilidad "LEIDA" de cuadrilla en la tarjeta y en trazabilidadStore al recibir mision:rechazada', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incEnAtencion: incidentesService.IncidenteResumen = {
      id: 'inc-rej-traz-1',
      codigo: 'INC-2026-0910',
      codigoSeguimiento: '20260910',
      tipoAfectacion: 'Derrumbe',
      descripcion: 'Caída de muro',
      direccion: 'Av. Libertad 45',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'CHATBOT',
      informanteNombre: 'Carlos',
      cuadranteNombre: 'Centro',
      totalMisiones: 2,
      verificado: true,
      tieneMisionDespachada: true,
      cuadrillaAceptada: false,
      tieneMisionEnCurso: false,
      trazabilidadNotificacion: 'LEIDA',
      trazabilidadMisionId: 'mis-cuad-rej-1',
      trazabilidadTipoUnidad: 'CUADRILLA',
      creadoEn: '2026-11-24T10:00:00Z',
      actualizadoEn: '2026-11-24T10:05:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes: query.estado === 'EN_ATENCION' ? [incEnAtencion] : [],
      paginacion: {
        total: query.estado === 'EN_ATENCION' ? 1 : 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 1,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    });
    expect(result.current.trazabilidadPorIncidente['inc-rej-traz-1']).toBe('LEIDA');

    act(() => {
      socketOptions?.onMisionRechazada?.({
        misionId: 'mis-cuad-rej-1',
        codigo: 'MIS-2026-0910',
        tipoMision: 'ATENCION_CUADRILLA',
        incidenteId: 'inc-rej-traz-1',
        incidenteEstado: 'VERIFICANDO',
        justificacion: 'Ruta bloqueada',
        rechazadoEn: '2026-11-24T10:15:00Z',
      });
    });

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO).toHaveLength(1);
    });
    const incRetornado = result.current.columnas.VERIFICANDO[0];
    expect(incRetornado.trazabilidadNotificacion).toBeUndefined();
    expect(incRetornado.trazabilidadMisionId).toBeNull();
    expect(incRetornado.trazabilidadTipoUnidad).toBeNull();
    expect(result.current.trazabilidadPorIncidente['inc-rej-traz-1']).toBeUndefined();
  });

  it('limpia trazabilidad "LEIDA" de patrulla verificadora en la tarjeta y en trazabilidadStore al recibir mision:rechazada', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incVerificando: incidentesService.IncidenteResumen = {
      id: 'inc-rej-pat-1',
      codigo: 'INC-2026-0911',
      codigoSeguimiento: '20260911',
      tipoAfectacion: 'Aniegos',
      descripcion: 'Calle inundada',
      direccion: 'Av. Alemania 120',
      latitud: -39.82,
      longitud: -73.25,
      estado: 'VERIFICANDO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'CHATBOT',
      informanteNombre: 'Lucía',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      verificado: false,
      tieneMisionDespachada: true,
      cuadrillaAceptada: false,
      tieneMisionEnCurso: false,
      trazabilidadNotificacion: 'LEIDA',
      trazabilidadMisionId: 'mis-pat-rej-1',
      trazabilidadTipoUnidad: 'PATRULLA',
      creadoEn: '2026-11-24T11:00:00Z',
      actualizadoEn: '2026-11-24T11:05:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes: query.estado === 'VERIFICANDO' ? [incVerificando] : [],
      paginacion: {
        total: query.estado === 'VERIFICANDO' ? 1 : 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 1,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO).toHaveLength(1);
    });
    expect(result.current.trazabilidadPorIncidente['inc-rej-pat-1']).toBe('LEIDA');

    act(() => {
      socketOptions?.onMisionRechazada?.({
        misionId: 'mis-pat-rej-1',
        codigo: 'MIS-2026-0911',
        tipoMision: 'VERIFICACION',
        patrullaId: 'pat-1',
        patrullaNombre: 'Patrulla Sur 1',
        incidenteId: 'inc-rej-pat-1',
        incidenteEstado: 'REPORTADO',
        justificacion: 'Vehículo en panne',
        rechazadoEn: '2026-11-24T11:15:00Z',
      });
    });

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO).toHaveLength(1);
    });
    const incRetornado = result.current.columnas.REPORTADO[0];
    expect(incRetornado.tieneMisionDespachada).toBe(false);
    expect(incRetornado.trazabilidadNotificacion).toBeUndefined();
    expect(incRetornado.trazabilidadMisionId).toBeNull();
    expect(incRetornado.trazabilidadTipoUnidad).toBeNull();
    expect(result.current.trazabilidadPorIncidente['inc-rej-pat-1']).toBeUndefined();
  });

  it('no activa apoyoSolicitado cuando incidente:actualizado trae reporteTerreno VERIFICACION_CIERRE o EVALUACION_PRIORIDAD con requiereApoyoAdicional=true, pero sí ante REPORTE_CUADRILLA', async () => {
    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const incVerif: incidentesService.IncidenteResumen = {
      id: 'inc-verif-apoyo-false',
      codigo: 'INC-2026-0991',
      codigoSeguimiento: '20260991',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Anegamiento en calle',
      direccion: 'Sector Sur',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'VERIFICANDO',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Luis',
      cuadranteNombre: 'Sur',
      totalMisiones: 1,
      verificado: false,
      apoyoSolicitado: false,
      requiereCuadrillaAdicional: false,
      creadoEn: '2026-11-24T10:00:00Z',
      actualizadoEn: '2026-11-24T10:15:00Z',
    };

    const incCuad: incidentesService.IncidenteResumen = {
      ...incVerif,
      id: 'inc-cuad-apoyo-true',
      codigo: 'INC-2026-0992',
      codigoSeguimiento: '20260992',
      estado: 'EN_ATENCION',
      verificado: true,
      cuadrillaAceptada: true,
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes:
        query.estado === 'VERIFICANDO'
          ? [incVerif]
          : query.estado === 'EN_ATENCION'
            ? [incCuad]
            : [],
      paginacion: {
        total:
          query.estado === 'VERIFICANDO' || query.estado === 'EN_ATENCION' ? 1 : 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 1,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.VERIFICANDO).toHaveLength(1);
      expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    });

    // 1. EVALUACION_PRIORIDAD con requiereApoyoAdicional=true no debe activar apoyoSolicitado
    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-verif-apoyo-false',
          codigo: 'INC-2026-0991',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          verificado: true,
          reporteTerreno: {
            id: 'rep-eval-1',
            misionId: 'mis-verif-1',
            tipoReporte: 'EVALUACION_PRIORIDAD',
            versionReporte: 1,
            esRectificacion: false,
            etiquetaReporte: 'Evaluación Inicial',
            prioridadSugerida: 'ALTA',
            prioridadAsignada: 'ALTA',
            justificacionPrioridad: null,
            resumenTecnico: 'Evaluación inicial de patrulla',
            accionesRealizadas: null,
            danosEstimados: null,
            observaciones: null,
            personasAfectadas: 2,
            requiereApoyoAdicional: true,
            evaluacion: {},
            evaluador: { id: 'u1', nombre: 'Patrulla 1' },
            creadoEn: '2026-11-24T10:20:00Z',
          },
          actualizadoEn: '2026-11-24T10:20:00Z',
        },
        emitidoEn: '2026-11-24T10:20:00Z',
      });
    });

    expect(result.current.columnas.VERIFICANDO[0].apoyoSolicitado).toBe(false);
    expect(result.current.columnas.VERIFICANDO[0].requiereCuadrillaAdicional).toBe(false);

    // 2. VERIFICACION_CIERRE con dictamen REQUIERE_CUADRILLA y requiereApoyoAdicional=true
    // sin apoyoSolicitado en raíz debe reflejar dictamenTerreno='REQUIERE_CUADRILLA' y apoyoSolicitado=false
    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-verif-apoyo-false',
          codigo: 'INC-2026-0991',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          verificado: true,
          dictamen: 'REQUIERE_CUADRILLA',
          reporteTerreno: {
            id: 'rep-verif-cierre',
            misionId: 'mis-verif-1',
            tipoReporte: 'VERIFICACION_CIERRE',
            dictamen: 'REQUIERE_CUADRILLA',
            versionReporte: 2,
            esRectificacion: false,
            etiquetaReporte: 'Informe Técnico de Verificación (Cierre — Requiere Cuadrilla)',
            prioridadSugerida: 'ALTA',
            prioridadAsignada: 'ALTA',
            justificacionPrioridad: null,
            resumenTecnico: 'Se requiere despacho de cuadrilla hidráulica.',
            accionesRealizadas: null,
            danosEstimados: null,
            observaciones: null,
            personasAfectadas: 2,
            requiereApoyoAdicional: true,
            evaluacion: {},
            evaluador: { id: 'u1', nombre: 'Patrulla 1' },
            creadoEn: '2026-11-24T10:30:00Z',
          },
          actualizadoEn: '2026-11-24T10:30:00Z',
        },
        emitidoEn: '2026-11-24T10:30:00Z',
      });
    });

    const incVerifDespues = result.current.columnas.VERIFICANDO[0];
    expect(incVerifDespues.dictamenTerreno).toBe('REQUIERE_CUADRILLA');
    expect(incVerifDespues.verificado).toBe(true);
    expect(incVerifDespues.apoyoSolicitado).toBe(false);
    expect(incVerifDespues.requiereCuadrillaAdicional).toBe(false);

    // 3. REPORTE_CUADRILLA con requiereApoyoAdicional=true sí debe activar apoyoSolicitado=true
    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-cuad-apoyo-true',
          codigo: 'INC-2026-0992',
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          reporteTerreno: {
            id: 'rep-cuad-1',
            misionId: 'mis-cuad-1',
            tipoReporte: 'REPORTE_CUADRILLA',
            versionReporte: 1,
            esRectificacion: false,
            etiquetaReporte: 'Informe Técnico Final de Cuadrilla',
            prioridadSugerida: 'ALTA',
            prioridadAsignada: 'ALTA',
            justificacionPrioridad: null,
            resumenTecnico: 'Faenas parciales, se requiere apoyo adicional.',
            accionesRealizadas: null,
            danosEstimados: null,
            observaciones: null,
            personasAfectadas: 2,
            requiereApoyoAdicional: true,
            requiereCuadrillaAdicional: true,
            detalleApoyoRequerido: 'Se solicita segunda cuadrilla',
            evaluacion: {},
            evaluador: { id: 'u2', nombre: 'Cuadrilla 1' },
            creadoEn: '2026-11-24T10:40:00Z',
          },
          actualizadoEn: '2026-11-24T10:40:00Z',
        },
        emitidoEn: '2026-11-24T10:40:00Z',
      });
    });

    const incCuadDespues = result.current.columnas.EN_ATENCION[0];
    expect(incCuadDespues.apoyoSolicitado).toBe(true);
    expect(incCuadDespues.requiereCuadrillaAdicional).toBe(true);
    expect(incCuadDespues.detalleApoyoRequerido).toBe('Se solicita segunda cuadrilla');
  });


  it('HU-86: mueve la tarjeta de EN_ATENCION a RESUELTO ante incidente:actualizado sin reporteTerreno', async () => {
    const mockEnAtencion: incidentesService.IncidenteResumen = {
      id: 'inc-h86-1',
      codigo: 'INC-2026-0086',
      codigoSeguimiento: '86000001',
      tipoAfectacion: 'Anegamiento de calzada',
      descripcion: 'Sumidero obstruido',
      direccion: 'Av. Alemania 780',
      latitud: -39.817,
      longitud: -73.242,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'CHATBOT',
      informanteNombre: 'Vecino',
      cuadranteNombre: 'Norte',
      totalMisiones: 1,
      tieneMisionDespachada: false,
      tieneMisionEnCurso: false,
      faenasCuadrillaCompletadas: true,
      creadoEn: '2026-12-01T15:00:00Z',
      actualizadoEn: '2026-12-01T16:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => {
      if (query.estado === 'EN_ATENCION') {
        return {
          exito: true,
          incidentes: [mockEnAtencion],
          paginacion: {
            total: 1,
            pagina: 1,
            limite: 20,
            totalPaginas: 1,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        incidentes: [],
        paginacion: {
          total: 0,
          pagina: 1,
          limite: 20,
          totalPaginas: 0,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
        mensaje: 'OK',
      };
    });

    let socketOptions: UseEncargadoKanbanSocketOptions | undefined;
    vi.mocked(useEncargadoKanbanSocket).mockImplementation((opts) => {
      socketOptions = opts;
      return { conectado: true, ultimoEvento: null };
    });

    const onIncidenteActualizadoSocket = vi.fn();
    const { result } = renderHook(() =>
      useIncidentesKanban({ onIncidenteActualizadoSocket })
    );

    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION.length).toBe(1);
    });

    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(1);
    expect(result.current.paginacionColumna.RESUELTO?.total).toBe(0);

    act(() => {
      socketOptions?.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        emitidoEn: '2026-12-01T17:25:00Z',
        datos: {
          id: mockEnAtencion.id,
          codigo: mockEnAtencion.codigo,
          nuevoEstado: 'RESUELTO',
          prioridad: 'ALTA',
          fechaCierre: '2026-12-01T17:25:00Z',
          actualizadoEn: '2026-12-01T17:25:00Z',
        },
      });
    });

    expect(result.current.columnas.EN_ATENCION.length).toBe(0);
    expect(result.current.columnas.RESUELTO.length).toBe(1);
    expect(result.current.columnas.RESUELTO[0].estado).toBe('RESUELTO');
    expect(result.current.columnas.RESUELTO[0].fechaCierre).toBe(
      '2026-12-01T17:25:00Z'
    );
    expect(result.current.paginacionColumna.EN_ATENCION?.total).toBe(0);
    expect(result.current.paginacionColumna.RESUELTO?.total).toBe(1);
    expect(onIncidenteActualizadoSocket).toHaveBeenCalledTimes(1);
  });

  it('BUG-H86-WEB-02: marca tieneMisionDespachada y totalMisiones al recibir EN_ATENCION sin reporteTerreno', async () => {
    const incEnAtencion: incidentesService.IncidenteResumen = {
      id: 'inc-web02-despacho',
      codigo: 'INC-2026-0302',
      codigoSeguimiento: '30020001',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Calle anegada',
      direccion: 'Av. Alemania 100',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Vecino',
      cuadranteNombre: 'Norte',
      totalMisiones: 0,
      tieneMisionDespachada: false,
      tieneMisionEnCurso: false,
      creadoEn: '2026-12-01T12:00:00Z',
      actualizadoEn: '2026-12-01T12:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) =>
      query.estado === 'EN_ATENCION'
        ? {
            exito: true,
            incidentes: [incEnAtencion],
            paginacion: {
              total: 1,
              pagina: 1,
              limite: 20,
              totalPaginas: 1,
              tieneSiguiente: false,
              tieneAnterior: false,
            },
            mensaje: 'OK',
          }
        : {
            exito: true,
            incidentes: [],
            paginacion: null,
            mensaje: 'OK',
          }
    );

    const { result } = renderHook(() => useIncidentesKanban());
    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    });

    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: incEnAtencion.id,
          codigo: incEnAtencion.codigo,
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          actualizadoEn: '2026-12-01T12:05:00Z',
        },
        emitidoEn: '2026-12-01T12:05:00Z',
      });
    });

    const actualizado = result.current.columnas.EN_ATENCION[0];
    expect(actualizado.tieneMisionDespachada).toBe(true);
    expect(actualizado.tieneMisionEnCurso).toBe(false);
    expect(actualizado.totalMisiones).toBe(1);
  });

  it('BUG-H86-WEB-02: mision:actualizada CANCELADA de cuadrilla libera flags de resolución en la tarjeta', async () => {
    const incEnAtencion: incidentesService.IncidenteResumen = {
      id: 'inc-web02-cancelada',
      codigo: 'INC-2026-0303',
      codigoSeguimiento: '30030001',
      tipoAfectacion: 'Anegamiento',
      descripcion: 'Calle anegada',
      direccion: 'Av. Alemania 200',
      latitud: -39.81,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: 'Vecino',
      cuadranteNombre: 'Norte',
      totalMisiones: 1,
      tieneMisionDespachada: true,
      tieneMisionEnCurso: false,
      cuadrillaAceptada: false,
      creadoEn: '2026-12-01T12:00:00Z',
      actualizadoEn: '2026-12-01T12:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) =>
      query.estado === 'EN_ATENCION'
        ? {
            exito: true,
            incidentes: [incEnAtencion],
            paginacion: {
              total: 1,
              pagina: 1,
              limite: 20,
              totalPaginas: 1,
              tieneSiguiente: false,
              tieneAnterior: false,
            },
            mensaje: 'OK',
          }
        : {
            exito: true,
            incidentes: [],
            paginacion: null,
            mensaje: 'OK',
          }
    );

    const { result } = renderHook(() => useIncidentesKanban());
    await waitFor(() => {
      expect(result.current.columnas.EN_ATENCION).toHaveLength(1);
    });

    act(() => {
      socketCallbacks.onMisionActualizada?.({
        id: 'm-cancelada',
        misionId: 'm-cancelada',
        codigo: 'MIS-2026-0303',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'CANCELADA',
        incidenteId: incEnAtencion.id,
        cuadrillaId: 'cuad-1',
        actualizadoEn: '2026-12-01T12:05:00Z',
      });
    });

    const actualizado = result.current.columnas.EN_ATENCION[0];
    expect(actualizado.tieneMisionDespachada).toBe(false);
    expect(actualizado.tieneMisionEnCurso).toBe(false);
    expect(actualizado.cuadrillaAceptada).toBe(false);
  });

  it('ordena automáticamente por prioridad (CRITICA -> ALTA -> MEDIA -> BAJA) y reordena ante eventos en vivo', async () => {
    const baseIncidente: incidentesService.IncidenteResumen = {
      id: 'inc-baja',
      codigo: 'INC-2026-0101',
      codigoSeguimiento: '10100101',
      tipoAfectacion: 'Anegamiento',
      descripcion: null,
      direccion: 'Sector Sur',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'REPORTADO',
      prioridad: 'BAJA',
      requiereAsistenciaSocial: false,
      fuenteOrigen: 'WEB',
      informanteNombre: null,
      cuadranteNombre: 'Sur',
      totalMisiones: 0,
      creadoEn: '2026-12-05T15:00:00Z',
      actualizadoEn: '2026-12-05T15:00:00Z',
    };

    const incAlta: incidentesService.IncidenteResumen = {
      ...baseIncidente,
      id: 'inc-alta',
      codigo: 'INC-2026-0102',
      prioridad: 'ALTA',
      creadoEn: '2026-12-05T12:00:00Z',
    };

    const incMedia: incidentesService.IncidenteResumen = {
      ...baseIncidente,
      id: 'inc-media',
      codigo: 'INC-2026-0103',
      prioridad: 'MEDIA',
      creadoEn: '2026-12-05T14:00:00Z',
    };

    const incCritica: incidentesService.IncidenteResumen = {
      ...baseIncidente,
      id: 'inc-critica',
      codigo: 'INC-2026-0104',
      prioridad: 'CRITICA',
      creadoEn: '2026-12-05T10:00:00Z',
    };

    vi.mocked(incidentesService.listarIncidentes).mockImplementation(async (query) => ({
      exito: true,
      incidentes:
        query.estado === 'REPORTADO' ? [baseIncidente, incMedia, incAlta, incCritica] : [],
      paginacion: {
        total: query.estado === 'REPORTADO' ? 4 : 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 1,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    }));

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(result.current.columnas.REPORTADO).toHaveLength(4);
    });

    expect(result.current.columnas.REPORTADO.map((i) => i.id)).toEqual([
      'inc-critica',
      'inc-alta',
      'inc-media',
      'inc-baja',
    ]);

    // Al subir la prioridad de un incidente existente por socket, debe reordenarse arriba
    act(() => {
      socketCallbacks.onIncidenteActualizado?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'inc-baja',
          codigo: 'INC-2026-0101',
          nuevoEstado: 'REPORTADO',
          prioridad: 'CRITICA',
          actualizadoEn: '2026-12-05T16:00:00Z',
        },
        emitidoEn: '2026-12-05T16:00:00Z',
      });
    });

    expect(result.current.columnas.REPORTADO.map((i) => i.id)).toEqual([
      'inc-baja',
      'inc-critica',
      'inc-alta',
      'inc-media',
    ]);

    // Al crear un incidente MEDIA vía socket, debe ubicarse debajo de CRITICA y ALTA
    act(() => {
      socketCallbacks.onIncidenteCreado?.({
        evento: 'incidente:creado',
        datos: {
          id: 'inc-media-nueva',
          codigo: 'INC-2026-0105',
          tipoAfectacion: 'Derrumbe',
          direccion: 'Av. Picarte 100',
          latitud: -39.81,
          longitud: -73.23,
          prioridad: 'MEDIA',
          creadoEn: '2026-12-05T17:00:00Z',
        },
        emitidoEn: '2026-12-05T17:00:00Z',
      });
    });

    expect(result.current.columnas.REPORTADO.map((i) => i.id)).toEqual([
      'inc-baja',
      'inc-critica',
      'inc-alta',
      'inc-media-nueva',
      'inc-media',
    ]);
  });

  it('envía fechaDesde/fechaHasta al listar y cargar más, y bloquea peticiones ante rango inválido', async () => {
    vi.mocked(incidentesService.listarIncidentes).mockResolvedValue({
      exito: true,
      incidentes: [],
      paginacion: {
        total: 25,
        pagina: 1,
        limite: 20,
        totalPaginas: 2,
        tieneSiguiente: true,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useIncidentesKanban());

    await waitFor(() => {
      expect(incidentesService.listarIncidentes).toHaveBeenCalled();
    });

    vi.mocked(incidentesService.listarIncidentes).mockClear();

    act(() => {
      result.current.setFiltros((prev) => ({
        ...prev,
        soloHoy: false,
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-10-15',
      }));
    });

    await waitFor(() => {
      expect(incidentesService.listarIncidentes).toHaveBeenCalledWith(
        expect.objectContaining({
          fechaDesde: '2026-10-01',
          fechaHasta: '2026-10-15',
        }),
        expect.any(String)
      );
    });

    expect(result.current.errorRangoFechas).toBeNull();

    vi.mocked(incidentesService.listarIncidentes).mockClear();
    await act(async () => {
      await result.current.cargarMas('REPORTADO');
    });

    expect(incidentesService.listarIncidentes).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 2,
        estado: 'REPORTADO',
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-10-15',
      }),
      expect.any(String)
    );

    vi.mocked(incidentesService.listarIncidentes).mockClear();
    act(() => {
      result.current.setFiltros((prev) => ({
        ...prev,
        fechaDesde: '2026-11-20',
        fechaHasta: '2026-11-01',
      }));
    });

    await waitFor(() => {
      expect(result.current.errorRangoFechas).toContain('no puede ser posterior');
    });
    expect(incidentesService.listarIncidentes).not.toHaveBeenCalled();
  });
});
