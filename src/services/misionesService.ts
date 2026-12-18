/**
 * Capa DAL (Data Access Layer) para el módulo de Misiones Operativas (Centro de Mando / Despacho).
 * Soporta listado paginado y filtrado táctico (HU-34), consulta detallada (HU-17) y
 * despacho de cuadrillas con liberación atómica de patrulla (HU-21 / Regla ICS §3.2).
 * Conforme a docs/architecture/architecture.md.
 */

import apiClient from '@/lib/api/client';
import { getAuthCookie } from '@/lib/utils/cookieUtils';
import { ordenarYDeduplicarHitos } from '@/lib/utils/misionHitosUtils';
import { catalogosService } from '@/services/catalogosService';
import type { paths } from '@/types/api-generated';
import type {
  FiltrosMisiones,
  MisionItem,
  MisionDetalleCompleto,
  MisionHitoTimelineItem,
  DespacharCuadrillaDTO,
  DespacharCuadrillaResponse,
  DespacharPatrullaPayload,
  ResultadoDespacharPatrulla,
  TipoMision,
  PrioridadMision,
} from '@/types/misiones';

export const DEFAULT_ENCARGADO_ID = '00000000-0000-4000-8000-000000000003';

function obtenerTokenSesion(): string | null {
  return (
    getAuthCookie() ||
    (typeof window !== 'undefined'
      ? localStorage.getItem('sgrai_auth_token') || localStorage.getItem('token')
      : null)
  );
}

export interface ResultadoListarMisiones {
  exito: boolean;
  data: MisionItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  mensaje: string;
  codigoError?: number;
  errores?: Array<{ campo: string; mensaje: string }>;
}

export interface ResultadoDetalleMision {
  exito: boolean;
  datos?: MisionDetalleCompleto;
  mensaje: string;
  codigoError?: number;
}

export interface ResultadoHitosMision {
  exito: boolean;
  data: MisionHitoTimelineItem[];
  mensaje: string;
  codigoError?: number;
}

export interface ResultadoDespacharCuadrilla {
  exito: boolean;
  datos?: DespacharCuadrillaResponse['data'];
  mensaje: string;
  codigoError?: number;
  codigo?: string;
  detalles?: Record<string, unknown>;
}

async function extraerDetalleErrorApiMisiones(error: unknown): Promise<{
  message?: string;
  errors?: Array<{ campo?: string; mensaje?: string; message?: string }>;
}> {
  if (!error) return {};
  if (typeof error === 'string') {
    try {
      const parsed = JSON.parse(error) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as { message?: string; errors?: Array<{ campo?: string; mensaje?: string; message?: string }> };
      }
    } catch {
      return { message: error };
    }
  }
  if (typeof Blob !== 'undefined' && error instanceof Blob) {
    try {
      const parsed = JSON.parse(await error.text()) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as { message?: string; errors?: Array<{ campo?: string; mensaje?: string; message?: string }> };
      }
    } catch {
      return {};
    }
  }
  if (typeof error === 'object') {
    return error as { message?: string; errors?: Array<{ campo?: string; mensaje?: string; message?: string }> };
  }
  return {};
}

