/**
 * Contratos de datos y tipos TypeScript para el módulo de Misiones Operativas
 * (Centro de Mando / Despacho, HU-17 y HU-34).
 * Conforme a docs/architecture/architecture.md y contratos OpenAPI de sgrai-api.
 */

import type { components, paths } from './api-generated';
import type { PaginationMeta } from './common';

type ListarMisiones200 =
  paths['/api/misiones']['get']['responses'][200]['content']['application/json'];
type MisionDetalle200 =
  paths['/api/misiones/{id}']['get']['responses'][200]['content']['application/json'];
type MisionDetalleDataOpenApi = MisionDetalle200['data'];
type ReporteTerrenoOpenApi = MisionDetalleDataOpenApi['reportesTerreno'][number];

export type AdjuntoEvidencia = ReporteTerrenoOpenApi['adjuntos'][number];
export type EvaluadorTerreno = ReporteTerrenoOpenApi['evaluador'];

export interface AdjuntoCreadoPayload extends AdjuntoEvidencia {
  incidenteId: string | null;
  reporteTerrenoId: string | null;
  misionId?: string | null;
}

export function esPayloadAdjuntoCreadoValido(
  payload: unknown
): payload is AdjuntoCreadoPayload {
  if (!payload || typeof payload !== 'object') return false;
  const p = payload as Record<string, unknown>;
  if (
    typeof p.id !== 'string' ||
    p.id.trim().length === 0 ||
    typeof p.nombreArchivo !== 'string' ||
    p.nombreArchivo.trim().length === 0 ||
    typeof p.url !== 'string' ||
    p.url.trim().length === 0 ||
    typeof p.tipoMime !== 'string' ||
    p.tipoMime.trim().length === 0 ||
    typeof p.tamanoBytes !== 'number' ||
    !Number.isFinite(p.tamanoBytes) ||
    p.tamanoBytes < 0 ||
    typeof p.creadoEn !== 'string' ||
    p.creadoEn.trim().length === 0
  ) {
    return false;
  }

  const url = p.url.trim();
  const esProtocoloSeguro =
    url.startsWith('/') || url.startsWith('http://') || url.startsWith('https://');
  if (!esProtocoloSeguro) {
    return false;
  }

  const esIdOpcionalValido = (v: unknown) =>
    v === undefined || v === null || (typeof v === 'string' && v.trim().length > 0);
  if (!esIdOpcionalValido(p.incidenteId) || !esIdOpcionalValido(p.reporteTerrenoId)) {
    return false;
  }

  return true;
}

export interface FamiliaAfectadaMisionDetalle {
  id?: string;
  referencia?: string;
  nucleoFamiliarTotal?: number;
  cantidadNinos?: number;
  cantidadAdultosMayores?: number;
  personasDiscapacitadas?: number;
  personasElectrodependientes?: number;
  mascotasAfectadas?: number;
  nivelCompromisoVivienda?: string;
  requiereAsistenciaSocial?: boolean;
}

export interface EvaluacionTerrenoMisionDetalle {
  familias?: FamiliaAfectadaMisionDetalle[];
  nucleoFamiliarTotal?: number;
  familiasAfectadas?: number;
  cantidadNinos?: number;
  cantidadAdultosMayores?: number;
  personasDiscapacitadas?: number;
  personasElectrodependientes?: number;
  mascotasAfectadas?: number;
  viviendasAfectadas?: number;
  nivelCompromisoVivienda?: 'SIN_DANO' | 'LEVE' | 'MODERADO' | 'GRAVE_INHABITABLE' | string;
  requiereEvacuacion?: boolean;
  requiereAsistenciaSocial?: boolean;
  requiereApoyoAdicional?: boolean;
  requiereCuadrillaAdicional?: boolean;
  detalleApoyoRequerido?: string | null;
  riesgosActivos?: {
    riesgoElectrico?: boolean;
    riesgoEstructural?: boolean;
    riesgoQuimicoSanitario?: boolean;
    aislamientoVial?: boolean;
  };
  detallesAdicionales?: string | null;
  accionesRealizadas?: string | null;
  danosEstimados?: string | null;
  puntajeTotal?: number;
  factoresGatillantes?: string[];
  [key: string]: unknown;
}

export type TipoReporteTerreno =
  | 'EVALUACION_PRIORIDAD'
  | 'VERIFICACION_CIERRE'
  | 'REPORTE_CUADRILLA'
  | string;

export type DictamenAtencionTerreno = 'REQUIERE_CUADRILLA' | 'NO_ABORDABLE';

export type EstadoTerrenoCierreCuadrilla =
  | 'CONTROLADO'
  | 'ESTABLE'
  | 'FINALIZADO'
  | 'REQUIERE_SEGUIMIENTO'
  | 'CRITICO'
  | 'INACCESIBLE'
  | string;

export interface MaterialConsumidoDetalle {
  recursoId: string;
  nombre?: string | null;
  cantidad: number;
  unidad?: string | null;
  observacion?: string | null;
}

