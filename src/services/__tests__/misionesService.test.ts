import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  misionesService,
  despacharCuadrilla,
  despacharPatrullaVerificadora,
  obtenerDetalleMision,
  obtenerHitosMision,
  DEFAULT_ENCARGADO_ID,
} from '../misionesService';
import apiClient from '@/lib/api/client';
import type { DespacharCuadrillaDTO } from '@/types/misiones';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
    POST: vi.fn(),
  },
}));

describe('misionesService - despacho de cuadrillas y liberación atómica (HU-21 / Regla ICS §3.2)', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  const mockPayload: DespacharCuadrillaDTO = {
    tipoMision: 'ATENCION_CUADRILLA',
    incidenteId: 'i1000000-0000-4000-8000-000000000001',
    cuadrillaId: 'c1000000-0000-4000-8000-000000000001',
    titulo: 'Atención táctica de inundación',
    descripcion: 'Despeje de sumidero',
    prioridad: 'ALTA',
  };

  it('despacha cuadrilla exitosamente y releva a la patrulla previa devolviéndola en DISPONIBLE', async () => {
    const mockRespuestaApi = {
      message:
        "Cuadrilla 'Cuadrilla Vías 1' asignada exitosamente. La patrulla verificadora previa ha sido liberada a estado DISPONIBLE.",
      data: {
        mision: {
          id: 'm-nueva-uuid',
          codigo: 'MIS-2026-0099',
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'DESPACHADA',
          fechaInicio: null,
        },
        cuadrilla: {
          id: 'c1000000-0000-4000-8000-000000000001',
          nombre: 'Cuadrilla Vías 1',
          estado: 'EN_MISION',
        },
        incidente: {
          id: 'i1000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-0042',
          estado: 'EN_ATENCION',
          prioridad: 'ALTA',
        },
        patrullaLiberada: {
          id: 'pat-01',
          nombre: 'Patrulla Rápida 1',
          estado: 'DISPONIBLE',
          misionPreviaId: 'm-verif-uuid',
        },
        hitoCuadrilla: {
          hito: 'CUADRILLA_DESPACHADA',
          descripcion: 'Cuadrilla despachada a terreno para resolución táctica del incidente',
        },
        hitoPatrulla: {
          hito: 'VERIFICACION_FINALIZADA',
          descripcion: 'Misión de verificación concluida automáticamente por asignación y relevo de cuadrilla operativa',
        },
      },
    };

    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: mockRespuestaApi as never,
      error: undefined,
      response: new Response(JSON.stringify(mockRespuestaApi), { status: 201 }),
    });

    const resultado = await despacharCuadrilla(mockPayload, 'user-encargado', 'mock-token');

    expect(resultado.exito).toBe(true);
    expect(resultado.datos?.patrullaLiberada).toBeDefined();
    expect(resultado.datos?.patrullaLiberada?.estado).toBe('DISPONIBLE');
    expect(resultado.datos?.cuadrilla.estado).toBe('EN_MISION');
    expect(resultado.datos?.incidente.estado).toBe('EN_ATENCION');
    expect(apiClient.POST).toHaveBeenCalledWith(
      '/api/misiones',
      expect.objectContaining({
        params: {
          header: {
            'x-user-id': 'user-encargado',
            authorization: 'Bearer mock-token',
          },
        },
        body: mockPayload,
      })
    );
  });

  it('despacha cuadrilla exitosamente en asignación directa sin patrulla previa (patrullaLiberada: null)', async () => {
    const mockRespuestaSinPatrulla = {
      message: 'Cuadrilla asignada exitosamente.',
      data: {
        mision: {
          id: 'm-directa',
          codigo: 'MIS-2026-0100',
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'DESPACHADA',
          fechaInicio: null,
        },
        cuadrilla: {
          id: 'c1000000-0000-4000-8000-000000000001',
          nombre: 'Cuadrilla Vías 1',
          estado: 'EN_MISION',
        },
        incidente: {
          id: 'i1000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-0042',
          estado: 'EN_ATENCION',
          prioridad: 'ALTA',
        },
        patrullaLiberada: null,
      },
    };

    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: mockRespuestaSinPatrulla as never,
      error: undefined,
      response: new Response(JSON.stringify(mockRespuestaSinPatrulla), { status: 201 }),
    });

    const resultado = await misionesService.despacharCuadrilla(mockPayload);

    expect(resultado.exito).toBe(true);
    expect(resultado.datos?.patrullaLiberada).toBeNull();
    expect(resultado.datos?.incidente.estado).toBe('EN_ATENCION');
  });

  it('maneja rechazo 409 Conflict si la verificación técnica en terreno aún no ha finalizado', async () => {
    const errBody = {
      statusCode: 409,
      codigo: 'VERIFICACION_EN_CURSO',
      message:
        'No es posible despachar una cuadrilla operativa: la patrulla verificadora aún se encuentra en terreno evaluando el incidente.',
    };
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: errBody as never,
      response: new Response(JSON.stringify(errBody), { status: 409 }),
    });

    const resultado = await despacharCuadrilla(mockPayload);

    expect(resultado.exito).toBe(false);
    expect(resultado.codigoError).toBe(409);
    expect(resultado.codigo).toBe('VERIFICACION_EN_CURSO');
    expect(resultado.mensaje).toContain('patrulla verificadora aún se encuentra en terreno');
  });

  it('maneja error 403 Forbidden cuando el usuario carece del permiso misiones:asignar', async () => {
    const errBody = {
      message: 'Permiso insuficiente. Requiere misiones:asignar.',
    };
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: errBody as never,
      response: new Response(JSON.stringify(errBody), { status: 403 }),
    });

    const resultado = await despacharCuadrilla(mockPayload);

    expect(resultado.exito).toBe(false);
    expect(resultado.codigoError).toBe(403);
    expect(resultado.mensaje).toContain('misiones:asignar');
  });

  it('BUG-H44-WEB-04: extrae mensajes detallados de errores Zod (errors[]) en respuestas 400', async () => {
    const errBody = {
      message: 'Datos de entrada inválidos',
      errors: [
        { path: 'titulo', message: 'El título debe tener al menos 3 caracteres' },
        { path: 'recursosAdicionales', message: 'La cantidad debe ser un entero positivo' },
      ],
    };
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: errBody as never,
      response: new Response(JSON.stringify(errBody), { status: 400 }),
    });

    const resultado = await despacharCuadrilla(mockPayload);

    expect(resultado.exito).toBe(false);
    expect(resultado.codigoError).toBe(400);
    expect(resultado.mensaje).toContain('El título debe tener al menos 3 caracteres');
    expect(resultado.mensaje).toContain('La cantidad debe ser un entero positivo');
  });

  it('maneja error de conexión con el servidor gracefully', async () => {
    vi.mocked(apiClient.POST).mockRejectedValueOnce(new Error('Network failure'));

    const resultado = await despacharCuadrilla(mockPayload);

    expect(resultado.exito).toBe(false);
    expect(resultado.codigoError).toBe(500);
    expect(resultado.mensaje).toContain('Error de conexión');
  });
});

