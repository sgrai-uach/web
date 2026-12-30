/**
 * Capa DAL (Data Access Layer) para la Vista Cartográfica Integral de Solo Lectura (HU-49).
 * Consume los 5 endpoints de capas geoespaciales de `sgrai-api` (OpenAPI 0.14.0)
 * mediante `openapi-fetch` (`apiClient`), garantizando tipado estricto de contrato.
 */

import apiClient from '@/lib/api/client';
import { esPosicionUnidadValida } from '@/services/geolocalizacionService';
import { sanitizarMensajeServidor, toUserFriendlyErrorMessage } from '@/lib/utils/errorUtils';
import type {
  ObtenerPosicionesActivasQuery,
  PosicionUnidadActivaDTO,
} from '@/types/telemetria';
import type {
  CuadranteLimiteItem,
  IncidenteMapaItem,
  ListarIncidentesMapaQuery,
  ListarLimitesCuadrantesQuery,
  ListarPuntosCriticosMapaQuery,
  ListarRecursosMapaQuery,
  MapaCapaMeta,
  PuntoCriticoMapaItem,
  RecursoMapaItem,
} from '@/types/mapaIntegral';

export interface ResultadoCapaMapa<T> {
  exito: boolean;
  data: T[];
  meta?: MapaCapaMeta;
  mensaje: string;
  codigoError?: number;
  esNoAutorizado?: boolean;
  esForbidden?: boolean;
  esBadRequest?: boolean;
  cancelado?: boolean;
}

interface RespuestaCapaShape<T> {
  message?: string;
  data?: T[];
  meta?: MapaCapaMeta;
}

function limpiarQueryMapa<T extends Record<string, unknown>>(query: T): Partial<T> {
  const resultado: Partial<T> = {};
  for (const [clave, valor] of Object.entries(query)) {
    if (valor === undefined || valor === null) continue;
    if (typeof valor === 'string') {
      const limpio = valor.trim();
      if (limpio !== '') {
        (resultado as Record<string, unknown>)[clave] = limpio;
      }
      continue;
    }
    (resultado as Record<string, unknown>)[clave] = valor;
  }
  return resultado;
}

interface RespuestaCapaGeoJson {
  type: 'FeatureCollection';
  features: unknown[];
  metadata?: {
    total?: number;
    srid?: number;
  };
}

type RespuestaDataCapaMapa<T> = RespuestaCapaShape<T> | RespuestaCapaGeoJson;

function esRespuestaCapaEstandar<T>(data: RespuestaDataCapaMapa<T>): data is RespuestaCapaShape<T> {
  return typeof data === 'object' && data !== null && 'data' in data;
}

function esCoordenadaValida(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90 &&
    typeof lng === 'number' &&
    Number.isFinite(lng) &&
    lng >= -180 &&
    lng <= 180
  );
}

function extraerMensajeError(error: unknown, fallback: string): string {
  if (error && typeof error === 'object') {
    const obj = error as { message?: unknown; error?: unknown };
    if (typeof obj.message === 'string' && obj.message.trim()) {
      return sanitizarMensajeServidor(obj.message.trim());
    }
    if (typeof obj.error === 'string' && obj.error.trim()) {
      return sanitizarMensajeServidor(obj.error.trim());
    }
  }
  return fallback;
}

async function ejecutarConsultaCapaMapa<T>(
  ejecutor: () => Promise<{
    data?: RespuestaDataCapaMapa<T>;
    error?: unknown;
    response?: Response;
  }>,
  options: {
    mensajeDefectoExito: string;
    mensajeDefectoError: string;
    filtrarItem?: (item: T) => boolean;
  }
): Promise<ResultadoCapaMapa<T>> {
  try {
    const { data, error, response } = await ejecutor();
    const statusCode = response?.status ?? (data ? 200 : 500);

    if (response?.ok && data) {
      if (!esRespuestaCapaEstandar(data)) {
        return {
          exito: false,
          data: [],
          codigoError: statusCode,
          mensaje: options.mensajeDefectoError,
        };
      }

      const lista = Array.isArray(data.data) ? data.data : [];
      const filtrados = options.filtrarItem ? lista.filter(options.filtrarItem) : lista;
      return {
        exito: true,
        data: filtrados,
        meta: data.meta,
        mensaje:
          typeof data.message === 'string' && data.message.trim()
            ? data.message
            : options.mensajeDefectoExito,
      };
    }

    if (statusCode === 401) {
      return {
        exito: false,
        data: [],
        codigoError: 401,
        esNoAutorizado: true,
        mensaje: extraerMensajeError(
          error,
          'Su sesión ha expirado o no está autenticado para consultar el mapa.'
        ),
      };
    }

    if (statusCode === 403) {
      return {
        exito: false,
        data: [],
        codigoError: 403,
        esForbidden: true,
        mensaje: extraerMensajeError(
          error,
          'Acceso denegado. Se requiere el permiso geolocalizacion:mapa:leer.'
        ),
      };
    }

    if (statusCode === 400) {
      return {
        exito: false,
        data: [],
        codigoError: 400,
        esBadRequest: true,
        mensaje: extraerMensajeError(error, 'Parámetros de consulta cartográfica inválidos.'),
      };
    }

    return {
      exito: false,
      data: [],
      codigoError: statusCode,
      mensaje: extraerMensajeError(error, options.mensajeDefectoError),
    };
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        exito: false,
        data: [],
        cancelado: true,
        mensaje: 'Consulta cartográfica cancelada.',
      };
    }

    return {
      exito: false,
      data: [],
      codigoError: 500,
      mensaje: toUserFriendlyErrorMessage(err) || options.mensajeDefectoError,
    };
  }
}

