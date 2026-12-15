/**
 * Contratos tipados para telemetría GPS en tiempo real (HU-70).
 * Los contratos REST se derivan directamente del spec OpenAPI 0.13.0 generado
 * en src/types/api-generated.d.ts (sin duplicar definiciones a mano).
 */

import type { paths } from '@/types/api-generated';

type PosicionesGetOp = paths['/api/geolocalizacion/posiciones']['get'];

export type ObtenerPosicionesActivasQuery = NonNullable<
  PosicionesGetOp['parameters']['query']
>;

export type ObtenerPosicionesActivasResponse =
  PosicionesGetOp['responses'][200]['content']['application/json'];

export type PosicionUnidadActivaDTO =
  ObtenerPosicionesActivasResponse['data'][number];

export type TipoUnidadTelemetria = PosicionUnidadActivaDTO['tipoUnidad'];

export interface TelemetriaInactivaDTO {
  unidadId: string;
  tipoUnidad: TipoUnidadTelemetria;
  /** Motivo de detención: ej. UNIDAD_DISPONIBLE, MISION_FINALIZADA, MISION_RECHAZADA, MISION_NO_EN_CURSO */
  motivo: string;
  /** ISO 8601 de detención */
  detenidoEn: string;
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
  /** Tipo de misión activa si está disponible */
  misionTipo?: string | null;
  /** Estado de misión activa si está disponible */
  misionEstado?: string | null;
  /** Estado operativo de la unidad si está disponible */
  estadoOperativo?: string | null;
  /** true si proviene de señal GPS en vivo (Redis); false si es última posición persistida en BD */
  senalActiva?: boolean;
}

/** TTL canónico sincronizado con Redis en sgrai-api (300 segundos / 5 minutos). */
export const TELEMETRIA_TTL_MS = 300_000;

export function construirClaveUnidadTelemetria(
  tipoUnidad: TipoUnidadTelemetria,
  unidadId: string
): string {
  return `${tipoUnidad}:${unidadId}`;
}
