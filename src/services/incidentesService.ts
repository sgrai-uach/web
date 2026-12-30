/**
 * Capa DAL (Data Access Layer) para el Centro de Mando e Incidentes del Encargado.
 * Conforme a docs/architecture/architecture.md.
 */

import apiClient, { handleUnauthorizedSession } from '@/lib/api/client';
import type { components, paths } from '@/types/api-generated';
import type {
  IncidentesKpisData,
  CuadranteOpcion,
} from '@/types/incidentesKpis';
import { CUADRANTES_VALDIVIA_DEFAULT } from '@/types/incidentesKpis';
import type {
  AdjuntoEvidencia,
  DictamenAtencionTerreno,
  MaterialConsumidoDetalle,
} from '@/types/misiones';
import type { ResumenAsistenciaSocialIncidente } from '@/types/asistenciaSocial';

export const DEFAULT_ENCARGADO_ID = '00000000-0000-4000-8000-000000000003';

export type ListarIncidentesResponse = components['schemas']['ListarIncidentesResponse'];
export type IncidenteDetalleResponse = components['schemas']['IncidenteDetalleResponse'];
export type NivelCompromisoVivienda = 'SIN_DANO' | 'LEVE' | 'MODERADO' | 'GRAVE_INHABITABLE';

export interface RiesgosActivosEvaluacion {
  riesgoElectrico?: boolean;
  riesgoEstructural?: boolean;
  riesgoQuimicoSanitario?: boolean;
  aislamientoVial?: boolean;
}

export type IncidenteResumen = Omit<
  ListarIncidentesResponse['data'][number],
  'eventoAsistenciaSocial'
> & {
  tipoIncidenteId?: string | null;
  prioridadSugerida?: 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA' | null;
  justificacionPrioridad?: string | null;
  totalReportesTerreno?: number;
  /** Indica si la patrulla verificadora completó el informe/diagnóstico en terreno */
  verificado?: boolean;
  faenasCuadrillaCompletadas?: boolean;
  estadoTerrenoFinal?: string | null;
  horasHombreRegistradas?: number | null;
  dictamenTerreno?: DictamenAtencionTerreno | null;
  motivoNoAbordable?: string | null;
  fechaCierre?: string | null;
  reclasificadoEnTerreno?: boolean;
  justificacionReclasificacion?: string | null;
  cambioPrioridadMotivo?: string | null;
  tieneMisionDespachada?: boolean;
  tieneMisionEnCurso?: boolean;
  personasAfectadas?: number | null;
  asistenciaSocial?: ResumenAsistenciaSocialIncidente | null;
  eventoAsistenciaSocial?: ResumenAsistenciaSocialIncidente | null;
};
export type MisionDetalle = IncidenteDetalleResponse['data']['misiones'][number];
export type EstadoTrazabilidadNotificacion = NonNullable<
  MisionDetalle['trazabilidadNotificacion']
>;
export type ReporteEvaluacionTerreno = Omit<
  NonNullable<IncidenteDetalleResponse['data']['reportesEvaluacionTerreno']>[number],
  'materialesConsumidos'
> & {
  personasAfectadasPrevias?: number | null;
  personasAfectadasModificadas?: boolean;
  resumenFaenas?: string | null;
  detallesAdicionales?: string | null;
  materialesConsumidos?: MaterialConsumidoDetalle[] | null;
};
export type EvaluacionTerrenoDetalle = ReporteEvaluacionTerreno['evaluacion'];
export type ReclasificacionTipologiaResumen = NonNullable<
  IncidenteDetalleResponse['data']['reclasificacionTipologia']
>;
export type UltimoReporteIncidenteResumen = Omit<
  NonNullable<IncidenteDetalleResponse['data']['ultimoReporte']>,
  'materialesConsumidos'
> & {
  requiereAsistenciaSocial?: boolean;
  materialesConsumidos?: MaterialConsumidoDetalle[] | null;
  personasAfectadas?: number | null;
  personasAfectadasPrevias?: number | null;
  personasAfectadasModificadas?: boolean;
}

export type IncidenteDetalle = Omit<
  IncidenteDetalleResponse['data'],
  'reportesEvaluacionTerreno' | 'ultimoReporte' | 'eventoAsistenciaSocial'
