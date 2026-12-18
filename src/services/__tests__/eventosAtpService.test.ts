import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api/client';
import {
  actualizarEventoAtp,
  crearEventoAtp,
  desvincularEntidadesEventoAtp,
  eliminarEventoAtp,
  EventoAtpServiceError,
  listarEventosAtp,
  obtenerEventoAtp,
  obtenerResumenEventoAtp,
  vincularEntidadesEventoAtp,
} from '../eventosAtpService';
import type { CrearEventoAtpInput, EventoAtpDetalle } from '@/types/eventoAtp';

const payload: CrearEventoAtpInput = {
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion:
    'Sistema frontal con precipitaciones intensas y vientos moderados a fuertes durante 48 horas.',
  tipoAmenaza: 'METEOROLOGICA',
  nivelAlerta: 'AMARILLA',
  fechaInicio: '2026-05-01T10:00',
  fechaTermino: '2026-05-03T18:00',
  delegacionIds: ['30000000-0000-4000-8000-000000000001'],
};

const evento: EventoAtpDetalle = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: payload.nombre,
  descripcion: payload.descripcion,
  tipoAmenaza: payload.tipoAmenaza,
  nivelAlerta: payload.nivelAlerta,
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO',
  delegaciones: [
    {
      id: '30000000-0000-4000-8000-000000000001',
      codigo: 'DEL_NORTE',
      nombre: 'Delegación Municipal Norte',
    },
  ],
  creadoPorId: '00000000-0000-4000-8000-000000000001',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
};

describe('eventosAtpService (H61)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe enviar el payload a POST /api/eventos-atp y retornar el evento creado', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      data: {
        message: 'Evento ATP registrado exitosamente.',
        data: evento,
      },
      response: { status: 201 } as Response,
    } as never);

    const resultado = await crearEventoAtp(payload);

    expect(apiClient.POST).toHaveBeenCalledWith('/api/eventos-atp', {
      body: payload,
    });
    expect(resultado).toEqual(evento);
  });

  it('debe propagar el mensaje de conflicto cuando el código ya existe', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      error: {
        message: "Ya existe un Evento ATP registrado con el código 'ATP-2026-0001'.",
      },
      response: { status: 409 } as Response,
    } as never);

    await expect(crearEventoAtp(payload)).rejects.toMatchObject({
      name: 'EventoAtpServiceError',
      statusCode: 409,
      message: expect.stringContaining('Ya existe un Evento ATP'),
    });
  });

  it('debe traducir el 403 a un mensaje de permisos', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      error: { message: 'Acceso denegado.' },
      response: { status: 403 } as Response,
    } as never);

    await expect(crearEventoAtp(payload)).rejects.toThrow(
      /Se requiere perfil de Administrador o el permiso eventos_atp:crear/i
    );
  });

  it('debe preservar el mensaje específico del servidor en un 403', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      error: { message: 'El usuario especificado se encuentra inactivo.' },
      response: { status: 403 } as Response,
    } as never);

    await expect(crearEventoAtp(payload)).rejects.toThrow(/inactivo/i);
  });

  it('debe traducir el 401 a un mensaje institucional de sesión expirada', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      error: {
        message:
          'Se requiere cabecera de autenticación Authorization: Bearer <token>.',
      },
      response: { status: 401 } as Response,
    } as never);

    await expect(crearEventoAtp(payload)).rejects.toThrow(
      /Su sesión ha expirado o no está autenticado/i
    );
  });

  it('debe conservar el detalle de errores por campo en un 400', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      error: {
        message: 'Datos de creación de Evento ATP inválidos.',
        errors: [
          {
            campo: 'fechaTermino',
            mensaje:
              'La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio',
          },
        ],
      },
      response: { status: 400 } as Response,
    } as never);

    await expect(crearEventoAtp(payload)).rejects.toMatchObject({
      name: 'EventoAtpServiceError',
      statusCode: 400,
      apiError: {
        errors: [
          {
            campo: 'fechaTermino',
            mensaje:
              'La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio',
          },
        ],
      },
    });
  });

  it('debe usar el fallback HTTP cuando la respuesta no trae cuerpo de error', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      error: undefined,
      response: { status: 502 } as Response,
    } as never);

    await expect(crearEventoAtp(payload)).rejects.toThrow(
      /Error HTTP 502: No fue posible crear el Evento ATP/
    );
  });

  it('debe encapsular errores inesperados en EventoAtpServiceError', async () => {
    vi.spyOn(apiClient, 'POST').mockRejectedValueOnce(
      new Error('Fallo de red inesperado')
    );

    await expect(crearEventoAtp(payload)).rejects.toBeInstanceOf(
      EventoAtpServiceError
    );
  });

  it('debe validar que el servicio no fabrique eventos ante fallos de conexión', async () => {
    vi.spyOn(apiClient, 'POST').mockRejectedValueOnce(
      new TypeError('Failed to fetch')
    );

    await expect(crearEventoAtp(payload)).rejects.toBeInstanceOf(
      EventoAtpServiceError
    );
  });
});