export const misionesService = {
  /**
   * Consulta el listado paginado y filtrado de misiones operativas.
   */
  async listar(
    filtros: FiltrosMisiones,
    userId: string = DEFAULT_ENCARGADO_ID
  ): Promise<ResultadoListarMisiones> {
    type ListarMisionesQuery = NonNullable<
      paths['/api/misiones']['get']['parameters']['query']
    >;

    const query: ListarMisionesQuery = {
      page: filtros.page || 1,
      limit: filtros.limit || 10,
    };

    if (filtros.busqueda?.trim()) {
      query.busqueda = filtros.busqueda.trim();
    }

    if (filtros.estado && filtros.estado !== 'TODOS') {
      const estadoApi = filtros.estado === 'EN_PROCESO' ? 'EN_CURSO' : filtros.estado;
      query.estado = estadoApi as NonNullable<ListarMisionesQuery['estado']>;
    }

    if (filtros.tipoMision && filtros.tipoMision !== 'TODOS') {
      query.tipoMision = filtros.tipoMision as TipoMision;
    }

    if (filtros.prioridad) {
      query.prioridad = filtros.prioridad as PrioridadMision;
    }

    if (filtros.eventoAtpId) {
      query.eventoAtpId = filtros.eventoAtpId;
    }

    if (filtros.fechaDesde?.trim()) {
      query.fechaDesde = filtros.fechaDesde.trim();
    }

    if (filtros.fechaHasta?.trim()) {
      query.fechaHasta = filtros.fechaHasta.trim();
    }

    if (filtros.ordenarPor) {
      query.ordenarPor = filtros.ordenarPor;
    }

    if (filtros.orden) {
      query.orden = filtros.orden;
    }

    // Priorizar UUID canónico de delegación (H51) y preservar traducción por nombre para Encargado
    if (filtros.delegacionId?.trim()) {
      query.delegacionId = filtros.delegacionId.trim();
    } else if (filtros.delegacion && filtros.delegacion !== 'TODAS') {
      const delegacionId = catalogosService.resolverDelegacionId(filtros.delegacion);
      if (delegacionId) {
        query.delegacionId = delegacionId;
      }
    }

    try {
      const token = obtenerTokenSesion();

      void userId;
      const { data, error, response } = await apiClient.GET('/api/misiones', {
        params: {
          query,
        },
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (error || !response?.ok) {
        const status = response?.status || 500;
        const detalle = await extraerDetalleErrorApiMisiones(error);
        const errores = (detalle.errors ?? [])
          .map((item) => ({
            campo: item.campo ?? '',
            mensaje: item.mensaje ?? item.message ?? '',
          }))
          .filter((item) => item.mensaje.trim().length > 0);
        const mensajeDetalle =
          status === 400 && errores.length > 0
            ? errores.map((item) => item.mensaje).join(' ')
            : detalle.message?.trim();
        const msg =
          status === 401
            ? 'Sesión no válida o expirada al consultar misiones.'
            : status === 403
              ? 'No tienes permisos suficientes para listar misiones operativas.'
              : mensajeDetalle || `Error ${status} al consultar misiones.`;
        return {
          exito: false,
          data: [],
          meta: {
            total: 0,
            page: filtros.page,
            limit: filtros.limit,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          },
          mensaje: msg,
          codigoError: status,
          ...(errores.length > 0 ? { errores } : {}),
        };
      }

      const lista = Array.isArray(data?.data) ? data.data : [];
      const meta = data?.meta || {
        total: lista.length,
        page: filtros.page,
        limit: filtros.limit,
        totalPages: Math.ceil((lista.length || 1) / filtros.limit),
        hasNext: false,
        hasPrev: false,
      };

      return {
        exito: true,
        data: lista,
        meta: {
          total: meta.total ?? 0,
          page: meta.page ?? filtros.page,
          limit: meta.limit ?? filtros.limit,
          totalPages: meta.totalPages ?? 1,
          hasNext: Boolean(meta.hasNext),
          hasPrev: Boolean(meta.hasPrev),
        },
        mensaje: data?.message || 'Misiones obtenidas exitosamente.',
      };
    } catch {
      return {
        exito: false,
        data: [],
        meta: {
          total: 0,
          page: filtros.page,
          limit: filtros.limit,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        mensaje: 'Error de conexión con el servidor municipal.',
        codigoError: 500,
      };
    }
  },

  /**
   * Consulta el detalle completo de una misión operativa por su UUID.
   *
   * @param id UUID de la misión
   * @param userId UUID del usuario autenticado (Encargado, Admin o Supervisor)
   */
  async obtenerDetalle(
    id: string,
    userId: string = DEFAULT_ENCARGADO_ID
  ): Promise<ResultadoDetalleMision> {
    const idLimpio = id?.trim();

    if (!idLimpio) {
      return {
        exito: false,
        codigoError: 400,
        mensaje: 'Identificador de misión no válido.',
      };
    }

    try {
      void userId;
      const token = obtenerTokenSesion();
      const { data, error, response } = await apiClient.GET('/api/misiones/{id}', {
        params: {
          path: { id: idLimpio },
        },
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (response?.status === 403) {
        return {
          exito: false,
          codigoError: 403,
          mensaje:
            'No tienes permisos suficientes (misiones:leer) para visualizar el detalle de esta misión.',
        };
      }

      if (response?.status === 404) {
        return {
          exito: false,
          codigoError: 404,
          mensaje: 'La misión solicitada no existe o fue eliminada.',
        };
      }

      if (error || !response?.ok) {
        const errorMsg =
          typeof error === 'object' && error !== null && 'message' in error
            ? String((error as { message: unknown }).message)
            : 'Error al consultar el detalle de la misión.';

        return {
          exito: false,
          codigoError: response?.status || 500,
          mensaje: errorMsg,
        };
      }

      if (data?.data) {
        return {
          exito: true,
          datos: data.data,
          mensaje: data.message || 'Detalle de misión obtenido exitosamente.',
        };
      }

      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Respuesta inesperada del servidor municipal.',
      };
    } catch {
      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Error de conexión con el servidor al obtener el detalle de la misión.',
      };
    }
  },

  /**
   * Consulta los hitos cronológicos persistidos de una misión operativa (HU-23).
   * Endpoint: GET /api/misiones/{id}/hitos (orden ascendente por creadoEn, id).
   */
  async obtenerHitos(
    id: string,
    userId: string = DEFAULT_ENCARGADO_ID
  ): Promise<ResultadoHitosMision> {
    const idLimpio = id?.trim();

    if (!idLimpio) {
      return {
        exito: false,
        data: [],
        codigoError: 400,
        mensaje: 'Identificador de misión no válido.',
      };
    }

    try {
      const token =
        getAuthCookie() ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('sgrai_auth_token') || localStorage.getItem('token')
          : null);

      const resultado = await apiClient.GET('/api/misiones/{id}/hitos', {
        params: {
          path: { id: idLimpio },
        },
        headers: {
          'x-user-id': userId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const { data, error, response } = resultado ?? {};

      if (response?.status === 400) {
        return {
          exito: false,
          data: [],
          codigoError: 400,
          mensaje: 'El identificador de la misión no es válido.',
        };
      }

      if (response?.status === 401) {
        return {
          exito: false,
          data: [],
          codigoError: 401,
          mensaje: 'Sesión no válida o expirada al consultar la línea de tiempo de la misión.',
        };
      }

      if (response?.status === 403) {
        return {
          exito: false,
          data: [],
          codigoError: 403,
          mensaje:
            'No tienes permisos suficientes (misiones:leer) para visualizar la línea de tiempo de esta misión.',
        };
      }

      if (response?.status === 404) {
        return {
          exito: false,
          data: [],
          codigoError: 404,
          mensaje: 'La misión solicitada no existe o fue eliminada.',
        };
      }

      if (error || !response?.ok) {
        const errorMsg =
          typeof error === 'object' && error !== null && 'message' in error
            ? String((error as { message: unknown }).message)
            : 'Error al consultar la línea de tiempo de la misión.';

        return {
          exito: false,
          data: [],
          codigoError: response?.status || 500,
          mensaje: errorMsg,
        };
      }

      const listaCruda = Array.isArray(data?.data) ? data.data : [];
      const hitosNormalizados = ordenarYDeduplicarHitos(
        listaCruda as MisionHitoTimelineItem[]
      );

      return {
        exito: true,
        data: hitosNormalizados,
        mensaje: data?.message || 'Hitos cronológicos de la misión obtenidos exitosamente.',
      };
    } catch {
      return {
        exito: false,
        data: [],
        codigoError: 500,
        mensaje: 'Error de conexión con el servidor al consultar los hitos de la misión.',
      };
    }
  },

  /**
   * Despacha una cuadrilla operativa a un incidente táctico (HU-21).
   * Al completarse con éxito, la API ejecuta la regla ICS §3.2 liberando a la patrulla verificadora.
   *
   * @param dto Datos del despacho de cuadrilla
   * @param userId UUID del usuario que ejecuta la acción
   * @param tokenOverride Token opcional para pruebas unitarias
   */
  async despacharCuadrilla(
    dto: DespacharCuadrillaDTO,
    userId: string = DEFAULT_ENCARGADO_ID,
    tokenOverride?: string
  ): Promise<ResultadoDespacharCuadrilla> {
    try {
      const token =
        tokenOverride ||
        getAuthCookie() ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('sgrai_auth_token') || localStorage.getItem('token')
          : null);

      const { data, error, response } = await apiClient.POST('/api/misiones', {
        params: {
          header: {
            'x-user-id': userId,
            ...(token ? { authorization: `Bearer ${token}` } : {}),
          },
        },
        body: dto as paths['/api/misiones']['post']['requestBody']['content']['application/json'],
      });

      const errPayload = error as unknown as {
        message?: string;
        error?: string;
        codigo?: string;
        detalles?: Record<string, unknown>;
        errors?: Array<{ path?: string; campo?: string; message?: string; mensaje?: string }>;
      } | null;

      if (!response.ok || error) {
        const erroresZod = Array.isArray(errPayload?.errors)
          ? errPayload.errors
              .map((e) => e.message || e.mensaje)
              .filter((m): m is string => Boolean(m && m.trim()))
          : [];
        let mensaje =
          (erroresZod.length > 0 ? erroresZod.join('. ') : null) ||
          errPayload?.message ||
          errPayload?.error ||
          'Error al despachar la cuadrilla operativa.';

        if (response.status === 409) {
          if (errPayload?.codigo === 'VERIFICACION_EN_CURSO') {
            const patrullaNombre = (errPayload?.detalles as Record<string, unknown> | undefined)
              ?.patrullaNombre;
            if (errPayload?.message) {
              mensaje = errPayload.message;
            } else if (patrullaNombre) {
              mensaje = `No es posible despachar una cuadrilla operativa: la patrulla verificadora asignada ('${String(patrullaNombre)}') aún no ha finalizado la evaluación técnica en terreno.`;
            } else {
              mensaje =
                'No es posible despachar una cuadrilla operativa: la patrulla verificadora aún no ha finalizado la evaluación técnica en terreno.';
            }
          } else {
            mensaje =
              errPayload?.message ||
              'Conflicto al asignar cuadrilla: el recurso o el incidente ya han sido modificados.';
          }
        } else if (response.status === 403) {
          mensaje =
            errPayload?.message ||
            'Acceso denegado. Se requiere el permiso "misiones:asignar" para despachar cuadrillas.';
        } else if (response.status === 404) {
          mensaje =
            errPayload?.message || 'El incidente o la cuadrilla seleccionada no fueron encontrados.';
        }

        return {
          exito: false,
          codigoError: response.status,
          codigo: errPayload?.codigo,
          detalles: errPayload?.detalles,
          mensaje,
        };
      }

      const payloadExito = data as unknown as {
        message?: string;
        data?: DespacharCuadrillaResponse['data'];
      } | null;

      return {
        exito: true,
        datos: payloadExito?.data,
        mensaje: payloadExito?.message || 'Cuadrilla despachada exitosamente.',
      };
    } catch {
      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Error de conexión con el servidor al despachar la cuadrilla.',
      };
    }
  },

  /**
   * Crea una misión operativa de tipo VERIFICACION y despacha la patrulla seleccionada (HU-20).
   * Ejecuta POST /api/misiones y maneja casos de éxito (201), conflicto de concurrencia (409)
   * y control de acceso RBAC (403).
   */
  async despacharPatrulla(
    payload: DespacharPatrullaPayload,
    userId: string = DEFAULT_ENCARGADO_ID
  ): Promise<ResultadoDespacharPatrulla> {
    const incidenteId = payload.incidenteId?.trim();
    const patrullaId = payload.patrullaId?.trim();

    if (!incidenteId || !patrullaId) {
      return {
        exito: false,
        codigoError: 400,
        mensaje: 'Debe especificar el incidente y la patrulla verificadora para el despacho.',
      };
    }

    try {
      const token = typeof window !== 'undefined' ? getAuthCookie() : undefined;

      const { data, error, response } = await apiClient.POST('/api/misiones', {
        params: {
          header: {
            'x-user-id': userId,
            ...(token ? { authorization: `Bearer ${token}` } : {}),
          },
        },
        body: {
          incidenteId,
          patrullaId,
          tipoMision: 'VERIFICACION',
          titulo: payload.titulo?.trim() || undefined,
          descripcion: payload.descripcion?.trim() || undefined,
          prioridad: payload.prioridad || undefined,
        },
      });

      if (response.status === 403) {
        return {
          exito: false,
          esForbidden: true,
          codigoError: 403,
          mensaje:
            (error as unknown as { message?: string })?.message ||
            'No cuenta con el permiso requerido (misiones:asignar) para despachar patrullas.',
        };
      }

      if (response.status === 409) {
        return {
          exito: false,
          esConflicto: true,
          codigoError: 409,
          mensaje:
            (error as unknown as { message?: string })?.message ||
            'La patrulla seleccionada ya no se encuentra disponible. Por favor selecciona otra patrulla.',
        };
      }

      if (!response.ok || !data || !('patrulla' in data.data)) {
        return {
          exito: false,
          codigoError: response.status,
          mensaje:
            (error as unknown as { message?: string })?.message ||
            `Error HTTP ${response.status} al despachar patrulla verificadora.`,
        };
      }

      if (!('patrulla' in data.data)) {
        return {
          exito: false,
          codigoError: 500,
          mensaje: 'La respuesta de despacho no incluyó los datos de la patrulla verificadora.',
        };
      }

      return {
        exito: true,
        data: data.data,
        mensaje: data.message || 'Misión de verificación creada y patrulla despachada exitosamente.',
      };
    } catch {
      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Error de conexión con el servidor municipal al despachar la patrulla.',
      };
    }
  },
};

export const obtenerDetalleMision = misionesService.obtenerDetalle;
export const obtenerHitosMision = (
  id: string,
  userId?: string
): Promise<ResultadoHitosMision> => misionesService.obtenerHitos(id, userId);
export const listarMisiones = misionesService.listar;
export const despacharCuadrilla = misionesService.despacharCuadrilla;
export const despacharPatrullaVerificadora = misionesService.despacharPatrulla;