> & {
  tipoIncidenteId?: string | null;
  dictamenTerreno?: DictamenAtencionTerreno | null;
  cambioPrioridadMotivo?: string | null;
  reportesEvaluacionTerreno?: ReporteEvaluacionTerreno[];
  ultimoReporte?: UltimoReporteIncidenteResumen | null;
  tieneMisionDespachada?: boolean;
  tieneMisionEnCurso?: boolean;
  personasAfectadas?: number | null;
  asistenciaSocial?: ResumenAsistenciaSocialIncidente | null;
  eventoAsistenciaSocial?: ResumenAsistenciaSocialIncidente | null;
  adjuntos?: AdjuntoEvidencia[];
};
export type PaginacionMeta = ListarIncidentesResponse['paginacion'];
export interface PaginacionMetaH34Incidentes {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
export type EstadoIncidente = IncidenteResumen['estado'];
export type PrioridadIncidente = IncidenteResumen['prioridad'];
export type RecursoAsociado = IncidenteDetalleResponse['data']['recursosAsociados'][number];

export type ListarIncidentesQuery = NonNullable<
  paths['/api/incidentes']['get']['parameters']['query']
>;

export interface ObtenerKpisQuery {
  fecha?: string;
  cuadranteId?: string;
}

export interface ResultadoKpisIncidentes {
  exito: boolean;
  datos?: IncidentesKpisData;
  mensaje: string;
  codigoError?: number;
}

export interface ResultadoListadoIncidentes {
  exito: boolean;
  incidentes: IncidenteResumen[];
  paginacion?: PaginacionMeta;
  meta?: PaginacionMetaH34Incidentes;
  mensaje: string;
  codigoError?: number;
}

export interface ResultadoDetalleIncidente {
  exito: boolean;
  datos?: IncidenteDetalle;
  mensaje: string;
  codigoError?: number;
}

export interface MisionAbiertaResolucion {
  id: string;
  codigo: string;
  estado: string;
  tipoMision: string;
}

export interface ResolucionIncidenteData {
  id: string;
  codigo: string;
  estado: 'RESUELTO';
  fechaCierre: string;
  actualizadoEn: string;
}

export interface ResultadoResolucionIncidente {
  exito: boolean;
  datos?: ResolucionIncidenteData;
  mensaje: string;
  codigoError?: number;
  misionesAbiertas?: MisionAbiertaResolucion[];
}

export function normalizarSocialIncidente<
  T extends {
    eventoAsistenciaSocial?: ResumenAsistenciaSocialIncidente | null;
    asistenciaSocial?: ResumenAsistenciaSocialIncidente | null;
  },
>(incidente: T): T {
  const social = incidente.eventoAsistenciaSocial ?? incidente.asistenciaSocial ?? null;
  return {
    ...incidente,
    eventoAsistenciaSocial: social,
    asistenciaSocial: social,
  };
}

export const incidentesService = {
  /**
   * Consulta el listado paginado y filtrado de incidentes para el tablero Kanban.
   */
  async listar(
    query: ListarIncidentesQuery = {},
    userId: string = DEFAULT_ENCARGADO_ID
  ): Promise<ResultadoListadoIncidentes> {
    // El API ahora autentica con Authorization Bearer (JWT): el identificador de usuario
    // se conserva por compatibilidad de firma y ya no se envía como cabecera x-user-id.
    void userId;
    const queryLimpio: ListarIncidentesQuery = {};

    if (query.page !== undefined) queryLimpio.page = query.page;
    if (query.limit !== undefined) queryLimpio.limit = query.limit;
    if (query.soloHoy !== undefined && query.soloHoy !== null) {
      queryLimpio.soloHoy = query.soloHoy;
    }

    const clavesTexto = [
      'vista',
      'estado',
      'prioridad',
      'tipoAfectacion',
      'busqueda',
      'cuadranteId',
      'fuenteOrigen',
      'fecha',
      'fechaDesde',
      'fechaHasta',
      'eventoAtpId',
      'ordenarPor',
      'orden',
    ] as const;

    for (const clave of clavesTexto) {
      const valor = query[clave];
      if (typeof valor === 'string') {
        const limpio = valor.trim();
        if (limpio !== '') {
          (queryLimpio as Record<string, unknown>)[clave] = limpio;
        }
      }
    }

    try {
      const { data, error, response } = await apiClient.GET('/api/incidentes', {
        params: {
          query: queryLimpio,
        },
      });

      if (response?.status === 400) {
        const detalleError = error as
          | { errors?: Array<{ mensaje?: string }>; message?: string }
          | undefined;
        const mensajeDetalle =
          detalleError?.errors?.[0]?.mensaje ||
          detalleError?.message ||
          'Parámetros de búsqueda inválidos al consultar incidentes.';
        return {
          exito: false,
          incidentes: [],
          codigoError: 400,
          mensaje: mensajeDetalle,
        };
      }

      if (response?.status === 403) {
        return {
          exito: false,
          incidentes: [],
          codigoError: 403,
          mensaje:
            query.vista === 'supervision'
              ? 'No posees permisos suficientes para consultar el listado comunal de incidentes.'
              : 'No cuentas con permisos suficientes para visualizar el listado de incidentes.',
        };
      }

      if (response?.status === 401) {
        return {
          exito: false,
          incidentes: [],
          codigoError: 401,
          mensaje: 'Sesión no válida o no autenticada.',
        };
      }

      if (error || !response?.ok) {
        const errorMensaje =
          typeof error === 'object' &&
          error !== null &&
          'message' in error &&
          typeof (error as { message?: unknown }).message === 'string'
            ? (error as { message: string }).message
            : 'No fue posible cargar el listado de incidentes.';
        return {
          exito: false,
          incidentes: [],
          codigoError: response?.status || 500,
          mensaje: errorMensaje,
        };
      }

      if (data?.data) {
        const metaRaw = (
          data as unknown as { meta?: PaginacionMetaH34Incidentes }
        ).meta;
        const paginacionEstandar = metaRaw
          ? {
            total: metaRaw.total,
            pagina: metaRaw.page,
            limite: metaRaw.limit,
            totalPaginas: metaRaw.totalPages,
            tieneSiguiente: metaRaw.hasNext,
            tieneAnterior: metaRaw.hasPrev,
          }
          : data.paginacion;

        const metaEstandar: PaginacionMetaH34Incidentes | undefined = metaRaw
          ? metaRaw
          : data.paginacion
            ? {
              total: data.paginacion.total,
              page: data.paginacion.pagina,
              limit: data.paginacion.limite,
              totalPages: data.paginacion.totalPaginas,
              hasNext: data.paginacion.tieneSiguiente,
              hasPrev: data.paginacion.tieneAnterior,
            }
            : undefined;

        return {
          exito: true,
          incidentes: data.data.map(normalizarSocialIncidente),
          paginacion: paginacionEstandar,
          meta: metaEstandar,
          mensaje: data.message || 'Listado obtenido exitosamente.',
        };
      }

      return {
        exito: false,
        incidentes: [],
        codigoError: 500,
        mensaje: 'Respuesta inesperada del servidor municipal.',
      };
    } catch {
      return {
        exito: false,
        incidentes: [],
        codigoError: 500,
        mensaje: 'Error de conexión con el servidor municipal.',
      };
    }
  },

  /**
   * Consulta el detalle completo de un incidente por su UUID.
   */
  async obtenerDetalle(
    id: string,
    userId: string = DEFAULT_ENCARGADO_ID
  ): Promise<ResultadoDetalleIncidente> {
    // El API ahora autentica con Authorization Bearer (JWT): el identificador de usuario
    // se conserva por compatibilidad de firma y ya no se envía como cabecera x-user-id.
    void userId;
    if (!id || !id.trim()) {
      return {
        exito: false,
        codigoError: 400,
        mensaje: 'Identificador de incidente no válido.',
      };
    }

    try {
      const { data, error, response } = await apiClient.GET('/api/incidentes/{id}', {
        params: {
          path: { id: id.trim() },
        },
      });

      if (response?.status === 403) {
        return {
          exito: false,
          codigoError: 403,
          mensaje: 'Acceso denegado al detalle del caso.',
        };
      }

      if (response?.status === 404) {
        return {
          exito: false,
          codigoError: 404,
          mensaje: 'El incidente solicitado no existe o fue dado de baja.',
        };
      }

      if (error || !response?.ok) {
        return {
          exito: false,
          codigoError: response?.status || 500,
          mensaje: 'Error al consultar el detalle del incidente.',
        };
      }

      if (data?.data) {
        return {
          exito: true,
          datos: normalizarSocialIncidente(data.data),
          mensaje: data.message || 'Detalle obtenido exitosamente.',
        };
      }

      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Respuesta inesperada del servidor.',
      };
    } catch {
      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Error de conexión al obtener el detalle del incidente.',
      };
    }
  },

  /**
   * Consulta los contadores y KPIs de incidentes del día (HU-18).
   * Endpoint optimizado en sgrai-api con agregación condicional SQL y horario chileno.
   */
  async obtenerKpis(
    query: ObtenerKpisQuery = {},
    userId: string = DEFAULT_ENCARGADO_ID
  ): Promise<ResultadoKpisIncidentes> {
    try {
      const queryParams: NonNullable<
        paths['/api/incidentes/kpis']['get']['parameters']['query']
      > = {};
      if (query.fecha && query.fecha.trim()) {
        queryParams.fecha = query.fecha.trim();
      }
      if (query.cuadranteId && query.cuadranteId.trim()) {
        queryParams.cuadranteId = query.cuadranteId.trim();
      }

      const { data, error, response } = await apiClient.GET('/api/incidentes/kpis', {
        params: {
          query: queryParams,
        },
      });

      if (response?.status === 403) {
        return {
          exito: false,
          codigoError: 403,
          mensaje: 'No posees permisos de Encargado para visualizar los KPIs de incidentes.',
        };
      }

      if (response?.status === 401) {
        return {
          exito: false,
          codigoError: 401,
          mensaje: 'Sesión no válida o no autenticada.',
        };
      }

      if (error || !response?.ok) {
        return {
          exito: false,
          codigoError: response?.status || 500,
          mensaje: 'No fue posible cargar los contadores de incidentes del día.',
        };
      }

      if (data?.data) {
        return {
          exito: true,
          datos: data.data,
          mensaje: data.message || 'Contadores obtenidos exitosamente.',
        };
      }

      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Respuesta inesperada del servidor municipal al obtener KPIs.',
      };
    } catch {
      return {
        exito: false,
        codigoError: 500,
        mensaje: 'Error de conexión con el servidor al consultar los KPIs.',
      };
    }
  },

  /**
   * HU-86 - Declara formalmente un incidente como RESUELTO.
   *
   * El backend valida que el incidente esté en EN_ATENCION y que todas las
   * misiones tácticas estén COMPLETADA o CANCELADA. Si existen misiones
   * abiertas, retorna 409 con el detalle de las mismas.
   */
  async resolverIncidente(
    id: string,
    userId: string = DEFAULT_ENCARGADO_ID,
    devolucionesRecursos?: Array<{
      asignacionTemporalId: string;
      cantidadNoUtilizada: number;
      observacion?: string | null;
    }>
  ): Promise<ResultadoResolucionIncidente> {
    // El API autentica con Authorization Bearer (JWT); se conserva userId por compatibilidad.
    void userId;

    if (!id || !id.trim()) {
      return {
        exito: false,
        codigoError: 400,
        mensaje: 'Identificador de incidente no válido.',
      };
    }

    try {
      const bodyPayload: Record<string, unknown> = { estado: 'RESUELTO' };
      if (devolucionesRecursos && devolucionesRecursos.length > 0) {
        bodyPayload.devolucionesRecursos = devolucionesRecursos;
      }

      const { data, error, response } = await apiClient.PATCH('/api/incidentes/{id}', {
        params: {
          path: { id: id.trim() },
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        body: bodyPayload as any,
      });

      const status = response?.status ?? 500;
      const errorData = (error || {}) as {
        message?: string;
        codigo?: string;
        details?: {
          misionesAbiertas?: MisionAbiertaResolucion[];
        };
      };

      if (status === 409) {
        const misionesAbiertas = (errorData.details?.misionesAbiertas ?? []).map(
          (mision) => ({
            ...mision,
            estado: String(mision.estado || '').toUpperCase(),
          })
        );

        return {
          exito: false,
          codigoError: 409,
          mensaje:
            errorData.message ||
            'No es posible declarar el incidente como Resuelto: existen misiones tácticas abiertas.',
          misionesAbiertas,
        };
      }

      if (status === 403) {
        return {
          exito: false,
          codigoError: 403,
          mensaje:
            errorData.message ||
            'No posees el permiso incidentes:kanban para resolver incidentes.',
        };
      }

      if (status === 401) {
        return {
          exito: false,
          codigoError: 401,
          mensaje: 'Sesión no válida o no autenticada.',
        };
      }

      if (status === 404) {
        return {
          exito: false,
          codigoError: 404,
          mensaje:
            errorData.message ||
            'El incidente solicitado no existe o fue dado de baja.',
        };
      }

      if (status === 400) {
        return {
          exito: false,
          codigoError: 400,
          mensaje:
            errorData.message ||
            'Datos inválidos para declarar el incidente como Resuelto.',
        };
      }

      if (error || !response?.ok) {
        return {
          exito: false,
          codigoError: status || 500,
          mensaje:
            errorData.message ||
            'No fue posible declarar el incidente como Resuelto.',
        };
      }

      if (data?.data) {
        return {
          exito: true,
          datos: data.data,
          mensaje:
            data.message || 'Incidente declarado Resuelto exitosamente.',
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
        mensaje: 'Error de conexión con el servidor al resolver el incidente.',
      };
    }
  },

  /**
   * Obtiene la lista de cuadrantes desde el catálogo municipal con fallback.
   */
  async obtenerCuadrantes(): Promise<CuadranteOpcion[]> {
    try {
      const { data, response } = await apiClient.GET('/api/catalogos');
      if (response?.ok && data?.data?.cuadrantes && Array.isArray(data.data.cuadrantes)) {
        return data.data.cuadrantes.map((d: { id: string; codigo: string; nombre: string }) => ({
          id: d.id,
          codigo: d.codigo,
          nombre: d.nombre,
        }));
      }
    } catch {
      // Ignorar error y usar fallback
    }
    return CUADRANTES_VALDIVIA_DEFAULT;
  },

  /**
   * Obtiene el catálogo de tipologías de afectación desde GET /api/incidentes/tipos.
   */
  async obtenerTiposAfectacion(): Promise<string[]> {
    try {
      const { data, response } = await apiClient.GET('/api/incidentes/tipos');
      if (response?.ok && data && 'data' in data && Array.isArray(data.data)) {
        return data.data
          .map((item) => (typeof item === 'string' ? item : item?.nombre))
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
      }
    } catch {
      // Fallback vacío si no responde el catálogo
    }
    return [];
  },

  /**
   * Deriva un incidente REPORTADO al cuadrante territorial correspondiente.
   */
  async derivarCuadrante(
    incidenteId: string,
    cuadranteId?: string
  ): Promise<{
    exito: boolean;
    mensaje: string;
    estado?: EstadoIncidente;
    cuadranteId?: string;
    cuadranteNombre?: string;
  }> {
    try {
      const baseUrl =
        typeof window !== 'undefined' && process.env.NODE_ENV !== 'test'
          ? ''
          : process.env.NEXT_PUBLIC_API_URL || '';
      const response = await fetch(
        `${baseUrl}/api/incidentes/${encodeURIComponent(incidenteId)}/derivar-cuadrante`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Auth-Client': 'web',
          },
          body: JSON.stringify(cuadranteId ? { cuadranteId } : {}),
        }
      );
      if (response.status === 401) {
        handleUnauthorizedSession();
      }
      const body = (await response.json().catch(() => null)) as {
        error?: string;
        message?: string;
        mensaje?: string;
        incidente?: {
          estado?: EstadoIncidente;
          cuadranteId?: string;
          cuadranteNombre?: string;
        };
        data?: {
          estado?: EstadoIncidente;
          cuadranteId?: string;
          cuadranteNombre?: string;
        };
      } | null;
      if (!response.ok) {
        return {
          exito: false,
          mensaje:
            body?.error ||
            body?.message ||
            body?.mensaje ||
            'No fue posible derivar el incidente al cuadrante territorial.',
        };
      }
      return {
        exito: true,
        mensaje:
          body?.mensaje ||
          body?.message ||
          'Incidente derivado a cuadrante exitosamente.',
        estado:
          body?.incidente?.estado ?? body?.data?.estado ?? 'DERIVADO_CUADRANTE',
        cuadranteId: body?.incidente?.cuadranteId ?? body?.data?.cuadranteId,
        cuadranteNombre:
          body?.incidente?.cuadranteNombre ?? body?.data?.cuadranteNombre,
      };
    } catch {
      return {
        exito: false,
        mensaje: 'Error de conexión al derivar el incidente al cuadrante.',
      };
    }
  },
};

// Aliases para compatibilidad directa
export const listarIncidentes = incidentesService.listar;
export const obtenerDetalleIncidente = incidentesService.obtenerDetalle;
export const obtenerKpisIncidentes = incidentesService.obtenerKpis;
export const resolverIncidente = incidentesService.resolverIncidente;
export const obtenerCuadrantes = incidentesService.obtenerCuadrantes;
export const obtenerTiposAfectacion = incidentesService.obtenerTiposAfectacion;