export const mapaIntegralService = {
  /**
   * Capa 1: Incidentes activos georreferenciados sin PII del informante.
   */
  async listarIncidentesMapa(
    query: ListarIncidentesMapaQuery = {},
    signal?: AbortSignal
  ): Promise<ResultadoCapaMapa<IncidenteMapaItem>> {
    const queryLimpio = limpiarQueryMapa(query);
    return ejecutarConsultaCapaMapa<IncidenteMapaItem>(
      () =>
        apiClient.GET('/api/incidentes/mapa', {
          params: { query: queryLimpio },
          signal,
        }),
      {
        mensajeDefectoExito: 'Capa de incidentes activos obtenida exitosamente.',
        mensajeDefectoError: 'No fue posible cargar la capa de incidentes activos.',
        filtrarItem: (item) => esCoordenadaValida(item.latitud, item.longitud),
      }
    );
  },

  /**
   * Capa 2: Puntos críticos comunales activos con prioridad y conteo preventivo.
   */
  async listarPuntosCriticosMapa(
    query: ListarPuntosCriticosMapaQuery = {},
    signal?: AbortSignal
  ): Promise<ResultadoCapaMapa<PuntoCriticoMapaItem>> {
    const queryLimpio = limpiarQueryMapa(query);
    return ejecutarConsultaCapaMapa<PuntoCriticoMapaItem>(
      () =>
        apiClient.GET('/api/puntos-criticos/mapa', {
          params: { query: queryLimpio },
          signal,
        }),
      {
        mensajeDefectoExito: 'Capa de puntos críticos activos obtenida exitosamente.',
        mensajeDefectoError: 'No fue posible cargar la capa de puntos críticos.',
        filtrarItem: (item) => esCoordenadaValida(item.latitud, item.longitud),
      }
    );
  },

  /**
   * Capa 3: Recursos logísticos individuales disponibles/operativos en base.
   */
  async listarRecursosMapa(
    query: ListarRecursosMapaQuery = {},
    signal?: AbortSignal
  ): Promise<ResultadoCapaMapa<RecursoMapaItem>> {
    const queryLimpio = limpiarQueryMapa(query);
    return ejecutarConsultaCapaMapa<RecursoMapaItem>(
      () =>
        apiClient.GET('/api/recursos/mapa', {
          params: { query: queryLimpio },
          signal,
        }),
      {
        mensajeDefectoExito: 'Capa de recursos individuales obtenida exitosamente.',
        mensajeDefectoError: 'No fue posible cargar la capa de recursos disponibles.',
        filtrarItem: (item) => esCoordenadaValida(item.latitud, item.longitud),
      }
    );
  },

  /**
   * Capa 4: Despliegue de patrullas y cuadrillas en terreno con señal en vivo
   * (`senalActiva: true`) o última posición persistida (`senalActiva: false`).
   */
  async listarUnidadesEnTerrenoMapa(
    query: Omit<ObtenerPosicionesActivasQuery, 'incluirUltimaPersistida'> = {},
    signal?: AbortSignal
  ): Promise<ResultadoCapaMapa<PosicionUnidadActivaDTO>> {
    const queryLimpio = limpiarQueryMapa({
      ...query,
      incluirUltimaPersistida: true,
    });
    return ejecutarConsultaCapaMapa<PosicionUnidadActivaDTO>(
      () =>
        apiClient.GET('/api/geolocalizacion/posiciones', {
          params: {
            query: queryLimpio,
          },
          signal,
        }),
      {
        mensajeDefectoExito: 'Despliegue de unidades en terreno obtenido exitosamente.',
        mensajeDefectoError: 'No fue posible cargar las unidades en terreno.',
        filtrarItem: (item) => esPosicionUnidadValida(item),
      }
    );
  },

  /**
   * Capa 5: Límites geográficos GeoJSON de los Cuadrantes.
   * Preserva elementos con `geometry: null` para manejo seguro en la UI.
   */
  async listarLimitesCuadrantes(
    query: ListarLimitesCuadrantesQuery = {},
    signal?: AbortSignal
  ): Promise<ResultadoCapaMapa<CuadranteLimiteItem>> {
    const queryLimpio = limpiarQueryMapa({
      incluirConteoIncidentes: 'true' as const,
      ...query,
    });
    return ejecutarConsultaCapaMapa<CuadranteLimiteItem>(
      () =>
        apiClient.GET('/api/cuadrantes/limites', {
          params: { query: queryLimpio },
          signal,
        }),
      {
        mensajeDefectoExito: 'Límites de cuadrantes municipales obtenidos exitosamente.',
        mensajeDefectoError: 'No fue posible cargar los límites de cuadrantes.',
      }
    );
  },
};