describe('eventosAtpService (H60) - listado, detalle y vinculación', () => {
  const eventoAtpId = '50000000-0000-4000-8000-000000000001';
  const incidenteId = 'a0000000-0000-4000-8000-000000000001';

  const resumen = {
    id: eventoAtpId,
    codigo: 'ATP-2026-0001',
    nombre: 'Sistema Frontal Mayo 2026',
    descripcion: 'Sistema frontal con precipitaciones intensas.',
    tipoAmenaza: 'METEOROLOGICA' as const,
    nivelAlerta: 'AMARILLA' as const,
    fechaInicio: '2026-05-01T10:00:00.000Z',
    fechaTermino: '2026-05-03T18:00:00.000Z',
    estado: 'ACTIVO' as const,
    delegaciones: [],
    creadoPorId: '00000000-0000-4000-8000-000000000003',
    creadoEn: '2026-05-01T09:55:00.000Z',
    actualizadoEn: '2026-05-01T09:55:00.000Z',
    totalVinculados: 0,
  };

  const resultadoVinculacion = {
    eventoAtpId,
    accion: 'VINCULADO' as const,
    entidades: {
      incidentes: [
        {
          tipo: 'INCIDENTE' as const,
          id: incidenteId,
          codigo: 'INC-2026-0001',
          nombre: 'Inundación',
          eventoAtpIdAnterior: null,
        },
      ],
      eventosPrevencion: [],
      recuperaciones: [],
      eventosAsistenciaSocial: [],
    },
    reasignadas: [],
    noEncontradas: [],
    noDesvinculadas: [],
    vinculadoPorId: '00000000-0000-4000-8000-000000000003',
    ocurridoEn: '2026-05-01T10:00:00.000Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista Eventos ATP con los filtros recibidos', async () => {
    vi.spyOn(apiClient, 'GET').mockResolvedValueOnce({
      data: {
        message: 'Listado de Eventos ATP obtenido exitosamente.',
        data: [resumen],
        meta: {
          total: 1,
          page: 1,
          limit: 100,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      },
      response: { status: 200 } as Response,
    } as never);

    const resultado = await listarEventosAtp({ estado: 'ACTIVO', limit: 100 });

    expect(apiClient.GET).toHaveBeenCalledWith('/api/eventos-atp', {
      params: { query: { estado: 'ACTIVO', limit: 100 } },
    });
    expect(resultado.exito).toBe(true);
    expect(resultado.eventos).toHaveLength(1);
    expect(resultado.meta?.total).toBe(1);
  });

  it('traduce el 403 del listado a un mensaje de permisos', async () => {
    vi.spyOn(apiClient, 'GET').mockResolvedValueOnce({
      error: { message: 'Acceso denegado.' },
      response: { status: 403 } as Response,
    } as never);

    const resultado = await listarEventosAtp();

    expect(resultado.exito).toBe(false);
    expect(resultado.codigoError).toBe(403);
    expect(resultado.mensaje).toMatch(/eventos_atp:leer/);
  });

  it('obtiene el detalle de un Evento ATP', async () => {
    vi.spyOn(apiClient, 'GET').mockResolvedValueOnce({
      data: {
        message: 'Evento ATP obtenido exitosamente.',
        data: {
          ...resumen,
          vinculos: {
            incidentes: [],
            eventosPrevencion: [],
            recuperaciones: [],
            eventosAsistenciaSocial: [],
          },
        },
      },
      response: { status: 200 } as Response,
    } as never);

    const resultado = await obtenerEventoAtp(eventoAtpId);

    expect(apiClient.GET).toHaveBeenCalledWith('/api/eventos-atp/{id}', {
      params: { path: { id: eventoAtpId } },
    });
    expect(resultado.exito).toBe(true);
    expect(resultado.datos?.vinculos.incidentes).toEqual([]);
  });

  it('obtiene el resumen y los contadores de un Evento ATP', async () => {
    vi.spyOn(apiClient, 'GET').mockResolvedValueOnce({
      data: {
        message: 'Resumen de Evento ATP obtenido exitosamente.',
        data: {
          ...resumen,
          contadores: {
            incidentes: 8,
            eventosPrevencion: 3,
            recuperaciones: 2,
            eventosAsistenciaSocial: 1,
            total: 14,
          },
        },
      },
      response: { status: 200 } as Response,
    } as never);

    const resultado = await obtenerResumenEventoAtp(eventoAtpId);

    expect(apiClient.GET).toHaveBeenCalledWith(
      '/api/eventos-atp/{id}/resumen',
      { params: { path: { id: eventoAtpId } } }
    );
    expect(resultado.exito).toBe(true);
    expect(resultado.datos?.contadores).toEqual({
      incidentes: 8,
      eventosPrevencion: 3,
      recuperaciones: 2,
      eventosAsistenciaSocial: 1,
      total: 14,
    });
  });

  it.each([401, 403, 404, 500])(
    'traduce el error %s al obtener el resumen de un Evento ATP',
    async (status) => {
      vi.spyOn(apiClient, 'GET').mockResolvedValueOnce({
        error: { message: `Error ${status}` },
        response: { status } as Response,
      } as never);

      const resultado = await obtenerResumenEventoAtp(eventoAtpId);

      expect(resultado.exito).toBe(false);
      expect(resultado.codigoError).toBe(status);
      expect(resultado.mensaje.length).toBeGreaterThan(0);
    }
  );

  it('vincula entidades a un Evento ATP', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      data: {
        message: 'Entidades vinculadas exitosamente.',
        data: resultadoVinculacion,
      },
      response: { status: 200 } as Response,
    } as never);

    const resultado = await vincularEntidadesEventoAtp(eventoAtpId, {
      incidenteIds: [incidenteId],
    });

    expect(apiClient.POST).toHaveBeenCalledWith(
      '/api/eventos-atp/{id}/vinculos',
      {
        params: { path: { id: eventoAtpId } },
        body: { incidenteIds: [incidenteId] },
      }
    );
    expect(resultado.accion).toBe('VINCULADO');
  });

  it('lanza EventoAtpServiceError con el 409 al no estar ACTIVO', async () => {
    vi.spyOn(apiClient, 'POST').mockResolvedValueOnce({
      error: { message: 'El Evento ATP no está ACTIVO.' },
      response: { status: 409 } as Response,
    } as never);

    await expect(
      vincularEntidadesEventoAtp(eventoAtpId, { incidenteIds: [incidenteId] })
    ).rejects.toMatchObject({
      name: 'EventoAtpServiceError',
      statusCode: 409,
      message: expect.stringContaining('no está ACTIVO'),
    });
  });

  it('desvincula entidades de un Evento ATP', async () => {
    vi.spyOn(apiClient, 'DELETE').mockResolvedValueOnce({
      data: {
        message: 'Entidades desvinculadas exitosamente.',
        data: { ...resultadoVinculacion, accion: 'DESVINCULADO' },
      },
      response: { status: 200 } as Response,
    } as never);

    const resultado = await desvincularEntidadesEventoAtp(eventoAtpId, {
      incidenteIds: [incidenteId],
    });

    expect(apiClient.DELETE).toHaveBeenCalledWith(
      '/api/eventos-atp/{id}/vinculos',
      {
        params: { path: { id: eventoAtpId } },
        body: { incidenteIds: [incidenteId] },
      }
    );
    expect(resultado.accion).toBe('DESVINCULADO');
  });

  it('encapsula fallos de red al desvincular', async () => {
    vi.spyOn(apiClient, 'DELETE').mockRejectedValueOnce(
      new TypeError('Failed to fetch')
    );

    await expect(
      desvincularEntidadesEventoAtp(eventoAtpId, {
        incidenteIds: [incidenteId],
      })
    ).rejects.toBeInstanceOf(EventoAtpServiceError);
  });
});

