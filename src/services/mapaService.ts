/**
 * Capa DAL (Data Access Layer) para el Mapa Interactivo del Encargado (H19).
 * Consume los endpoints de sgrai-api:
 * - GET /api/incidentes/mapa (soporta tanto GeoJSON FeatureCollection como formato unificado { data, meta } de HU-49)
 * - GET /api/recursos/terreno/mapa (GeoJSON FeatureCollection EPSG:4326)
 */

import apiClient from '@/lib/api/client';
import type {
  IncidenteMapaFeature,
  IncidenteMapaItemApi,
  IncidentesMapaQuery,
  RecursoTerrenoMapaFeature,
  RecursosTerrenoMapaQuery,
} from '@/types/mapa';

export interface ResultadoMapaFeatures<T> {
  exito: boolean;
  features: T[];
  total: number;
  mensaje: string;
  codigoError?: number;
  esNoAutorizado?: boolean;
  esForbidden?: boolean;
}

function normalizarIncidenteItemAFeature(item: IncidenteMapaItemApi): IncidenteMapaFeature {
  return {
    type: 'Feature',
    id: item.id,
    geometry: {
      type: 'Point',
      coordinates: [item.longitud, item.latitud],
    },
    properties: {
      id: item.id,
      folio: item.folio ?? null,
      codigo: item.codigo,
      tipoAfectacion: item.tipoAfectacion,
      prioridad: item.prioridad,
      estado: item.estado,
      direccionTexto: item.direccion,
      requiereAsistenciaSocial: Boolean(item.requiereAsistenciaSocial),
      delegacionId: item.delegacion?.id ?? null,
      delegacionNombre: item.delegacion?.nombre ?? null,
      misionActivaId: item.misionActiva?.id ?? null,
      creadoEn: item.creadoEn,
    },
  };
}

export const mapaService = {
  /**
   * Obtiene incidentes activos georreferenciados en formato GeoJSON FeatureCollection.
   * Requiere permiso RBAC 'incidentes:kanban'.
   */
  async obtenerIncidentesMapa(
    query: IncidentesMapaQuery = {},
    signal?: AbortSignal
  ): Promise<ResultadoMapaFeatures<IncidenteMapaFeature>> {
    try {
      const { data, error, response } = await apiClient.GET('/api/incidentes/mapa', {
        params: { query },
        signal,
      });

      if (response.status === 401) {
        return {
          exito: false,
          features: [],
          total: 0,
          codigoError: 401,
          esNoAutorizado: true,
          mensaje: 'Sesión no autenticada para consultar incidentes en mapa.',
        };
      }

      if (response.status === 403) {
        return {
          exito: false,
          features: [],
          total: 0,
          codigoError: 403,
          esForbidden: true,
          mensaje: 'No cuenta con el permiso incidentes:kanban para ver el mapa de incidentes.',
        };
      }

      if (error || !data) {
        return {
          exito: false,
          features: [],
          total: 0,
          codigoError: response.status,
          mensaje: 'No fue posible cargar los incidentes georreferenciados.',
        };
      }

      const raw = data as unknown as {
        type?: string;
        features?: IncidenteMapaFeature[];
        metadata?: { total?: number };
        data?: IncidenteMapaItemApi[];
        meta?: { total?: number };
      };

      if (Array.isArray(raw.features)) {
        const features = query.requiereAsistenciaSocial
          ? raw.features.filter((f) => f.properties?.requiereAsistenciaSocial)
          : raw.features;
        return {
          exito: true,
          features,
          total: raw.metadata?.total ?? features.length,
          mensaje: 'OK',
        };
      }

      if (Array.isArray(raw.data)) {
        const mapped = raw.data.map(normalizarIncidenteItemAFeature);
        const features = query.requiereAsistenciaSocial
          ? mapped.filter((f) => f.properties.requiereAsistenciaSocial)
          : mapped;
        return {
          exito: true,
          features,
          total: raw.meta?.total ?? features.length,
          mensaje: 'OK',
        };
      }

      return {
        exito: true,
        features: [],
        total: 0,
        mensaje: 'OK',
      };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          exito: false,
          features: [],
          total: 0,
          mensaje: 'Solicitud cancelada.',
        };
      }
      return {
        exito: false,
        features: [],
        total: 0,
        mensaje: 'Error de conexión al cargar incidentes del mapa.',
      };
    }
  },

  /**
   * Obtiene unidades en terreno (Patrullas, Cuadrillas y Asistentes Sociales)
   * desde personal.ultima_ubicacion + telemetría activa en Redis.
   * Requiere permiso RBAC 'incidentes:kanban'.
   */
  async obtenerRecursosTerrenoMapa(
    query: RecursosTerrenoMapaQuery = {},
    signal?: AbortSignal
  ): Promise<ResultadoMapaFeatures<RecursoTerrenoMapaFeature>> {
    try {
      const { data, error, response } = await apiClient.GET('/api/recursos/terreno/mapa', {
        params: { query },
        signal,
      });

      if (response.status === 401) {
        return {
          exito: false,
          features: [],
          total: 0,
          codigoError: 401,
          esNoAutorizado: true,
          mensaje: 'Sesión no autenticada para consultar unidades en terreno.',
        };
      }

      if (response.status === 403) {
        return {
          exito: false,
          features: [],
          total: 0,
          codigoError: 403,
          esForbidden: true,
          mensaje: 'No cuenta con el permiso incidentes:kanban para ver unidades en terreno.',
        };
      }

      if (error || !data) {
        return {
          exito: false,
          features: [],
          total: 0,
          codigoError: response.status,
          mensaje: 'No fue posible cargar las unidades en terreno.',
        };
      }

      return {
        exito: true,
        features: Array.isArray(data.features) ? data.features : [],
        total: data.metadata?.total ?? data.features?.length ?? 0,
        mensaje: 'OK',
      };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          exito: false,
          features: [],
          total: 0,
          mensaje: 'Solicitud cancelada.',
        };
      }
      return {
        exito: false,
        features: [],
        total: 0,
        mensaje: 'Error de conexión al cargar unidades en terreno.',
      };
    }
  },
};