describe('Servicio API Misiones (HU-20: Despacho de Patrulla Verificadora)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe rechazar la petición con código 400 si falta incidenteId o patrullaId', async () => {
    const res = await despacharPatrullaVerificadora({
      incidenteId: '',
      patrullaId: 'p-1',
    });

    expect(res.exito).toBe(false);
    expect(res.codigoError).toBe(400);
    expect(apiClient.POST).not.toHaveBeenCalled();
  });

  it('debe despachar exitosamente la patrulla (HTTP 201)', async () => {
    const mockResponseData = {
      message: 'Misión de verificación creada y patrulla despachada exitosamente.',
      data: {
        mision: {
          id: 'mis-100',
          codigo: 'MIS-2026-8341',
          titulo: 'Verificación de anegamiento',
          estado: 'DESPACHADA' as const,
          tipoMision: 'VERIFICACION' as const,
        },
        incidente: {
          id: 'inc-100',
          codigo: 'INC-2026-1042',
          estado: 'VERIFICANDO' as const,
        },
        patrulla: {
          id: 'pat-100',
          nombre: 'Patrulla Ánimas Norte 1',
          estado: 'EN_VERIFICACION' as const,
        },
      },
    };

    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: mockResponseData,
      error: undefined,
      response: { ok: true, status: 201 } as Response,
    });

    const res = await despacharPatrullaVerificadora({
      incidenteId: 'inc-100',
      patrullaId: 'pat-100',
      tipoMision: 'VERIFICACION',
      titulo: 'Verificación de anegamiento',
      prioridad: 'ALTA',
    });

    expect(apiClient.POST).toHaveBeenCalledWith(
      '/api/misiones',
      expect.objectContaining({
        body: expect.objectContaining({
          incidenteId: 'inc-100',
          patrullaId: 'pat-100',
          tipoMision: 'VERIFICACION',
          titulo: 'Verificación de anegamiento',
          prioridad: 'ALTA',
        }),
        params: expect.objectContaining({
          header: expect.objectContaining({
            'x-user-id': DEFAULT_ENCARGADO_ID,
          }),
        }),
      })
    );
    expect(res.exito).toBe(true);
    expect(res.data?.mision.codigo).toBe('MIS-2026-8341');
    expect(res.data?.incidente.estado).toBe('VERIFICANDO');
    expect(res.data?.patrulla?.estado).toBe('EN_VERIFICACION');
  });

  it('debe manejar error 409 Conflict si la patrulla ya fue asignada concurrentemente', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: { message: 'La patrulla seleccionada ya no se encuentra disponible.' },
      response: { ok: false, status: 409 } as Response,
    });

    const res = await despacharPatrullaVerificadora({
      incidenteId: 'inc-100',
      patrullaId: 'pat-100',
    });

    expect(res.exito).toBe(false);
    expect(res.esConflicto).toBe(true);
    expect(res.codigoError).toBe(409);
    expect(res.mensaje).toContain('no se encuentra disponible');
  });

  it('debe manejar error 403 Forbidden cuando el usuario carece de permiso misiones:asignar', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: { message: 'No cuenta con el permiso requerido (misiones:asignar)' },
      response: { ok: false, status: 403 } as Response,
    });

    const res = await despacharPatrullaVerificadora({
      incidenteId: 'inc-100',
      patrullaId: 'pat-100',
    });

    expect(res.exito).toBe(false);
    expect(res.esForbidden).toBe(true);
    expect(res.codigoError).toBe(403);
    expect(res.mensaje).toContain('misiones:asignar');
  });

  it('debe capturar errores de conexión de red', async () => {
    vi.mocked(apiClient.POST).mockRejectedValueOnce(new Error('Network error'));

    const res = await despacharPatrullaVerificadora({
      incidenteId: 'inc-100',
      patrullaId: 'pat-100',
    });

    expect(res.exito).toBe(false);
    expect(res.codigoError).toBe(500);
    expect(res.mensaje).toContain('Error de conexión con el servidor');
  });
});

