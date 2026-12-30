'use client';

import { useEffect, useState, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket, type SalaSuscripcionConfig } from '@/lib/socket/roomManager';
import { esPayloadTrazabilidadValido } from '@/lib/socket/trazabilidadConfig';
import { setTrazabilidadEstado } from '@/lib/socket/trazabilidadStore';
import {
  actualizarEstadoMisionTiempoReal,
  registrarHitoMisionTiempoReal,
} from '@/lib/socket/misionesStore';
import {
  normalizarPayloadHitoMision,
  normalizarPayloadMisionActualizada,
  obtenerConfigHito,
} from '@/lib/utils/misionHitos';
import type {
  EstadoIncidente,
  PrioridadIncidente,
  ReporteEvaluacionTerreno,
} from '@/services/incidentesService';
import type {
  DictamenAtencionTerreno,
  MisionActualizadaPayload as MisionActualizadaStorePayload,
  MisionApoyoSolicitadoPayload,
  MisionHitoRegistradoPayload,
} from '@/types/misiones';
export type { MisionApoyoSolicitadoPayload } from '@/types/misiones';
import {
  esJustificacionSinCambios,
  esReporteCierreCuadrilla,
  esReporteVerificacionCierre,
  esSolicitudApoyoCuadrilla,
  formatearDictamenTerreno,
  formatearEstado,
  formatearEstadoTerreno,
  formatearPrioridad,
  fueTipologiaModificada,
  normalizarMaterialesConsumidos,
} from '@/lib/utils/estadoUtils';
import type { EstadoRecurso } from '@/types/recurso';

export interface IncidenteCreadoPayload {
  evento: 'incidente:creado';
  datos: {
    id: string;
    codigo: string;
    tipoAfectacion: string;
    direccion: string;
    latitud: number;
    longitud: number;
    estado: 'REPORTADO';
    prioridad: PrioridadIncidente;
    creadoEn: string;
  };
  emitidoEn: string;
}

import type { ResumenAsistenciaSocialIncidente } from '@/types/asistenciaSocial';

export interface IncidenteActualizadoPayload {
  evento: 'incidente:actualizado';
  /** Indica que el payload fue sintetizado desde mision:actualizada para sincronizar el tablero sin emitir toast duplicado */
  esSintetico?: boolean;
  datos: {
    id: string;
    codigo: string;
    nuevoEstado: EstadoIncidente;
    prioridad?: PrioridadIncidente;
    prioridadSugerida?: PrioridadIncidente | null;
    justificacionPrioridad?: string | null;
    requiereAsistenciaSocial?: boolean;
    eventoAsistenciaSocial?: ResumenAsistenciaSocialIncidente | null;
    verificado?: boolean;
    cuadrillaAceptada?: boolean;
    tieneMisionEnCurso?: boolean;
    faenasCuadrillaCompletadas?: boolean;
    apoyoSolicitado?: boolean;
    requiereCuadrillaAdicional?: boolean;
    detalleApoyoRequerido?: string | null;
    dictamen?: DictamenAtencionTerreno | null;
    motivoNoAbordable?: string | null;
    fechaCierre?: string | null;
    tipoIncidenteId?: string;
    tipoAnterior?: string;
    tipoAfectacion?: string;
    justificacion?: string;
    reporteTerreno?: ReporteEvaluacionTerreno | null;
    actualizadoEn: string;
  };
  emitidoEn: string;
}

export interface MisionRechazadaPayload {
  misionId: string;
  codigo: string;
  tipoMision: string;
  motivo: string;
  justificacionRechazo?: string;
  cuadrillaId?: string | null;
  cuadrillaNombre?: string | null;
  patrullaId?: string | null;
  patrullaNombre?: string | null;
  incidenteId?: string | null;
  incidenteCodigo?: string | null;
  incidenteEstado?: EstadoIncidente | string | null;
  rechazadoPorId?: string | null;
  rechazadoEn?: string;
}

export interface CuadrillaActualizadaPayload {
  id: string;
  nombre?: string;
  estado: string;
  cuadranteId?: string | null;
}

export interface MisionHitoSocketPayload {
  id?: string;
  hitoId?: string;
  hito: string;
  descripcion?: string;
  registradoPorId?: string | null;
  creadoEn?: string;
  registradoEn?: string;
}

export interface MisionActualizadaPayload {
  id?: string;
  misionId: string;
  codigo?: string;
  tipoMision?: string;
  estado: string;
  prioridad?: PrioridadIncidente | string;
  fechaInicio?: string | null;
  fechaCierre?: string | null;
  hito?: MisionHitoSocketPayload | string | null;
  incidenteId?: string | null;
  incidenteCodigo?: string | null;
  cuadrillaId?: string | null;
  cuadrillaNombre?: string | null;
  patrullaId?: string | null;
  patrullaNombre?: string | null;
  reporteTerreno?: ReporteEvaluacionTerreno | null;
  actualizadoEn?: string;
}

export interface RecursoActualizadoPayload {
  id: string;
  nombre?: string;
  estado: EstadoRecurso | string;
  cantidadInventario?: number;
  cantidadEnUso?: number;
  cantidadDisponible?: number;
  cantidadMinima?: number;
  esIndividual?: boolean;
  cuadranteId?: string | null;
}
export interface NotificacionTrazabilidadPayload {
  notificacionId: string;
  misionId: string;
  incidenteId?: string | null;
  patrullaId?: string | null;
  cuadrillaId?: string | null;
  tipoUnidad?: 'PATRULLA' | 'CUADRILLA';
  estado: 'PENDIENTE_ENVIO' | 'ENVIADA' | 'RECIBIDA' | 'LEIDA';
  intentosEnvio?: number;
  creadaAt?: string;
  enviadaAt?: string | null;
  recibidaAt?: string | null;
  leidaAt?: string | null;
  actualizadoEn?: string;
}

export interface AsistenciaSocialSocketPayload {
  id: string;
  codigo?: string;
  incidenteId?: string | null;
  asistenteSocialId?: string | null;
  asistenteSocialNombre?: string | null;
  estado: string;
  requiereFibe?: boolean;
  creadoEn?: string;
  actualizadoEn?: string;
  evento?: Record<string, unknown>;
}

export interface UseEncargadoKanbanSocketOptions {
  onIncidenteCreado?: (payload: IncidenteCreadoPayload) => void;
  onIncidenteActualizado?: (payload: IncidenteActualizadoPayload) => void;
  onMisionRechazada?: (payload: MisionRechazadaPayload) => void;
  onMisionActualizada?: (payload: MisionActualizadaPayload) => void;
  onCuadrillaActualizada?: (payload: CuadrillaActualizadaPayload) => void;
  onRecursoActualizado?: (payload: RecursoActualizadoPayload) => void;
  onNotificacionTrazabilidadActualizada?: (payload: NotificacionTrazabilidadPayload) => void;
  onMisionHitoRegistrado?: (payload: MisionHitoRegistradoPayload) => void;
  onMisionApoyoSolicitado?: (payload: MisionApoyoSolicitadoPayload) => void;
  onAsistenciaSocialCreada?: (payload: AsistenciaSocialSocketPayload) => void;
  onAsistenciaSocialActualizada?: (payload: AsistenciaSocialSocketPayload) => void;
  onEventoAtpVinculado?: (payload: unknown) => void;
  onSolicitudApoyoCreada?: (payload: unknown) => void;
  onSolicitudApoyoActualizada?: (payload: unknown) => void;
  esRestringidoACuadrante?: boolean;
  cuadranteRestringidoId?: string | null;
  puedeGestionarSolicitudesApoyo?: boolean;
  enabled?: boolean;
}

/**
 * Hook para la conexión en tiempo real del Encargado de Centro de Mando.
 * Se une a salas globales (para roles globales) o únicamente a `cuadrante:<id>` (para roles por cuadrante),
 * y opcionalmente a `solicitudes_apoyo:bandeja` cuando el actor gestiona solicitudes de apoyo.
 */
