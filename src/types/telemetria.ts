/**
 * Contratos tipados para telemetría GPS en tiempo real (HU-70).
 * Alineados 1:1 con sgrai-api OpenAPI 0.13.0 (GET /api/geolocalizacion/posiciones
 * y eventos Socket.io en sala 'mapa').
 */

export type TipoUnidadTelemetria = 'PATRULLA' | 'CUADRILLA';

export interface PosicionUnidadActivaDTO {
  unidadId: string;
  tipoUnidad: TipoUnidadTelemetria;
  lat: number;
  lng: number;
  /** ISO 8601 de captura GPS en terreno */
  timestamp: string;
  /** Grados 0-360 (0° = Norte) para rotar el indicador */
  rumbo?: number | null;
  /** Radio de exactitud en metros (GeolocationCoordinates.accuracy) */
  precision?: number | null;
  /** Velocidad en m/s */
  velocidad?: number | null;
  /** ISO 8601 de persistencia en servidor (referencia TTL Redis 300 s) */
  recibidoEn: string;
}

export interface TelemetriaInactivaDTO {
  unidadId: string;
  tipoUnidad: TipoUnidadTelemetria;
  /** Motivo de detención: ej. UNIDAD_DISPONIBLE, MISION_FINALIZADA, MISION_RECHAZADA, MISION_NO_EN_CURSO */
  motivo: string;
  /** ISO 8601 de detención */
  detenidoEn: string;
}

export interface ObtenerPosicionesActivasQuery {
  tipoUnidad?: TipoUnidadTelemetria;
  unidadId?: string;
}

export interface ObtenerPosicionesActivasResponse {
  message: string;
  data: PosicionUnidadActivaDTO[];
}

export interface JoinMapaAck {
  ok: boolean;
  error?: string;
}

export type FiltroTipoUnidadMapa = 'TODAS' | TipoUnidadTelemetria;

export type EstadoConexionTelemetria =
  | 'conectando'
  | 'en_vivo'
  | 'reconectando'
  | 'sin_permiso'
  | 'error';

export interface UnidadTelemetriaEnriquecida extends PosicionUnidadActivaDTO {
  /** Clave única compuesta `${tipoUnidad}:${unidadId}` */
  clave: string;
  /** Nombre legible resuelto contra catálogos cargados o fallback */
  nombreUnidad: string;
  /** Código institucional (ej. PAT-01) si está disponible */
  codigoUnidad?: string | null;
  /** Delegación territorial asociada si está disponible */
  delegacionNombre?: string | null;
  /** Código de misión activa si está disponible */
  misionCodigo?: string | null;
  /** Estado operativo de la unidad si está disponible */
  estadoOperativo?: string | null;
}

/** TTL canónico sincronizado con Redis en sgrai-api (300 segundos / 5 minutos). */
export const TELEMETRIA_TTL_MS = 300_000;

export function construirClaveUnidadTelemetria(
  tipoUnidad: TipoUnidadTelemetria,
  unidadId: string
): string {
  return `${tipoUnidad}:${unidadId}`;
}