describe('Servicio API Misiones - listar y obtenerDetalle (Contrato OpenAPI + JWT Bearer)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it('debe consultar GET /api/misiones mediante apiClient enviando Bearer JWT y filtros activos', async () => {
    window.localStorage.setItem('sgrai_auth_token', 'jwt-token-misiones');

    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        message: 'Listado de misiones obtenido exitosamente',
        data: [
          {
            id: 'mis-001',
            codigo: 'MIS-2026-0001',
            titulo: 'Verificación de anegamiento',
            descripcion: null,
            tipoMision: 'VERIFICACION',
            estado: 'DESPACHADA',
            prioridad: 'ALTA',
            creadoEn: '2026-11-16T10:00:00.000Z',
            actualizadoEn: '2026-11-16T10:00:00.000Z',
          },
        ],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      },
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const res = await misionesService.listar({
      busqueda: 'anegamiento',
      estado: 'DESPACHADA',
      tipoMision: 'VERIFICACION',
      prioridad: 'ALTA',
      delegacion: 'TODAS',
      page: 1,
      limit: 10,
    });

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/misiones',
      expect.objectContaining({
        params: {
          query: {
            page: 1,
            limit: 10,
            busqueda: 'anegamiento',
            estado: 'DESPACHADA',
            tipoMision: 'VERIFICACION',
            prioridad: 'ALTA',
          },
        },
        headers: {
          Authorization: 'Bearer jwt-token-misiones',
        },
      })
    );
    expect(res.exito).toBe(true);
    expect(res.data).toHaveLength(1);
    expect(res.data[0].codigo).toBe('MIS-2026-0001');
  });

  it('H24: debe enviar estado COMPLETADA, rango de fechas de cierre y orden por fechaCierre', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        message: 'Listado de misiones obtenido exitosamente',
        data: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
        },
      },
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const res = await misionesService.listar({
      busqueda: '',
      estado: 'COMPLETADA',
      tipoMision: 'TODOS',
      prioridad: '',
      delegacion: 'TODAS',
      fechaDesde: '2026-11-01',
      fechaHasta: '2026-11-30',
      ordenarPor: 'fechaCierre',
      orden: 'desc',
      page: 1,
      limit: 10,
    });

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/misiones',
      expect.objectContaining({
        params: {
          query: {
            page: 1,
            limit: 10,
            estado: 'COMPLETADA',
            fechaDesde: '2026-11-01',
            fechaHasta: '2026-11-30',
            ordenarPor: 'fechaCierre',
            orden: 'desc',
          },
        },
      })
    );
    expect(res.exito).toBe(true);
  });

  it('debe propagar error de autorización 401/403 al listar misiones', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Unauthorized' } as unknown as never,
      response: { ok: false, status: 401 } as Response,
    });

    const res = await misionesService.listar({
      busqueda: '',
      estado: 'TODOS',
      tipoMision: 'TODOS',
      prioridad: '',
      delegacion: 'TODAS',
      page: 1,
      limit: 10,
    });

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/misiones',
      expect.objectContaining({
        params: {
          query: {
            page: 1,
            limit: 10,
          },
        },
        headers: {},
      })
    );
    expect(res.exito).toBe(false);
    expect(res.data).toEqual([]);
    expect(res.mensaje).toContain('Sesión no válida');
    expect(res.codigoError).toBe(401);
  });

  it('debe consultar GET /api/misiones/{id} mediante apiClient tipado sin casteos manuales', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        message: 'Detalle de misión obtenido exitosamente.',
        data: {
          id: 'mis-det-1',
          codigo: 'MIS-2026-0100',
          titulo: 'Atención de emergencia',
          descripcion: 'Despeje de vía',
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'EN_CURSO',
          prioridad: 'CRITICA',
          justificacionRechazo: null,
          fechaInicio: '2026-11-16T12:00:00.000Z',
          fechaCierre: null,
          creadoEn: '2026-11-16T11:50:00.000Z',
          actualizadoEn: '2026-11-16T12:00:00.000Z',
          creadoPor: null,
          encargado: null,
          incidente: null,
          prevencion: null,
          cuadrilla: null,
          patrulla: null,
          bitacoraTiempos: [],
          reportesTerreno: [],
        },
      },
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const res = await obtenerDetalleMision('mis-det-1');

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/misiones/{id}',
      expect.objectContaining({
        params: {
          path: { id: 'mis-det-1' },
        },
        headers: {},
      })
    );
    expect(res.exito).toBe(true);
    expect(res.datos?.codigo).toBe('MIS-2026-0100');
  });

  it('debe enviar delegacionId UUID, fechaDesde, fechaHasta, eventoAtpId y busqueda en misionesService.listar (H51)', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        message: 'OK',
        data: [],
        meta: {
          total: 0,
          page: 1,
          limit: 20,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
        },
      },
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    await misionesService.listar({
      busqueda: 'Picarte',
      estado: 'EN_CURSO',
      tipoMision: 'TODOS',
      prioridad: '',
      delegacion: 'TODAS',
      delegacionId: '30000000-0000-4000-8000-000000000001',
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      page: 1,
      limit: 20,
    });

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/misiones',
      expect.objectContaining({
        params: expect.objectContaining({
          query: expect.objectContaining({
            delegacionId: '30000000-0000-4000-8000-000000000001',
            estado: 'EN_CURSO',
            fechaDesde: '2026-10-01',
            fechaHasta: '2026-10-31',
            eventoAtpId: '50000000-0000-4000-8000-000000000001',
            busqueda: 'Picarte',
          }),
        }),
      })
    );
  });

  it('BUG-H48-WEB-04: obtenerDetalle envía Bearer JWT desde localStorage cuando no hay cookie', async () => {
    window.localStorage.setItem('sgrai_auth_token', 'jwt-fallback-detalle');

    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        message: 'OK',
        data: {
          id: 'mis-det-2',
          codigo: 'MIS-2026-0101',
          titulo: 'Inspección',
          descripcion: null,
          tipoMision: 'PREVENCION',
          estado: 'EN_CURSO',
          prioridad: 'MEDIA',
          justificacionRechazo: null,
          fechaInicio: '2026-11-16T12:00:00.000Z',
          fechaCierre: null,
          creadoEn: '2026-11-16T11:50:00.000Z',
          actualizadoEn: '2026-11-16T12:00:00.000Z',
          creadoPor: null,
          encargado: null,
          incidente: null,
          prevencion: null,
          cuadrilla: null,
          patrulla: null,
          bitacoraTiempos: [],
          reportesTerreno: [],
        },
      },
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const res = await obtenerDetalleMision('mis-det-2', 'sup-1');

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/misiones/{id}',
      expect.objectContaining({
        params: { path: { id: 'mis-det-2' } },
        headers: {
          Authorization: 'Bearer jwt-fallback-detalle',
        },
      })
    );
    expect(res.exito).toBe(true);
  });

  describe('obtenerHitosMision (HU-23)', () => {
    it('consulta GET /api/misiones/{id}/hitos y ordena/deduplica cronológicamente', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: {
          message: 'Hitos obtenidos.',
          data: [
            {
              id: 'h-2',
              misionId: 'mis-h23',
              hito: 'MISION_ACEPTADA',
              etiqueta: 'Misión Aceptada',
              descripcion: 'Patrulla acepta la misión',
              registradoPorId: 'u-2',
              registradoPor: {
                id: 'u-2',
                nombre: 'Patrullero Sur',
                email: 'patrulla@valdivia.cl',
                rolNombre: 'Patrulla',
              },
              latitud: -39.8195,
              longitud: -73.2452,
              tieneCoordenadas: true,
              metadatos: null,
              creadoEn: '2026-11-30T23:50:00.000Z',
              fechaLocal: '30-11-2026',
              horaLocal: '20:50:00',
              fechaHoraChile: '30-11-2026 20:50:00',
              zonaHoraria: 'America/Santiago',
            },
            {
              id: 'h-1',
              misionId: 'mis-h23',
              hito: 'DESPACHADA',
              etiqueta: 'Despacho',
              descripcion: 'Despacho inicial desde Centro de Mando',
              registradoPorId: null,
              registradoPor: null,
              latitud: null,
              longitud: null,
              tieneCoordenadas: false,
              metadatos: null,
              creadoEn: '2026-11-30T23:45:00.000Z',
              fechaLocal: '30-11-2026',
              horaLocal: '20:45:00',
              fechaHoraChile: '30-11-2026 20:45:00',
              zonaHoraria: 'America/Santiago',
            },
            {
              id: 'h-2',
              misionId: 'mis-h23',
              hito: 'MISION_ACEPTADA',
              etiqueta: 'Misión Aceptada',
              descripcion: 'Patrulla acepta la misión',
              registradoPorId: 'u-2',
              registradoPor: {
                id: 'u-2',
                nombre: 'Patrullero Sur',
                email: 'patrulla@valdivia.cl',
                rolNombre: 'Patrulla',
              },
              latitud: -39.8195,
              longitud: -73.2452,
              tieneCoordenadas: true,
              metadatos: null,
              creadoEn: '2026-11-30T23:50:00.000Z',
              fechaLocal: '30-11-2026',
              horaLocal: '20:50:00',
              fechaHoraChile: '30-11-2026 20:50:00',
              zonaHoraria: 'America/Santiago',
            },
          ],
        },
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await obtenerHitosMision('mis-h23');

      expect(apiClient.GET).toHaveBeenCalledWith(
        '/api/misiones/{id}/hitos',
        expect.objectContaining({
          params: { path: { id: 'mis-h23' } },
        })
      );
      expect(res.exito).toBe(true);
      expect(res.data).toHaveLength(2);
      expect(res.data[0].id).toBe('h-1');
      expect(res.data[1].id).toBe('h-2');
    });

    it('retorna arreglo vacío cuando la misión aún no tiene hitos', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: { message: 'Sin hitos', data: [] },
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await obtenerHitosMision('mis-vacia');
      expect(res.exito).toBe(true);
      expect(res.data).toEqual([]);
    });

    it('maneja errores 403, 404, 400 y error de red en español', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Forbidden' },
        response: { ok: false, status: 403 } as Response,
      });
      const r403 = await obtenerHitosMision('mis-1');
      expect(r403.exito).toBe(false);
      expect(r403.codigoError).toBe(403);
      expect(r403.mensaje).toContain('misiones:leer');

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Not found' },
        response: { ok: false, status: 404 } as Response,
      });
      const r404 = await obtenerHitosMision('mis-404');
      expect(r404.exito).toBe(false);
      expect(r404.codigoError).toBe(404);

      vi.mocked(apiClient.GET).mockRejectedValueOnce(new Error('Network down'));
      const rNet = await obtenerHitosMision('mis-net');
      expect(rNet.exito).toBe(false);
      expect(rNet.codigoError).toBe(500);

      const rEmptyId = await obtenerHitosMision('   ');
      expect(rEmptyId.exito).toBe(false);
      expect(rEmptyId.codigoError).toBe(400);
    });
  });
});