export interface MisionEvaluacionesResumen {
  tipologiaEvaluada?: boolean;
  prioridadEvaluada?: boolean;
  verificacionCerrada?: boolean;
  reporteCuadrillaEnviado?: boolean;
  reporteCuadrillaEnviadoEn?: string | null;
  [key: string]: unknown;
}

export type ReporteTerrenoDetalle = Omit<
  ReporteTerrenoOpenApi,
  'detallesEvaluacion' | 'materialesConsumidos'
> & {
  personasAfectadasPrevias?: number | null;
  personasAfectadasModificadas?: boolean;
  detallesEvaluacion?: EvaluacionTerrenoMisionDetalle;
  resumenFaenas?: string | null;
  requiereCuadrillaAdicional?: boolean;
  detalleApoyoRequerido?: string | null;
  materialesConsumidos?: MaterialConsumidoDetalle[] | null;
};

export type MisionBitacoraHito = MisionDetalleDataOpenApi['bitacoraTiempos'][number] & {
  id?: string;
  codigoHito?: string;
  latitud?: number | null;
  longitud?: number | null;
  registradoPorId?: string | null;
  registradoPorNombre?: string | null;
  registradoPor?: {
    id: string;
    nombre: string;
    email?: string;
  } | null;
  metadatos?: Record<string, unknown> | null;
};

/**
 * Contratos de Línea de Tiempo de Hitos de Misión (HU-23) generados desde OpenAPI.
 * Se corrige la nulabilidad de `registradoPor` derivada de `allOf + nullable` en OpenAPI 3.0.
 */
export type RegistradoPorHito = components['schemas']['RegistradoPorHito'];
type MisionHitoTimelineItemOpenApi = components['schemas']['MisionHitoTimelineItem'];

export type MisionHitoTimelineItem = Omit<MisionHitoTimelineItemOpenApi, 'registradoPor'> & {
  registradoPor: RegistradoPorHito | null;
};

export type ListarHitosMisionResponse = Omit<
  components['schemas']['ListarHitosMisionResponse'],
  'data'
> & {
  data: MisionHitoTimelineItem[];
};

export interface CoordenadaHitoMapa {
  hitoId: string;
  misionId: string;
  etiqueta: string;
  descripcion?: string;
  fechaHoraChile?: string;
  latitud: number;
  longitud: number;
}

export interface MisionHitoRegistradoPayload {
  misionId: string;
  codigoMision?: string;
  hitoId?: string;
  hito: string;
  descripcion: string;
  latitud?: number | null;
  longitud?: number | null;
  registradoPor?: {
    id: string;
    nombre: string;
  } | null;
  registradoEn: string;
  nuevoEstadoMision?: string;
}

export interface MisionApoyoSolicitadoPayload {
  reporteId: string;
  misionId: string;
  misionCodigo?: string | null;
  incidenteId?: string | null;
  incidenteCodigo?: string | null;
  cuadrillaId?: string | null;
  cuadrillaNombre?: string | null;
  evaluadorId?: string | null;
  evaluadorNombre?: string | null;
  requiereApoyoAdicional: boolean;
  requiereCuadrillaAdicional?: boolean;
  detalleApoyoRequerido: string | null;
  prioridadAlerta?: 'ALTA' | 'CRITICA' | string;
  solicitadoEn: string;
}

export interface MisionActualizadaHitoPayload {
  id?: string;
  hitoId?: string;
  hito: string;
  descripcion: string;
  registradoPorId?: string | null;
  registradoPorNombre?: string | null;
  registradoPor?: {
    id: string;
    nombre: string;
  } | null;
  latitud?: number | null;
  longitud?: number | null;
  creadoEn?: string;
  registradoEn?: string;
}

export interface MisionActualizadaPayload {
  misionId: string;
  codigo?: string;
  estado: string;
  tipoMision?: TipoMision | string;
  incidenteId?: string | null;
  patrullaId?: string | null;
  cuadrillaId?: string | null;
  cuadrillaNombre?: string | null;
  fechaInicio?: string | null;
  hito?: MisionActualizadaHitoPayload | null;
  actualizadoEn?: string;
}

export type IncidenteMisionResumen = NonNullable<MisionDetalleDataOpenApi['incidente']> & {
  prioridadSugerida?: string | null;
  justificacionPrioridad?: string | null;
};

export type PrevencionMisionResumen = NonNullable<MisionDetalleDataOpenApi['prevencion']>;
export type EventoPrevencionMisionResumen = NonNullable<
  MisionDetalleDataOpenApi['eventoPrevencion']
>;
export type EventoAtpMisionResumen = NonNullable<MisionDetalleDataOpenApi['eventoAtp']>;
type CuadrillaMisionDetalleOpenApi = NonNullable<MisionDetalleDataOpenApi['cuadrilla']>;
export type RecursoAsignadoMision = CuadrillaMisionDetalleOpenApi['recursos'][number] & {
  esIndividual?: boolean;
  unidad?: string | null;
};
export type CuadrillaMisionDetalle = Omit<CuadrillaMisionDetalleOpenApi, 'recursos'> & {
  recursos: RecursoAsignadoMision[];
};
export type PatrullaMisionDetalle = Omit<
  NonNullable<MisionDetalleDataOpenApi['patrulla']>,
  'recursos'