describe('eventosAtpService - Edición de Eventos ATP (H64)', () => {
  const eventoAtpId = '50000000-0000-4000-8000-000000000001';

  it('envía PATCH /api/eventos-atp/{id} y retorna el evento actualizado', async () => {
    const actualizado = {
      ...evento,
      nivelAlerta: 'ROJA' as const,
      estado: 'FINALIZADO' as const,
      fechaTermino: '2026-05-05T18:00:00.000Z',
    };
    vi.spyOn(apiClient, 'PATCH').mockResolvedValueOnce({
      data: {
        message: 'Evento ATP actualizado exitosamente.',
        data: actualizado,
      },
      response: { status: 200 } as Response,
    } as never);

    const resultado = await actualizarEventoAtp(eventoAtpId, {
      nivelAlerta: 'ROJA',
      estado: 'FINALIZADO',
      fechaTermino: '2026-05-05T18:00:00.000Z',
    });

    expect(apiClient.PATCH).toHaveBeenCalledWith('/api/eventos-atp/{id}', {
      params: { path: { id: eventoAtpId } },
      body: {
        nivelAlerta: 'ROJA',
        estado: 'FINALIZADO',
        fechaTermino: '2026-05-05T18:00:00.000Z',
      },
    });
    expect(resultado.estado).toBe('FINALIZADO');
  });

  it('traduce el 403 a un mensaje que cita eventos_atp:editar', async () => {
    vi.spyOn(apiClient, 'PATCH').mockResolvedValueOnce({
      error: { message: 'Acceso denegado.' },
      response: { status: 403 } as Response,
    } as never);

    await expect(
      actualizarEventoAtp(eventoAtpId, { nivelAlerta: 'ROJA' })
    ).rejects.toThrow(/eventos_atp:editar/i);
  });

  it('traduce el 409 a un mensaje de evento no editable', async () => {
    vi.spyOn(apiClient, 'PATCH').mockResolvedValueOnce({
      error: {
        message: 'No es posible editar un Evento ATP en estado FINALIZADO.',
      },
      response: { status: 409 } as Response,
    } as never);

    await expect(
      actualizarEventoAtp(eventoAtpId, { nivelAlerta: 'ROJA' })
    ).rejects.toThrow(/no está ACTIVO|No es posible editar/i);
  });

  it('conserva los errores por campo de un 400', async () => {
    vi.spyOn(apiClient, 'PATCH').mockResolvedValueOnce({
      error: {
        message: 'Datos inválidos',
        errors: [
          {
            campo: 'fechaTermino',
            mensaje: 'La fecha de término debe ser posterior al inicio',
          },
        ],
      },
      response: { status: 400 } as Response,
    } as never);

    await expect(
      actualizarEventoAtp(eventoAtpId, { fechaTermino: '2026-05-01T10:00:00.000Z' })
    ).rejects.toMatchObject({
      apiError: {
        errors: [expect.objectContaining({ campo: 'fechaTermino' })],
      },
    });
  });
});