describe('misionesService.listar — errores HTTP y parámetros vacíos (QA H24)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('propaga el mensaje y errors[] de un 400 sin convertirlo en texto genérico', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'Parámetros de consulta inválidos.',
        errors: [
          { campo: 'fechaDesde', mensaje: 'fechaDesde no puede ser posterior a fechaHasta.' },
        ],
      } as unknown as never,
      response: { ok: false, status: 400 } as Response,
    });

    const res = await misionesService.listar({
      busqueda: '',
      estado: 'COMPLETADA',
      tipoMision: 'TODOS',
      prioridad: '',
      delegacion: 'TODAS',
      fechaDesde: '2026-12-10',
      fechaHasta: '2026-12-01',
      page: 1,
      limit: 10,
    });

    expect(res.exito).toBe(false);
    expect(res.codigoError).toBe(400);
    expect(res.mensaje).toContain('fechaDesde no puede ser posterior a fechaHasta.');
    expect(res.errores?.[0].campo).toBe('fechaDesde');
  });

  it('conserva el mensaje del servidor en un 500 y omite filtros vacíos o con espacios', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Error interno del servidor al consultar misiones.' } as unknown as never,
      response: { ok: false, status: 500 } as Response,
    });

    const res = await misionesService.listar({
      busqueda: '   ',
      estado: 'TODOS',
      tipoMision: 'TODOS',
      prioridad: '',
      delegacion: 'TODAS',
      fechaDesde: '   ',
      fechaHasta: '',
      page: 1,
      limit: 10,
    });

    expect(res.exito).toBe(false);
    expect(res.codigoError).toBe(500);
    expect(res.mensaje).toBe('Error interno del servidor al consultar misiones.');
    const llamada = vi.mocked(apiClient.GET).mock.calls[0][1] as { params: { query: Record<string, unknown> } };
    expect(llamada.params.query).toEqual({ page: 1, limit: 10 });
  });
});
