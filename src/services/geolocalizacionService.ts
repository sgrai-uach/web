/**
 * Capa DAL (Data Access Layer) para telemetría GPS de unidades en terreno (HU-70).
 * Consume GET /api/geolocalizacion/posiciones en sgrai-api (OpenAPI 0.13.0)
 * para hidratación inicial desde Redis sin bloquear el mapa ante errores 401/403.
 */

import { getAuthCookie } from '@/lib/utils/cookieUtils';
import { sanitizarMensajeServidor } from '@/lib/utils/errorUtils';
import type {
  ObtenerPosicionesActivasQuery,
  PosicionUnidadActivaDTO,
} from '@/types/telemetria';

export interface ResultadoPosicionesActivas {
  exito: boolean;
  data: PosicionUnidadActivaDTO[];
  mensaje: string;
  codigoError?: number;
  esNoAutorizado?: boolean;
  esForbidden?: boolean;
  esBadRequest?: boolean;
  cancelado?: boolean;
}

export function esPosicionUnidadValida(item: unknown): item is PosicionUnidadActivaDTO {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  const tipoValido =
    candidate.tipoUnidad === 'PATRULLA' || candidate.tipoUnidad === 'CUADRILLA';
  const latValida =
    typeof candidate.lat === 'number' &&
    Number.isFinite(candidate.lat) &&
    candidate.lat >= -90 &&
    candidate.lat <= 90;
  const lngValida =
    typeof candidate.lng === 'number' &&
    Number.isFinite(candidate.lng) &&
    candidate.lng >= -180 &&
    candidate.lng <= 180;
  const timestampValido =
    typeof candidate.timestamp === 'string' &&
    candidate.timestamp.trim().length > 0 &&
    !Number.isNaN(Date.parse(candidate.timestamp));
  const recibidoEnValido =
    typeof candidate.recibidoEn === 'string' &&
    candidate.recibidoEn.trim().length > 0 &&
    !Number.isNaN(Date.parse(candidate.recibidoEn));

  return (
    typeof candidate.unidadId === 'string' &&
    candidate.unidadId.trim().length > 0 &&
    tipoValido &&
    latValida &&
    lngValida &&
    timestampValido &&
    recibidoEnValido
  );
}

export const geolocalizacionService = {
  /**
   * Obtiene las posiciones GPS activas almacenadas en Redis (TTL 300 s).
   * Requiere Authorization: Bearer <token> y permiso RBAC 'misiones:leer' o rol 'ADMIN'.
   * Maneja 401 y 403 de forma no bloqueante sin redirigir ni interrumpir el mapa.
   */
  async obtenerPosicionesActivas(
    query: ObtenerPosicionesActivasQuery = {},
    signal?: AbortSignal
  ): Promise<ResultadoPosicionesActivas> {
    const searchParams = new URLSearchParams();
    if (query.tipoUnidad) {
      searchParams.set('tipoUnidad', query.tipoUnidad);
    }
    if (query.unidadId?.trim()) {
      searchParams.set('unidadId', query.unidadId.trim());
    }

    const queryString = searchParams.toString();
    const url = queryString
      ? `/api/geolocalizacion/posiciones?${queryString}`
      : '/api/geolocalizacion/posiciones';

    try {
      const token = typeof window !== 'undefined' ? getAuthCookie() : null;
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Auth-Client': 'web',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(url, {
        method: 'GET',
        headers,
        credentials: 'include',
        signal,
      });

      if (res.status === 401) {
        let mensaje = 'Sesión sin token JWT válido para consultar telemetría en tiempo real.';
        try {
          const json = await res.json();
          if (typeof json?.message === 'string' && json.message.trim()) {
            mensaje = sanitizarMensajeServidor(json.message);
          }
        } catch {
          // ignore
        }
        return {
          exito: false,
          data: [],
          codigoError: 401,
          esNoAutorizado: true,
          mensaje,
        };
      }

      if (res.status === 403) {
        let mensaje =
          'No cuenta con el permiso requerido (misiones:leer) para consultar telemetría GPS.';
        try {
          const json = await res.json();
          if (typeof json?.message === 'string' && json.message.trim()) {
            mensaje = sanitizarMensajeServidor(json.message);
          }
        } catch {
          // ignore
        }
        return {
          exito: false,
          data: [],
          codigoError: 403,
          esForbidden: true,
          mensaje,
        };
      }

      if (res.status === 400) {
        let mensaje = 'Parámetros de consulta de telemetría GPS inválidos.';
        try {
          const json = await res.json();
          if (typeof json?.message === 'string' && json.message.trim()) {
            mensaje = sanitizarMensajeServidor(json.message);
          }
        } catch {
          // ignore
        }
        return {
          exito: false,
          data: [],
          codigoError: 400,
          esBadRequest: true,
          mensaje,
        };
      }

      if (!res.ok) {
        let mensaje = `Error HTTP ${res.status} al consultar posiciones GPS activas.`;
        try {
          const json = await res.json();
          if (typeof json?.message === 'string' && json.message.trim()) {
            mensaje = sanitizarMensajeServidor(json.message);
          }
        } catch {
          // ignore
        }
        return {
          exito: false,
          data: [],
          codigoError: res.status,
          mensaje,
        };
      }

      const json = await res.json();
      const rawData = Array.isArray(json?.data) ? json.data : [];
      const posicionesValidas = rawData.filter(esPosicionUnidadValida);

      return {
        exito: true,
        data: posicionesValidas,
        mensaje:
          typeof json?.message === 'string' && json.message.trim()
            ? json.message
            : 'Posiciones activas obtenidas exitosamente.',
      };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return {
          exito: false,
          data: [],
          cancelado: true,
          mensaje: 'Consulta de telemetría cancelada.',
        };
      }

      return {
        exito: false,
        data: [],
        codigoError: 500,
        mensaje: 'No fue posible conectar con el servicio de telemetría GPS.',
      };
    }
  },
};

export const obtenerPosicionesActivas = geolocalizacionService.obtenerPosicionesActivas;