describe('eventosAtpService (H63) - baja lógica', () => {
  const eventoAtpId = '50000000-0000-4000-8000-000000000001';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ejecuta DELETE /api/eventos-atp/{id} y retorna el payload de baja', async () => {
    vi.spyOn(apiClient, 'DELETE').mockResolvedValueOnce({
      data: {
        message: 'Evento ATP dado de baja lógicamente exitosamente.',
        data: {
          id: eventoAtpId,
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          activo: false,
          eliminadoPorId: '00000000-0000-4000-8000-000000000001',
          eliminadoEn: '2026-12-04T15:30:00.000Z',
        },
      },
      response: { status: 200 } as Response,
    } as never);

    const resultado = await eliminarEventoAtp(eventoAtpId);

    expect(apiClient.DELETE).toHaveBeenCalledWith('/api/eventos-atp/{id}', {
      params: { path: { id: eventoAtpId } },
    });
    expect(resultado.activo).toBe(false);
  });

  it('conserva el detalle de dependencias activas en un 409', async () => {
    const dependencias = {
      incidentes: [
        {
          id: 'a0000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-0001',
          nombre: 'Inundación',
          estado: 'EN_ATENCION',
        },
      ],
      eventosPrevencion: [],
      recuperaciones: [],
      eventosAsistenciaSocial: [],
      misiones: [],
      totales: {
        incidentes: 1,
        eventosPrevencion: 0,
        recuperaciones: 0,
        eventosAsistenciaSocial: 0,
        misiones: 0,
        total: 1,
      },
    };

    vi.spyOn(apiClient, 'DELETE').mockResolvedValueOnce({
      error: {
        statusCode: 409,
        error: 'Conflict',
        codigo: 'EVENTO_ATP_CON_OPERACIONES_ACTIVAS',
        message:
          "No es posible dar de baja el Evento ATP 'ATP-2026-0001' porque mantiene operaciones activas vinculadas.",
        detalles: dependencias,
      },
      response: { status: 409 } as Response,
    } as never);

    await expect(eliminarEventoAtp(eventoAtpId)).rejects.toMatchObject({
      name: 'EventoAtpServiceError',
      statusCode: 409,
      dependenciasActivas: dependencias,
      message: expect.stringContaining('mantiene operaciones activas vinculadas'),
    });
  });

  it('conserva el motivo específico devuelto por el servidor en un 403', async () => {
    vi.spyOn(apiClient, 'DELETE').mockResolvedValueOnce({
      error: {
        message:
          'Acceso denegado. Se requiere el perfil de Administrador o el permiso eventos_atp:eliminar.',
      },
      response: { status: 403 } as Response,
    } as never);

    await expect(eliminarEventoAtp(eventoAtpId)).rejects.toMatchObject({
      statusCode: 403,
      message: expect.stringContaining('eventos_atp:eliminar'),
    });
  });

  it('usa el mensaje institucional de permiso cuando el servidor no entrega motivo', async () => {
    vi.spyOn(apiClient, 'DELETE').mockResolvedValueOnce({
      error: {},
      response: { status: 403 } as Response,
    } as never);

    await expect(eliminarEventoAtp(eventoAtpId)).rejects.toMatchObject({
      statusCode: 403,
      message: expect.stringContaining('eventos_atp:eliminar'),
    });
  });

  it('traduce el 404 a un mensaje de evento inexistente o ya eliminado', async () => {
    vi.spyOn(apiClient, 'DELETE').mockResolvedValueOnce({
      error: { message: 'El Evento ATP no existe o ya fue dado de baja.' },
      response: { status: 404 } as Response,
    } as never);

    await expect(eliminarEventoAtp(eventoAtpId)).rejects.toMatchObject({
      statusCode: 404,
      message: expect.stringContaining('no existe o ya fue dado de baja'),
    });
  });

  it('encapsula fallos de red en EventoAtpServiceError', async () => {
    vi.spyOn(apiClient, 'DELETE').mockRejectedValueOnce(
      new TypeError('Failed to fetch')
    );

    await expect(eliminarEventoAtp(eventoAtpId)).rejects.toBeInstanceOf(
      EventoAtpServiceError
    );
  });
});