export function useEncargadoKanbanSocket({
  onIncidenteCreado,
  onIncidenteActualizado,
  onMisionRechazada,
  onMisionActualizada,
  onCuadrillaActualizada,
  onRecursoActualizado,
  onNotificacionTrazabilidadActualizada,
  onMisionHitoRegistrado,
  onMisionApoyoSolicitado,
  onAsistenciaSocialCreada,
  onAsistenciaSocialActualizada,
  onEventoAtpVinculado,
  onSolicitudApoyoCreada,
  onSolicitudApoyoActualizada,
  esRestringidoACuadrante = false,
  cuadranteRestringidoId = null,
  puedeGestionarSolicitudesApoyo = false,
  enabled = true,
}: UseEncargadoKanbanSocketOptions = {}) {
  const [conectado, setConectado] = useState(false);
  const [ultimoEvento, setUltimoEvento] = useState<string | null>(null);

  const creadoRef = useRef(onIncidenteCreado);
  const actualizadoRef = useRef(onIncidenteActualizado);
  const rechazadaRef = useRef(onMisionRechazada);
  const misionActualizadaRef = useRef(onMisionActualizada);
  const cuadrillaActualizadaRef = useRef(onCuadrillaActualizada);
  const recursoActualizadoRef = useRef(onRecursoActualizado);
  const trazabilidadRef = useRef(onNotificacionTrazabilidadActualizada);
  const asistenciaSocialCreadaRef = useRef(onAsistenciaSocialCreada);
  const asistenciaSocialActualizadaRef = useRef(onAsistenciaSocialActualizada);
  const eventoAtpRef = useRef(onEventoAtpVinculado);
  const eventosProcesadosRef = useRef<Map<string, number>>(new Map());
  const misionHitoRef = useRef(onMisionHitoRegistrado);
  const misionApoyoSolicitadoRef = useRef(onMisionApoyoSolicitado);

  useEffect(() => {
    creadoRef.current = onIncidenteCreado;
  }, [onIncidenteCreado]);

  useEffect(() => {
    actualizadoRef.current = onIncidenteActualizado;
  }, [onIncidenteActualizado]);

  useEffect(() => {
    rechazadaRef.current = onMisionRechazada;
  }, [onMisionRechazada]);

  useEffect(() => {
    misionActualizadaRef.current = onMisionActualizada;
  }, [onMisionActualizada]);

  useEffect(() => {
    misionHitoRef.current = onMisionHitoRegistrado;
  }, [onMisionHitoRegistrado]);

  useEffect(() => {
    misionApoyoSolicitadoRef.current = onMisionApoyoSolicitado;
  }, [onMisionApoyoSolicitado]);

  useEffect(() => {
    cuadrillaActualizadaRef.current = onCuadrillaActualizada;
  }, [onCuadrillaActualizada]);

  useEffect(() => {
    recursoActualizadoRef.current = onRecursoActualizado;
  }, [onRecursoActualizado]);

  useEffect(() => {
    trazabilidadRef.current = onNotificacionTrazabilidadActualizada;
  }, [onNotificacionTrazabilidadActualizada]);

  useEffect(() => {
    asistenciaSocialCreadaRef.current = onAsistenciaSocialCreada;
  }, [onAsistenciaSocialCreada]);

  useEffect(() => {
    asistenciaSocialActualizadaRef.current = onAsistenciaSocialActualizada;
  }, [onAsistenciaSocialActualizada]);

  useEffect(() => {
    eventoAtpRef.current = onEventoAtpVinculado;
  }, [onEventoAtpVinculado]);

  useEffect(() => {
    if (!enabled) return;

    const socket = getSocket();

    if (!socket.connected) {
      socket.connect();
    }

    const salasSuscribir: SalaSuscripcionConfig[] =
      esRestringidoACuadrante && cuadranteRestringidoId
        ? [{ sala: `cuadrante:${cuadranteRestringidoId}`, eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] }]
        : [
            { sala: 'encargado', eventosJoin: ['join'], eventosLeave: ['leave'] },
            { sala: 'sala:encargados', eventosJoin: ['unirse'], eventosLeave: ['salir'] },
            { sala: 'mapa', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
          ];

    if (puedeGestionarSolicitudesApoyo) {
      salasSuscribir.push({
        sala: 'solicitudes_apoyo:bandeja',
        eventosJoin: ['join', 'unirse'],
        eventosLeave: ['leave', 'salir'],
      });
    }

    const desuscribirSalas = suscribirSalasSocket(socket, salasSuscribir);

    const onConnect = () => {
      setConectado(true);
    };

    const onDisconnect = () => {
      setConectado(false);
    };

    if (socket.connected) {
      queueMicrotask(() => {
        setConectado(true);
      });
    }

    const esEventoDuplicado = (clave: string, ventanaMs = 4000): boolean => {
      const ahora = Date.now();
      const ultimoProc = eventosProcesadosRef.current.get(clave);
      if (ultimoProc && ahora - ultimoProc < ventanaMs) {
        return true;
      }
      eventosProcesadosRef.current.set(clave, ahora);
      return false;
    };

    const normalizarReporteTerrenoSocket = (
      rawReporteObj: Record<string, unknown>
    ): ReporteEvaluacionTerreno => {
      const tieneMateriales =
        rawReporteObj.materialesConsumidos !== undefined ||
        rawReporteObj.materiales_consumidos !== undefined;
      const tipoReporte =
        typeof rawReporteObj.tipoReporte === 'string'
          ? rawReporteObj.tipoReporte
          : typeof rawReporteObj.tipo_reporte === 'string'
            ? rawReporteObj.tipo_reporte
            : undefined;
      const estadoTerreno =
        typeof rawReporteObj.estadoTerreno === 'string'
          ? rawReporteObj.estadoTerreno
          : typeof rawReporteObj.estado_terreno === 'string'
            ? rawReporteObj.estado_terreno
            : undefined;
      const etiquetaReporte =
        typeof rawReporteObj.etiquetaReporte === 'string'
          ? rawReporteObj.etiquetaReporte
          : typeof rawReporteObj.etiqueta_reporte === 'string'
            ? rawReporteObj.etiqueta_reporte
            : (rawReporteObj as unknown as ReporteEvaluacionTerreno).etiquetaReporte;
      const requiereApoyoAdicional =
        typeof rawReporteObj.requiereApoyoAdicional === 'boolean'
          ? rawReporteObj.requiereApoyoAdicional
          : typeof rawReporteObj.requiere_apoyo_adicional === 'boolean'
            ? rawReporteObj.requiere_apoyo_adicional
            : (rawReporteObj as unknown as ReporteEvaluacionTerreno).requiereApoyoAdicional;
      const requiereAsistenciaSocial =
        typeof rawReporteObj.requiereAsistenciaSocial === 'boolean'
          ? rawReporteObj.requiereAsistenciaSocial
          : typeof rawReporteObj.requiere_asistencia_social === 'boolean'
            ? rawReporteObj.requiere_asistencia_social
            : (rawReporteObj as unknown as ReporteEvaluacionTerreno).requiereAsistenciaSocial;
      const versionReporte =
        typeof rawReporteObj.versionReporte === 'number'
          ? rawReporteObj.versionReporte
          : typeof rawReporteObj.version_reporte === 'number'
            ? rawReporteObj.version_reporte
            : (rawReporteObj as unknown as ReporteEvaluacionTerreno).versionReporte;
      const esRectificacion =
        typeof rawReporteObj.esRectificacion === 'boolean'
          ? rawReporteObj.esRectificacion
          : typeof rawReporteObj.es_rectificacion === 'boolean'
            ? rawReporteObj.es_rectificacion
            : (rawReporteObj as unknown as ReporteEvaluacionTerreno).esRectificacion;

      const normalizado: ReporteEvaluacionTerreno = {
        ...(rawReporteObj as unknown as ReporteEvaluacionTerreno),
        ...(tipoReporte !== undefined ? { tipoReporte } : {}),
        ...(estadoTerreno !== undefined ? { estadoTerreno } : {}),
        ...(requiereApoyoAdicional !== undefined ? { requiereApoyoAdicional } : {}),
        ...(requiereAsistenciaSocial !== undefined ? { requiereAsistenciaSocial } : {}),
        ...(versionReporte !== undefined ? { versionReporte } : {}),
        ...(esRectificacion !== undefined ? { esRectificacion } : {}),
        resumenTecnico:
          typeof rawReporteObj.resumenTecnico === 'string'
            ? rawReporteObj.resumenTecnico
            : typeof rawReporteObj.resumen_tecnico === 'string'
              ? rawReporteObj.resumen_tecnico
              : typeof rawReporteObj.resumenFaenas === 'string'
                ? rawReporteObj.resumenFaenas
                : typeof rawReporteObj.resumen_faenas === 'string'
                  ? rawReporteObj.resumen_faenas
                  : '',
        resumenFaenas:
          typeof rawReporteObj.resumenFaenas === 'string'
            ? rawReporteObj.resumenFaenas
            : typeof rawReporteObj.resumen_faenas === 'string'
              ? rawReporteObj.resumen_faenas
              : undefined,
        horasHombre:
          typeof rawReporteObj.horasHombre === 'number'
            ? rawReporteObj.horasHombre
            : typeof rawReporteObj.horas_hombre === 'number'
              ? rawReporteObj.horas_hombre
              : undefined,
        materialesConsumidos: tieneMateriales
          ? normalizarMaterialesConsumidos(
              rawReporteObj.materialesConsumidos ?? rawReporteObj.materiales_consumidos
            )
          : undefined,
        etiquetaReporte,
      };

      return normalizado;
    };

    const handleCreado = (payload: IncidenteCreadoPayload) => {
      const incId = payload?.datos?.id || payload?.datos?.codigo;
      if (incId && esEventoDuplicado(`inc-creado:${incId}`)) {
        return;
      }
      setUltimoEvento(`Nuevo incidente: ${payload?.datos?.codigo || ''}`);
      if (creadoRef.current) {
        creadoRef.current(payload);
      }
    };

    const handleActualizado = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const rawDatos = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const id =
        typeof rawDatos?.id === 'string'
          ? rawDatos.id
          : typeof rawDatos?.incidenteId === 'string'
            ? rawDatos.incidenteId
            : undefined;
      const nuevoEstado =
        typeof rawDatos?.nuevoEstado === 'string'
          ? rawDatos.nuevoEstado
          : typeof rawDatos?.estado === 'string'
            ? rawDatos.estado
            : undefined;
      if (!id) return;

      const rawReporteObj =
        rawDatos?.reporteTerreno && typeof rawDatos.reporteTerreno === 'object'
          ? (rawDatos.reporteTerreno as Record<string, unknown>)
          : undefined;

      const rawReporte: ReporteEvaluacionTerreno | undefined = rawReporteObj
        ? {
            ...normalizarReporteTerrenoSocket(rawReporteObj),
            ...(typeof rawReporteObj.requiereCuadrillaAdicional === "boolean"
              ? { requiereCuadrillaAdicional: rawReporteObj.requiereCuadrillaAdicional }
              : typeof rawReporteObj.requiere_cuadrilla_adicional === "boolean"
                ? { requiereCuadrillaAdicional: rawReporteObj.requiere_cuadrilla_adicional }
                : {}),
            ...(typeof rawReporteObj.detalleApoyoRequerido === "string" || rawReporteObj.detalleApoyoRequerido === null
              ? { detalleApoyoRequerido: rawReporteObj.detalleApoyoRequerido }
              : typeof rawReporteObj.detalle_apoyo_requerido === "string" || rawReporteObj.detalle_apoyo_requerido === null
                ? { detalleApoyoRequerido: rawReporteObj.detalle_apoyo_requerido }
                : {}),
          }
        : undefined;

      const dictamenRaw =
        typeof rawDatos?.dictamen === 'string'
          ? rawDatos.dictamen
          : typeof rawDatos?.dictamenTerreno === 'string'
            ? rawDatos.dictamenTerreno
            : typeof rawReporte?.dictamen === 'string'
              ? rawReporte.dictamen
              : undefined;
      const dictamen =
        dictamenRaw === 'REQUIERE_CUADRILLA' || dictamenRaw === 'NO_ABORDABLE'
          ? (dictamenRaw as DictamenAtencionTerreno)
          : undefined;

      const motivoNoAbordable =
        typeof rawDatos?.motivoNoAbordable === 'string'
          ? rawDatos.motivoNoAbordable
          : typeof rawDatos?.motivo_no_abordable === 'string'
            ? rawDatos.motivo_no_abordable
            : typeof rawReporte?.motivoNoAbordable === 'string'
              ? rawReporte.motivoNoAbordable
              : undefined;

      const fechaCierre =
        typeof rawDatos?.fechaCierre === 'string'
          ? rawDatos.fechaCierre
          : typeof rawDatos?.fecha_cierre === 'string'
            ? rawDatos.fecha_cierre
            : undefined;

      const reporteKey = rawReporte?.id || rawReporte?.versionReporte || '';
      const tipoReporteKey = rawReporte?.tipoReporte || '';
      const tipoKey = typeof rawDatos?.tipoAfectacion === 'string' ? rawDatos.tipoAfectacion : '';
      const dictamenKey = dictamen || '';
      const apoyoKey =
        typeof rawDatos?.apoyoSolicitado === 'boolean'
          ? `${String(rawDatos.apoyoSolicitado)}:${
              typeof rawDatos?.requiereCuadrillaAdicional === 'boolean'
                ? String(rawDatos.requiereCuadrillaAdicional)
                : ''
            }`
          : '';
      const estadoFallback =
        rawReporte && esReporteCierreCuadrilla(rawReporte) ? 'EN_ATENCION' : 'VERIFICANDO';
      if (
        esEventoDuplicado(
          `inc-act:${id}:${nuevoEstado || estadoFallback}:${tipoReporteKey}:${reporteKey}:${tipoKey}:${dictamenKey}:${apoyoKey}`
        )
      ) {
        return;
      }

      const justificacionPrioridad =
        rawDatos?.justificacionPrioridad === null
          ? null
          : typeof rawDatos?.justificacionPrioridad === 'string'
            ? rawDatos.justificacionPrioridad
            : rawDatos?.justificacion_prioridad === null
              ? null
              : typeof rawDatos?.justificacion_prioridad === 'string'
                ? rawDatos.justificacion_prioridad
                : rawReporte && 'justificacionPrioridad' in rawReporte
                  ? rawReporte.justificacionPrioridad
                  : undefined;

      const prioridadSugerida =
        typeof rawDatos?.prioridadSugerida === 'string'
          ? (rawDatos.prioridadSugerida as PrioridadIncidente)
          : typeof rawDatos?.prioridad_sugerida === 'string'
            ? (rawDatos.prioridad_sugerida as PrioridadIncidente)
            : (rawReporte?.prioridadSugerida as PrioridadIncidente | undefined) ?? undefined;

      const requiereAsistenciaSocial =
        typeof rawDatos?.requiereAsistenciaSocial === 'boolean'
          ? rawDatos.requiereAsistenciaSocial
          : typeof rawDatos?.requiere_asistencia_social === 'boolean'
            ? rawDatos.requiere_asistencia_social
            : typeof rawReporte?.requiereAsistenciaSocial === 'boolean'
              ? rawReporte.requiereAsistenciaSocial
              : undefined;

      const esApoyoCuadrillaReporte = esSolicitudApoyoCuadrilla(
        rawReporte as
          | {
              requiereApoyoAdicional?: boolean | null;
              tipoReporte?: string | null;
              dictamen?: string | null;
              etiquetaReporte?: string | null;
              horasHombre?: number | null;
              materialesConsumidos?: unknown;
            }
          | null
          | undefined
      );

      const apoyoSolicitado =
        typeof rawDatos?.apoyoSolicitado === 'boolean'
          ? rawDatos.apoyoSolicitado
          : typeof rawDatos?.apoyo_solicitado === 'boolean'
            ? rawDatos.apoyo_solicitado
            : esApoyoCuadrillaReporte
              ? true
              : rawReporte?.requiereApoyoAdicional === false
                ? false
                : undefined;

      const requiereCuadrillaAdicional =
        apoyoSolicitado === false
          ? false
          : typeof rawDatos?.requiereCuadrillaAdicional === 'boolean'
            ? rawDatos.requiereCuadrillaAdicional
            : typeof rawDatos?.requiere_cuadrilla_adicional === 'boolean'
              ? rawDatos.requiere_cuadrilla_adicional
              : esApoyoCuadrillaReporte &&
                  typeof rawReporte?.requiereCuadrillaAdicional === 'boolean'
                ? rawReporte.requiereCuadrillaAdicional
                : rawReporte?.requiereApoyoAdicional === false
                  ? false
                  : undefined;

      const detalleApoyoRequerido =
        apoyoSolicitado === false
          ? null
          : typeof rawDatos?.detalleApoyoRequerido === 'string'
            ? rawDatos.detalleApoyoRequerido
            : typeof rawDatos?.detalle_apoyo_requerido === 'string'
              ? rawDatos.detalle_apoyo_requerido
              : rawDatos?.detalleApoyoRequerido === null ||
                  rawDatos?.detalle_apoyo_requerido === null
                ? null
                : esApoyoCuadrillaReporte && rawReporte?.detalleApoyoRequerido !== undefined
                  ? rawReporte.detalleApoyoRequerido
                  : undefined;

      const cuadrillaAceptada =
        typeof rawDatos?.cuadrillaAceptada === 'boolean'
          ? rawDatos.cuadrillaAceptada
          : typeof rawDatos?.cuadrilla_aceptada === 'boolean'
            ? rawDatos.cuadrilla_aceptada
            : undefined;

      const tieneMisionEnCurso =
        typeof rawDatos?.tieneMisionEnCurso === 'boolean'
          ? rawDatos.tieneMisionEnCurso
          : typeof rawDatos?.tiene_mision_en_curso === 'boolean'
            ? rawDatos.tiene_mision_en_curso
            : undefined;

      const faenasCuadrillaCompletadas =
        typeof rawDatos?.faenasCuadrillaCompletadas === 'boolean'
          ? rawDatos.faenasCuadrillaCompletadas
          : typeof rawDatos?.faenas_cuadrilla_completadas === 'boolean'
            ? rawDatos.faenas_cuadrilla_completadas
            : undefined;

      const normalizedPayload: IncidenteActualizadoPayload = {
        evento: 'incidente:actualizado',
        datos: {
          id,
          codigo: typeof rawDatos?.codigo === 'string' ? rawDatos.codigo : '',
          nuevoEstado: (nuevoEstado as EstadoIncidente) || estadoFallback,
          prioridad:
            typeof rawDatos?.prioridad === 'string'
              ? (rawDatos.prioridad as PrioridadIncidente)
              : ('MEDIA' as PrioridadIncidente),
          prioridadSugerida,
          justificacionPrioridad,
          requiereAsistenciaSocial,
          verificado:
            typeof rawDatos?.verificado === 'boolean' ? rawDatos.verificado : undefined,
          ...(cuadrillaAceptada !== undefined ? { cuadrillaAceptada } : {}),
          ...(tieneMisionEnCurso !== undefined ? { tieneMisionEnCurso } : {}),
          ...(faenasCuadrillaCompletadas !== undefined ? { faenasCuadrillaCompletadas } : {}),
          apoyoSolicitado,
          ...(requiereCuadrillaAdicional !== undefined ? { requiereCuadrillaAdicional } : {}),
          detalleApoyoRequerido,
          dictamen,
          motivoNoAbordable,
          fechaCierre,
          tipoIncidenteId:
            typeof rawDatos?.tipoIncidenteId === 'string'
              ? rawDatos.tipoIncidenteId
              : undefined,
          tipoAnterior:
            typeof rawDatos?.tipoAnterior === 'string'
              ? rawDatos.tipoAnterior
              : typeof rawDatos?.tipo_anterior === 'string'
                ? rawDatos.tipo_anterior
                : undefined,
          tipoAfectacion:
            typeof rawDatos?.tipoAfectacion === 'string'
              ? rawDatos.tipoAfectacion
              : undefined,
          justificacion:
            typeof rawDatos?.justificacion === 'string'
              ? rawDatos.justificacion
              : justificacionPrioridad ?? undefined,
          reporteTerreno: rawReporte,
          ...(rawDatos?.eventoAsistenciaSocial !== undefined
            ? {
                eventoAsistenciaSocial:
                  rawDatos.eventoAsistenciaSocial as IncidenteActualizadoPayload['datos']['eventoAsistenciaSocial'],
              }
            : {}),
          actualizadoEn:
            typeof rawDatos?.actualizadoEn === 'string'
              ? rawDatos.actualizadoEn
              : new Date().toISOString(),
        },
        emitidoEn:
          typeof p?.emitidoEn === 'string' ? p.emitidoEn : new Date().toISOString(),
      };

      const prioridadLegible = formatearPrioridad(normalizedPayload.datos.prioridad);
      if (
        normalizedPayload.datos.nuevoEstado === 'NO_ABORDABLE' ||
        normalizedPayload.datos.dictamen === 'NO_ABORDABLE'
      ) {
        const motivoTexto = normalizedPayload.datos.motivoNoAbordable
          ? `: ${normalizedPayload.datos.motivoNoAbordable}`
          : '';
        setUltimoEvento(
          `Incidente ${normalizedPayload.datos.codigo || ''} declarado No Abordable en terreno${motivoTexto}`
        );
      } else if (
        normalizedPayload.datos.reporteTerreno &&
        esReporteCierreCuadrilla(normalizedPayload.datos.reporteTerreno)
      ) {
        const terrenoTexto = formatearEstadoTerreno(
          normalizedPayload.datos.reporteTerreno.estadoTerreno
        );
        setUltimoEvento(
          `Informe final de cuadrilla recibido en ${normalizedPayload.datos.codigo || 'incidente'}: Terreno ${terrenoTexto}`
        );
      } else if (
        normalizedPayload.datos.dictamen === 'REQUIERE_CUADRILLA' ||
        (normalizedPayload.datos.reporteTerreno &&
          esReporteVerificacionCierre(normalizedPayload.datos.reporteTerreno))
      ) {
        const dictamenTexto = normalizedPayload.datos.dictamen
          ? formatearDictamenTerreno(normalizedPayload.datos.dictamen)
          : 'Requiere Cuadrilla';
        setUltimoEvento(
          `Verificación finalizada en ${normalizedPayload.datos.codigo || 'incidente'}: ${dictamenTexto} (Prioridad: ${prioridadLegible})`
        );
      } else if (normalizedPayload.datos.reporteTerreno) {
        const numVer = Number(normalizedPayload.datos.reporteTerreno.versionReporte || 1);
        const esRect = Boolean(
          normalizedPayload.datos.reporteTerreno.esRectificacion || numVer > 1
        );
        const etiquetaVer = esRect
          ? `Reporte #${numVer} (Rectificación)`
          : 'Reporte #1 (Evaluación Inicial)';
        setUltimoEvento(
          `${etiquetaVer} recibido en ${normalizedPayload.datos.codigo || 'incidente'} → Prioridad: ${prioridadLegible}`
        );
      } else if (normalizedPayload.datos.tipoAfectacion && normalizedPayload.datos.justificacion) {
        const sinCambiosTipologia = normalizedPayload.datos.tipoAnterior
          ? !fueTipologiaModificada(
            normalizedPayload.datos.tipoAnterior,
            normalizedPayload.datos.tipoAfectacion
          )
          : esJustificacionSinCambios(normalizedPayload.datos.justificacion);

        setUltimoEvento(
          sinCambiosTipologia
            ? `Tipología confirmada sin cambios: ${normalizedPayload.datos.codigo || ''} (${normalizedPayload.datos.tipoAfectacion}, Prioridad: ${prioridadLegible})`
            : `Tipología reclasificada: ${normalizedPayload.datos.codigo || ''} a ${normalizedPayload.datos.tipoAfectacion} (Prioridad: ${prioridadLegible})`
        );
      } else {
        const estadoLegible = formatearEstado(normalizedPayload.datos.nuevoEstado);
        setUltimoEvento(
          `Actualizado: ${normalizedPayload.datos.codigo || ''} → ${estadoLegible} (Prioridad: ${prioridadLegible})`
        );
      }
      if (actualizadoRef.current) {
        actualizadoRef.current(normalizedPayload);
      }
    };

    const handleMisionEvent = (payload: unknown) => {
      const normalizedStore = normalizarPayloadMisionActualizada(payload);
      if (normalizedStore) {
        actualizarEstadoMisionTiempoReal(normalizedStore);
      }

      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const misionId =
        typeof raw?.misionId === 'string'
          ? raw.misionId
          : typeof raw?.id === 'string'
            ? raw.id
            : '';
      const incidenteId =
        typeof raw?.incidenteId === 'string'
          ? raw.incidenteId
          : typeof raw?.incidente_id === 'string'
            ? raw.incidente_id
            : undefined;
      const estadoMision = typeof raw?.estado === 'string' ? raw.estado : undefined;
      const estadoMisionNorm = estadoMision ? estadoMision.toUpperCase() : '';
      const tipoMision =
        typeof raw?.tipoMision === 'string'
          ? raw.tipoMision
          : typeof raw?.tipo_mision === 'string'
            ? raw.tipo_mision
            : undefined;
      const codigoMision = typeof raw?.codigo === 'string' ? raw.codigo : '';
      const incidenteCodigo =
        typeof raw?.incidenteCodigo === 'string'
          ? raw.incidenteCodigo
          : typeof raw?.incidente_codigo === 'string'
            ? raw.incidente_codigo
            : '';
      const cuadrillaId =
        typeof raw?.cuadrillaId === 'string'
          ? raw.cuadrillaId
          : typeof raw?.cuadrilla_id === 'string'
            ? raw.cuadrilla_id
            : null;
      const cuadrillaNombre =
        typeof raw?.cuadrillaNombre === 'string'
          ? raw.cuadrillaNombre
          : typeof raw?.cuadrilla_nombre === 'string'
            ? raw.cuadrilla_nombre
            : null;
      const patrullaId =
        typeof raw?.patrullaId === 'string'
          ? raw.patrullaId
          : typeof raw?.patrulla_id === 'string'
            ? raw.patrulla_id
            : null;
      const patrullaNombre =
        typeof raw?.patrullaNombre === 'string'
          ? raw.patrullaNombre
          : typeof raw?.patrulla_nombre === 'string'
            ? raw.patrulla_nombre
            : null;
      const fechaInicio =
        typeof raw?.fechaInicio === 'string'
          ? raw.fechaInicio
          : typeof raw?.fecha_inicio === 'string'
            ? raw.fecha_inicio
            : null;
      const actualizadoEn =
        typeof raw?.actualizadoEn === 'string'
          ? raw.actualizadoEn
          : fechaInicio || new Date().toISOString();

      let hitoNormalizado: MisionHitoSocketPayload | string | null = null;
      if (typeof raw?.hito === 'string') {
        hitoNormalizado = raw.hito;
      } else if (raw?.hito && typeof raw.hito === 'object') {
        const rawHito = raw.hito as Record<string, unknown>;
        if (typeof rawHito.hito === 'string') {
          hitoNormalizado = {
            id: typeof rawHito.id === 'string' ? rawHito.id : undefined,
            hito: rawHito.hito,
            descripcion:
              typeof rawHito.descripcion === 'string' ? rawHito.descripcion : undefined,
            registradoPorId:
              typeof rawHito.registradoPorId === 'string' ? rawHito.registradoPorId : null,
            creadoEn: typeof rawHito.creadoEn === 'string' ? rawHito.creadoEn : undefined,
          };
        }
      }

      const codigoHito =
        typeof hitoNormalizado === 'string'
          ? hitoNormalizado.toUpperCase()
          : hitoNormalizado && typeof hitoNormalizado.hito === 'string'
            ? hitoNormalizado.hito.toUpperCase()
            : '';

      // Regla de Negocio (H69 / HU-40):
      // - Patrulla VERIFICACION acepta misión (EN_CURSO) -> incidente pasa a VERIFICANDO.
      // - Cuadrilla ATENCION_CUADRILLA acepta asignación (EN_CURSO) -> incidente pasa a EN_ATENCION.
      const claveEnCurso = misionId || codigoMision || incidenteId;
      const esEnCursoCuadrilla =
        tipoMision === 'ATENCION_CUADRILLA' &&
        (estadoMisionNorm === 'EN_CURSO' || estadoMisionNorm === 'EN_PROCESO');
      const esEnCursoPatrulla =
        (!tipoMision || tipoMision === 'VERIFICACION') &&
        (estadoMisionNorm === 'EN_CURSO' || estadoMisionNorm === 'EN_PROCESO') &&
        (!codigoHito || codigoHito === 'MISION_ACEPTADA');
      if (claveEnCurso && (esEnCursoCuadrilla || esEnCursoPatrulla)) {
        const esCuadrilla = tipoMision === 'ATENCION_CUADRILLA';
        if (esEventoDuplicado(`mision-ev:${incidenteId || claveEnCurso}:${estadoMisionNorm}:${misionId || codigoMision}`)) {
          return;
        }

        const estadoIncidenteObjetivo: EstadoIncidente = esCuadrilla
          ? 'EN_ATENCION'
          : 'VERIFICANDO';

        if (incidenteId && actualizadoRef.current) {
          const syntheticIncPayload: IncidenteActualizadoPayload = {
            evento: 'incidente:actualizado',
            esSintetico: true,
            datos: {
              id: incidenteId,
              codigo: incidenteCodigo,
              nuevoEstado: estadoIncidenteObjetivo,
              ...(typeof raw?.prioridad === 'string'
                ? { prioridad: raw.prioridad as PrioridadIncidente }
                : {}),
              ...(esCuadrilla ? { cuadrillaAceptada: true } : {}),
              actualizadoEn,
            },
            emitidoEn: new Date().toISOString(),
          };
          actualizadoRef.current(syntheticIncPayload);
        }

        setUltimoEvento(
          esCuadrilla
            ? `Asignación ${codigoMision || misionId} aceptada por cuadrilla: Incidente en atención`
            : `Misión ${codigoMision || misionId} aceptada: Incidente en verificación`
        );

        if (misionActualizadaRef.current) {
          misionActualizadaRef.current({
            id: misionId || codigoMision,
            misionId: misionId || codigoMision,
            codigo: codigoMision,
            tipoMision,
            estado: estadoMisionNorm,
            prioridad:
              typeof raw?.prioridad === 'string'
                ? (raw.prioridad as PrioridadIncidente)
                : undefined,
            fechaInicio,
            hito: hitoNormalizado,
            incidenteId: incidenteId ?? null,
            incidenteCodigo: incidenteCodigo || null,
            cuadrillaId,
            cuadrillaNombre,
            patrullaId,
            patrullaNombre,
            actualizadoEn,
          });
        }
        return;
      }

      // H68: Emitir callback dedicado para mision:actualizada COMPLETADA sin sintetizar incidente:actualizado
      if (estadoMisionNorm === 'COMPLETADA') {
        const claveComp = misionId || codigoMision || incidenteId;
        if (claveComp && esEventoDuplicado(`mision-comp:${claveComp}:${estadoMisionNorm}`)) {
          return;
        }
        const repObjRaw =
          raw?.reporteTerreno && typeof raw.reporteTerreno === 'object'
            ? (raw.reporteTerreno as Record<string, unknown>)
            : raw?.reporte_terreno && typeof raw.reporte_terreno === 'object'
              ? (raw.reporte_terreno as Record<string, unknown>)
              : null;
        const repRaw: ReporteEvaluacionTerreno | null = repObjRaw
          ? normalizarReporteTerrenoSocket(repObjRaw)
          : null;
        const misionPayload: MisionActualizadaPayload = {
          id: misionId || codigoMision,
          misionId: misionId || codigoMision,
          codigo: codigoMision,
          tipoMision,
          estado: estadoMisionNorm,
          fechaCierre:
            typeof raw?.fechaCierre === 'string'
              ? raw.fechaCierre
              : typeof raw?.fecha_cierre === 'string'
                ? raw.fecha_cierre
                : null,
          hito: hitoNormalizado,
          incidenteId: incidenteId ?? null,
          incidenteCodigo: incidenteCodigo || null,
          cuadrillaId,
          cuadrillaNombre,
          patrullaId,
          patrullaNombre,
          reporteTerreno: repRaw,
        };
        if (codigoMision) {
          setUltimoEvento(`Misión ${codigoMision} completada`);
        }
        if (misionActualizadaRef.current) {
          misionActualizadaRef.current(misionPayload);
        }
        return;
      }

      const claveGenerica = misionId || codigoMision || incidenteId;
      if (claveGenerica && estadoMisionNorm) {
        if (esEventoDuplicado(`mision-gen:${claveGenerica}:${estadoMisionNorm}`)) {
          return;
        }
        setUltimoEvento(
          `Misión actualizada: ${codigoMision || misionId} → ${estadoMisionNorm}`
        );
        if (misionActualizadaRef.current) {
          misionActualizadaRef.current({
            id: misionId || codigoMision,
            misionId: misionId || codigoMision,
            codigo: codigoMision,
            tipoMision,
            estado: estadoMisionNorm,
            prioridad:
              typeof raw?.prioridad === 'string'
                ? (raw.prioridad as PrioridadIncidente)
                : undefined,
            fechaInicio,
            hito: hitoNormalizado,
            incidenteId: incidenteId ?? null,
            incidenteCodigo: incidenteCodigo || null,
            cuadrillaId,
            cuadrillaNombre,
            patrullaId,
            patrullaNombre,
            actualizadoEn,
          });
        }
      }
    };

    const handleMisionRechazada = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const misionId =
        typeof raw?.misionId === 'string'
          ? raw.misionId
          : typeof raw?.id === 'string'
            ? raw.id
            : '';
      const codigo = typeof raw?.codigo === 'string' ? raw.codigo : '';
      const claveDedup = misionId || codigo;
      const ahora = Date.now();

      if (!claveDedup) return;

      // Deduplicación reactiva ante emisiones múltiples por broadcast o varias salas concurrentes
      const ultimaVez = eventosProcesadosRef.current.get(claveDedup);
      if (ultimaVez && ahora - ultimaVez < 5000) {
        return;
      }
      eventosProcesadosRef.current.set(claveDedup, ahora);
      if (eventosProcesadosRef.current.size > 100) {
        for (const [key, timestamp] of eventosProcesadosRef.current.entries()) {
          if (ahora - timestamp > 10000) {
            eventosProcesadosRef.current.delete(key);
          }
        }
      }

      const tipoMision =
        typeof raw?.tipoMision === 'string'
          ? raw.tipoMision
          : typeof raw?.tipo_mision === 'string'
            ? raw.tipo_mision
            : 'VERIFICACION';
      const motivo =
        typeof raw?.motivo === 'string'
          ? raw.motivo
          : typeof raw?.justificacionRechazo === 'string'
            ? raw.justificacionRechazo
            : 'Sin justificación';
      const patrullaId = typeof raw?.patrullaId === 'string' ? raw.patrullaId : null;
      const patrullaNombre = typeof raw?.patrullaNombre === 'string' ? raw.patrullaNombre : null;
      const incidenteId = typeof raw?.incidenteId === 'string' ? raw.incidenteId : null;
      const incidenteCodigo = typeof raw?.incidenteCodigo === 'string' ? raw.incidenteCodigo : null;
      const incidenteEstado =
        typeof raw?.incidenteEstado === 'string'
          ? raw.incidenteEstado
          : typeof raw?.incidente_estado === 'string'
            ? raw.incidente_estado
            : null;
      const rechazadoPorId = typeof raw?.rechazadoPorId === 'string' ? raw.rechazadoPorId : null;
      const rechazadoEn =
        typeof raw?.rechazadoEn === 'string' ? raw.rechazadoEn : new Date().toISOString();

      const normalizedPayload: MisionRechazadaPayload = {
        misionId,
        codigo,
        tipoMision,
        motivo,
        justificacionRechazo:
          typeof raw?.justificacionRechazo === 'string'
            ? raw.justificacionRechazo
            : motivo,
        ...(raw && 'cuadrillaId' in raw
          ? { cuadrillaId: typeof raw.cuadrillaId === 'string' ? raw.cuadrillaId : null }
          : { cuadrillaId: null }),
        ...(raw && 'cuadrillaNombre' in raw
          ? {
              cuadrillaNombre:
                typeof raw.cuadrillaNombre === 'string' ? raw.cuadrillaNombre : null,
            }
          : { cuadrillaNombre: null }),
        patrullaId,
        patrullaNombre,
        incidenteId,
        incidenteCodigo,
        ...(incidenteEstado !== null ? { incidenteEstado } : {}),
        rechazadoPorId,
        rechazadoEn,
      };

      setUltimoEvento(`Misión rechazada: ${normalizedPayload.codigo}`);

      if (misionId) {
        actualizarEstadoMisionTiempoReal({
          misionId,
          codigo,
          estado: 'RECHAZADA',
          cuadrillaId: normalizedPayload.cuadrillaId ?? null,
          actualizadoEn: normalizedPayload.rechazadoEn,
        });
      }

      if (rechazadaRef.current) {
        rechazadaRef.current(normalizedPayload);
      }
    };

    const handleMisionActualizadaStore = (payload: unknown): MisionActualizadaStorePayload | null => {
      const normalized = normalizarPayloadMisionActualizada(payload);
      if (!normalized) return null;

      actualizarEstadoMisionTiempoReal(normalized);
      return normalized;
    };

    const handleMisionEventSync = (payload: unknown) => {
      handleMisionActualizadaStore(payload);
      handleMisionEvent(payload);
    };

    const handleApoyoSolicitado = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      if (!raw || typeof raw !== 'object') return;

      const reporteId =
        typeof raw.reporteId === 'string'
          ? raw.reporteId
          : typeof raw.reporte_id === 'string'
            ? raw.reporte_id
            : '';
      const misionId =
        typeof raw.misionId === 'string'
          ? raw.misionId
          : typeof raw.mision_id === 'string'
            ? raw.mision_id
            : '';
      const incidenteId =
        typeof raw.incidenteId === 'string'
          ? raw.incidenteId
          : typeof raw.incidente_id === 'string'
            ? raw.incidente_id
            : null;

      if (!reporteId && !misionId && !incidenteId) return;

      const solicitadoEn =
        typeof raw.solicitadoEn === 'string'
          ? raw.solicitadoEn
          : typeof raw.solicitado_en === 'string'
            ? raw.solicitado_en
            : new Date().toISOString();

      if (esEventoDuplicado(`apoyo-solicitado:${reporteId || misionId}:${solicitadoEn}`)) {
        return;
      }

      const misionCodigo =
        typeof raw.misionCodigo === 'string'
          ? raw.misionCodigo
          : typeof raw.mision_codigo === 'string'
            ? raw.mision_codigo
            : typeof raw.codigo === 'string'
              ? raw.codigo
              : null;
      const incidenteCodigo =
        typeof raw.incidenteCodigo === 'string'
          ? raw.incidenteCodigo
          : typeof raw.incidente_codigo === 'string'
            ? raw.incidente_codigo
            : null;
      const cuadrillaId =
        typeof raw.cuadrillaId === 'string'
          ? raw.cuadrillaId
          : typeof raw.cuadrilla_id === 'string'
            ? raw.cuadrilla_id
            : null;
      const cuadrillaNombre =
        typeof raw.cuadrillaNombre === 'string'
          ? raw.cuadrillaNombre
          : typeof raw.cuadrilla_nombre === 'string'
            ? raw.cuadrilla_nombre
            : null;
      const evaluadorId =
        typeof raw.evaluadorId === 'string'
          ? raw.evaluadorId
          : typeof raw.evaluador_id === 'string'
            ? raw.evaluador_id
            : null;
      const evaluadorNombre =
        typeof raw.evaluadorNombre === 'string'
          ? raw.evaluadorNombre
          : typeof raw.evaluador_nombre === 'string'
            ? raw.evaluador_nombre
            : null;
      const detalleApoyoRequerido =
        typeof raw.detalleApoyoRequerido === 'string'
          ? raw.detalleApoyoRequerido
          : typeof raw.detalle_apoyo_requerido === 'string'
            ? raw.detalle_apoyo_requerido
            : null;
      const requiereApoyoAdicional =
        typeof raw.requiereApoyoAdicional === 'boolean'
          ? raw.requiereApoyoAdicional
          : typeof raw.requiere_apoyo_adicional === 'boolean'
            ? raw.requiere_apoyo_adicional
            : true;
      const requiereCuadrillaAdicional =
        requiereApoyoAdicional === false
          ? false
          : typeof raw.requiereCuadrillaAdicional === 'boolean'
            ? raw.requiereCuadrillaAdicional
            : typeof raw.requiere_cuadrilla_adicional === 'boolean'
              ? raw.requiere_cuadrilla_adicional
              : false;
      const prioridadAlerta =
        typeof raw.prioridadAlerta === 'string'
          ? raw.prioridadAlerta
          : typeof raw.prioridad_alerta === 'string'
            ? raw.prioridad_alerta
            : 'ALTA';

      const normalizedPayload: MisionApoyoSolicitadoPayload = {
        reporteId: reporteId || misionId,
        misionId,
        misionCodigo,
        incidenteId,
        incidenteCodigo,
        cuadrillaId,
        cuadrillaNombre,
        evaluadorId,
        evaluadorNombre,
        requiereApoyoAdicional,
        requiereCuadrillaAdicional,
        detalleApoyoRequerido,
        prioridadAlerta,
        solicitadoEn,
      };

      setUltimoEvento(
        `Apoyo adicional solicitado en ${incidenteCodigo || misionCodigo || 'terreno'}`
      );

      if (misionApoyoSolicitadoRef.current) {
        misionApoyoSolicitadoRef.current(normalizedPayload);
      }
    };

    const handleCuadrillaActualizada = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const id =
        typeof raw?.id === 'string'
          ? raw.id
          : typeof raw?.cuadrillaId === 'string'
            ? raw.cuadrillaId
            : typeof raw?.cuadrilla_id === 'string'
              ? raw.cuadrilla_id
              : '';
      const estado = typeof raw?.estado === 'string' ? raw.estado : '';
      if (!id || !estado) return;

      const estadoUpper = estado.toUpperCase();
      if (esEventoDuplicado(`cuadrilla-act:${id}:${estadoUpper}`)) {
        return;
      }

      const normalizedPayload: CuadrillaActualizadaPayload = {
        id,
        nombre: typeof raw?.nombre === 'string' ? raw.nombre : undefined,
        estado,
        cuadranteId:
          typeof raw?.cuadranteId === 'string'
            ? raw.cuadranteId
            : typeof raw?.cuadrante_id === 'string'
              ? raw.cuadrante_id
              : null,
      };

      if (estadoUpper === 'DISPONIBLE') {
        setUltimoEvento(
          `Cuadrilla ${normalizedPayload.nombre || id} volvió a estado Disponible`
        );
      } else if (estadoUpper === 'EN_MISION') {
        setUltimoEvento(
          `Cuadrilla ${normalizedPayload.nombre || id} en misión activa`
        );
      }

      if (cuadrillaActualizadaRef.current) {
        cuadrillaActualizadaRef.current(normalizedPayload);
      }
    };

    const handleRecursoActualizado = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const id =
        typeof raw?.id === 'string'
          ? raw.id
          : typeof raw?.recursoId === 'string'
            ? raw.recursoId
            : typeof raw?.recurso_id === 'string'
              ? raw.recurso_id
              : '';
      const estado = typeof raw?.estado === 'string' ? raw.estado : '';
      if (!id || !estado) return;

      const cantInvRaw = raw?.cantidadInventario ?? raw?.cantidad_inventario;
      const cantUsoRaw = raw?.cantidadEnUso ?? raw?.cantidad_en_uso;
      const cantDispRaw = raw?.cantidadDisponible ?? raw?.cantidad_disponible;
      const cantMinRaw = raw?.cantidadMinima ?? raw?.cantidad_minima;

      const cantidadInventario =
        typeof cantInvRaw === 'number' ? cantInvRaw : undefined;
      const cantidadEnUso = typeof cantUsoRaw === 'number' ? cantUsoRaw : undefined;
      const cantidadDisponible =
        typeof cantDispRaw === 'number'
          ? cantDispRaw
          : cantidadInventario !== undefined && cantidadEnUso !== undefined
            ? Math.max(0, cantidadInventario - cantidadEnUso)
            : undefined;
      const cantidadMinima = typeof cantMinRaw === 'number' ? cantMinRaw : undefined;

      if (
        esEventoDuplicado(
          `rec-act:${id}:${estado}:${cantidadInventario ?? ''}:${cantidadEnUso ?? ''}`
        )
      ) {
        return;
      }

      const normalizedPayload: RecursoActualizadoPayload = {
        id,
        nombre: typeof raw?.nombre === 'string' ? raw.nombre : undefined,
        estado,
        cantidadInventario,
        cantidadEnUso,
        cantidadDisponible,
        cantidadMinima,
        esIndividual:
          typeof raw?.esIndividual === 'boolean'
            ? raw.esIndividual
            : typeof raw?.es_individual === 'boolean'
              ? raw.es_individual
              : undefined,
        cuadranteId:
          typeof raw?.cuadranteId === 'string'
            ? raw.cuadranteId
            : typeof raw?.cuadrante_id === 'string'
              ? raw.cuadrante_id
              : null,
      };

      if (recursoActualizadoRef.current) {
        recursoActualizadoRef.current(normalizedPayload);
      }
    };

    const handleTrazabilidad = (payload: unknown) => {
      if (!esPayloadTrazabilidadValido(payload)) return;

      const typedPayload = payload as NotificacionTrazabilidadPayload;
      const tipoUnidadResuelto =
        typedPayload.tipoUnidad ??
        (typedPayload.cuadrillaId
          ? 'CUADRILLA'
          : typedPayload.patrullaId
            ? 'PATRULLA'
            : undefined);
      const payloadEnriquecido: NotificacionTrazabilidadPayload = {
        ...typedPayload,
        ...(tipoUnidadResuelto ? { tipoUnidad: tipoUnidadResuelto } : {}),
      };

      setTrazabilidadEstado(
        payloadEnriquecido.misionId,
        payloadEnriquecido.estado,
        payloadEnriquecido.incidenteId ?? undefined,
        {
          tipoUnidad: tipoUnidadResuelto,
          reemplazarMisionActiva: Boolean(payloadEnriquecido.incidenteId),
        }
      );
      setUltimoEvento(`Trazabilidad misión: ${formatearEstado(payloadEnriquecido.estado)}`);
      if (trazabilidadRef.current) {
        trazabilidadRef.current(payloadEnriquecido);
      }
    };

    const handleMisionHitoRegistrado = (payload: unknown) => {
      const normalized = normalizarPayloadHitoMision(payload);
      if (!normalized) return;

      registrarHitoMisionTiempoReal(normalized);
      const config = obtenerConfigHito(normalized.hito);
      setUltimoEvento(
        `${config.etiqueta}: ${normalized.codigoMision || normalized.misionId}`
      );
      if (misionHitoRef.current) {
        misionHitoRef.current(normalized);
      }
    };

    const normalizarAsistenciaSocialPayload = (
      payload: unknown
    ): AsistenciaSocialSocketPayload | null => {
      if (!payload || typeof payload !== 'object') return null;
      const obj = payload as Record<string, unknown>;
      const nested =
        obj.evento && typeof obj.evento === 'object'
          ? (obj.evento as Record<string, unknown>)
          : obj.datos && typeof obj.datos === 'object'
            ? (obj.datos as Record<string, unknown>)
            : obj.data && typeof obj.data === 'object'
              ? (obj.data as Record<string, unknown>)
              : obj;

      const idRaw = nested.id ?? obj.id;
      const id = typeof idRaw === 'string' && idRaw.trim() ? idRaw : '';
      if (!id) return null;

      const codigoRaw = nested.codigo ?? obj.codigo;
      const incidenteIdRaw =
        nested.incidenteId ?? nested.incidente_id ?? obj.incidenteId ?? obj.incidente_id;
      const asistenteObj =
        nested.asistenteSocial && typeof nested.asistenteSocial === 'object'
          ? (nested.asistenteSocial as Record<string, unknown>)
          : null;
      const asistenteSocialIdRaw =
        nested.asistenteSocialId ??
        nested.asistente_social_id ??
        obj.asistenteSocialId ??
        obj.asistente_social_id ??
        asistenteObj?.id;
      const asistenteSocialNombreRaw =
        nested.asistenteSocialNombre ??
        nested.asistente_social_nombre ??
        obj.asistenteSocialNombre ??
        obj.asistente_social_nombre ??
        asistenteObj?.nombreCompleto ??
        asistenteObj?.nombre;
      const estadoRaw = nested.estado ?? obj.estado;
      const requiereFibeRaw =
        nested.requiereFibe ?? nested.requiere_fibe ?? obj.requiereFibe ?? obj.requiere_fibe;

      return {
        id,
        codigo: typeof codigoRaw === 'string' ? codigoRaw : undefined,
        incidenteId: typeof incidenteIdRaw === 'string' ? incidenteIdRaw : null,
        asistenteSocialId: typeof asistenteSocialIdRaw === 'string' ? asistenteSocialIdRaw : null,
        asistenteSocialNombre:
          typeof asistenteSocialNombreRaw === 'string' ? asistenteSocialNombreRaw : null,
        estado: typeof estadoRaw === 'string' ? estadoRaw : 'ASIGNADO',
        requiereFibe: typeof requiereFibeRaw === 'boolean' ? requiereFibeRaw : undefined,
        creadoEn:
          typeof nested.creadoEn === 'string'
            ? nested.creadoEn
            : typeof nested.creado_en === 'string'
              ? nested.creado_en
              : undefined,
        actualizadoEn:
          typeof nested.actualizadoEn === 'string'
            ? nested.actualizadoEn
            : typeof nested.actualizado_en === 'string'
              ? nested.actualizado_en
              : undefined,
        evento: nested,
      };
    };

    const handleAsistenciaSocialCreada = (payload: unknown) => {
      const normalizado = normalizarAsistenciaSocialPayload(payload);
      if (!normalizado) return;
      if (
        esEventoDuplicado(
          `asoc-creada:${normalizado.id}:${normalizado.estado}:${normalizado.asistenteSocialId ?? ''}`
        )
      ) {
        return;
      }
      setUltimoEvento(
        `Derivación social: ${normalizado.codigo ?? normalizado.id} (${formatearEstado(normalizado.estado)})`
      );
      asistenciaSocialCreadaRef.current?.(normalizado);
    };

    const handleAsistenciaSocialActualizada = (payload: unknown) => {
      const normalizado = normalizarAsistenciaSocialPayload(payload);
      if (!normalizado) return;
      if (
        esEventoDuplicado(
          `asoc-act:${normalizado.id}:${normalizado.estado}:${normalizado.asistenteSocialId ?? ''}:${normalizado.actualizadoEn ?? ''}`
        )
      ) {
        return;
      }
      setUltimoEvento(
        `Asistencia social: ${normalizado.codigo ?? normalizado.id} (${formatearEstado(normalizado.estado)})`
      );
      asistenciaSocialActualizadaRef.current?.(normalizado);
    };

    const handleEventoAtpVinculado = (payload: unknown) => {
      setUltimoEvento('Evento ATP actualizado');
      eventoAtpRef.current?.(payload);
    };

    const handleEventoAtpEliminado = (payload: unknown) => {
      setUltimoEvento('Evento ATP eliminado');
      eventoAtpRef.current?.(payload);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('incidente:creado', handleCreado);
    socket.on('incidente:actualizado', handleActualizado);
    socket.on('mision:creada', handleMisionEvent);
    socket.on('mision:actualizada', handleMisionEventSync);
    socket.on('mision:rechazada', handleMisionRechazada);
    socket.on('cuadrilla:actualizada', handleCuadrillaActualizada);
    socket.on('recurso:actualizado', handleRecursoActualizado);
    socket.on('notificacion:trazabilidad_actualizada', handleTrazabilidad);
    socket.on('mision:hito_registrado', handleMisionHitoRegistrado);
    socket.on('mision:apoyo_solicitado', handleApoyoSolicitado);
    socket.on('asistencia_social:creada', handleAsistenciaSocialCreada);
    const handleSolicitudApoyoCreadaEvt = (payload: unknown) => {
      onSolicitudApoyoCreada?.(payload);
    };
    const handleSolicitudApoyoActualizadaEvt = (payload: unknown) => {
      onSolicitudApoyoActualizada?.(payload);
    };

    socket.on('asistencia_social:actualizada', handleAsistenciaSocialActualizada);
    socket.on('evento_atp:vinculado', handleEventoAtpVinculado);
    socket.on('evento_atp:eliminado', handleEventoAtpEliminado);
    socket.on('solicitud_apoyo:creada', handleSolicitudApoyoCreadaEvt);
    socket.on('solicitud_apoyo:actualizada', handleSolicitudApoyoActualizadaEvt);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('incidente:creado', handleCreado);
      socket.off('incidente:actualizado', handleActualizado);
      socket.off('mision:creada', handleMisionEvent);
      socket.off('mision:actualizada', handleMisionEventSync);
      socket.off('mision:rechazada', handleMisionRechazada);
      socket.off('cuadrilla:actualizada', handleCuadrillaActualizada);
      socket.off('recurso:actualizado', handleRecursoActualizado);
      socket.off('notificacion:trazabilidad_actualizada', handleTrazabilidad);
      socket.off('mision:hito_registrado', handleMisionHitoRegistrado);
      socket.off('mision:apoyo_solicitado', handleApoyoSolicitado);
      socket.off('asistencia_social:creada', handleAsistenciaSocialCreada);
      socket.off('asistencia_social:actualizada', handleAsistenciaSocialActualizada);
      socket.off('evento_atp:vinculado', handleEventoAtpVinculado);
      socket.off('evento_atp:eliminado', handleEventoAtpEliminado);
      socket.off('solicitud_apoyo:creada', handleSolicitudApoyoCreadaEvt);
      socket.off('solicitud_apoyo:actualizada', handleSolicitudApoyoActualizadaEvt);
      desuscribirSalas();
    };
  }, [
    enabled,
    esRestringidoACuadrante,
    cuadranteRestringidoId,
    puedeGestionarSolicitudesApoyo,
    onSolicitudApoyoCreada,
    onSolicitudApoyoActualizada,
  ]);

  return {
    conectado,
    ultimoEvento,
  };
}