> & {
  recursos?: RecursoAsignadoMision[];
};

export type MisionItem = Omit<
  ListarMisiones200['data'][number],
  'descripcion' | 'actualizadoEn'
> & {
  descripcion?: string | null;
  actualizadoEn?: string;
};

export type TipoMision = MisionItem['tipoMision'];
export type EstadoMision = MisionItem['estado'] | 'EN_PROCESO';
export type PrioridadMision = MisionItem['prioridad'];

export interface FiltrosMisiones {
  busqueda: string;
  estado: string; // 'TODOS' o EstadoMision
  tipoMision: string; // 'TODOS' o TipoMision
  prioridad: string; // '' o PrioridadMision
  cuadrante: string; // 'TODAS', 'Norte', 'Sur', 'Costa', 'Calle Calle' (nombre legible en UI)
  cuadranteId?: string; // UUID canónico de cuadrante (H51)
  /** Inicio inclusivo del rango de fechas (YYYY-MM-DD). Usa fecha_cierre en historial H24 y creado_en en listados activos. */
  fechaDesde?: string;
  /** Fin inclusivo del rango de fechas (YYYY-MM-DD). Usa fecha_cierre en historial H24 y creado_en en listados activos. */
  fechaHasta?: string;
  eventoAtpId?: string;
  ordenarPor?: 'creadoEn' | 'codigo' | 'prioridad' | 'fechaCierre';
  orden?: 'asc' | 'desc';
  page: number;
  limit: number;
}

export interface ListarMisionesResponse {
  data: MisionItem[];
  meta: PaginationMeta;
}

export type MisionDetalleCompleto = Omit<
  MisionDetalleDataOpenApi,
  'estado' | 'incidente' | 'bitacoraTiempos' | 'reportesTerreno' | 'cuadrilla' | 'patrulla' | 'evaluaciones'
> & {
  estado: EstadoMision;
  incidente: IncidenteMisionResumen | null;
  bitacoraTiempos: MisionBitacoraHito[];
  reportesTerreno: ReporteTerrenoDetalle[];
  cuadrilla: CuadrillaMisionDetalle | null;
  patrulla: PatrullaMisionDetalle | null;
  evaluaciones?: MisionEvaluacionesResumen | null;
};

export type MisionDetalleResponse = Omit<MisionDetalle200, 'data'> & {
  data: MisionDetalleCompleto;
};

export interface RecursoAdicionalDespachoDTO {
  recursoId: string;
  cantidad: number;
  asignacionTemporalId?: string | null;
}

/** DTO de entrada para despachar cuadrilla operativa a un incidente (HU-21 / HU-44) */
export interface DespacharCuadrillaDTO {
  tipoMision: 'ATENCION_CUADRILLA';
  incidenteId: string;
  cuadrillaId: string;
  titulo?: string;
  descripcion?: string;
  prioridad?: PrioridadMision;
  recursosAdicionales?: RecursoAdicionalDespachoDTO[];
}

/** Información de la patrulla verificadora liberada según regla ICS §3.2 (HU-21) */
export interface PatrullaLiberadaInfo {
  id: string;
  nombre: string;
  estado: string;
  misionPreviaId?: string;
}

/**
 * Contratos del endpoint unificado POST /api/misiones (HU-20 verificacion / HU-21 cuadrilla).
 * La API expone el cuerpo como `anyOf`, por lo que se parametrizan los tipos por esquema
 * concreto para mantener el tipado estricto en el cliente.
 */
export type CrearMisionVerificacionBody = components['schemas']['CrearMisionVerificacionInput'];
export type AsignarCuadrillaMisionBody = components['schemas']['AsignarCuadrillaMisionInput'];
export type CrearMisionRequestBody = CrearMisionVerificacionBody | AsignarCuadrillaMisionBody;
export type CrearMisionResponse201 =
  | components['schemas']['CrearMisionResponse']
  | components['schemas']['AsignarCuadrillaMisionResponse'];

export type DespacharPatrullaPayload = Omit<CrearMisionVerificacionBody, 'tipoMision'> & {
  tipoMision?: CrearMisionVerificacionBody['tipoMision'];
};
export type DespacharPatrullaResponseData = components['schemas']['CrearMisionResponse']['data'];
export type DespacharPatrullaResponse = components['schemas']['CrearMisionResponse'];
export type DespacharCuadrillaResponse = components['schemas']['AsignarCuadrillaMisionResponse'];
export type DespacharCuadrillaResponseData =
  components['schemas']['AsignarCuadrillaMisionResponse']['data'];

export interface ResultadoDespacharPatrulla {
  exito: boolean;
  data?: DespacharPatrullaResponseData;
  mensaje: string;
  codigoError?: number;
  esConflicto?: boolean;
  esForbidden?: boolean;
}
