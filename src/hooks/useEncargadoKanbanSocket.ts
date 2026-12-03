'use client';

import { useEffect, useState, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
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
  MisionActualizadaPayload,
  MisionHitoRegistradoPayload,
} from '@/types/misiones';
import {
  esJustificacionSinCambios,
  esReporteVerificacionCierre,
  formatearDictamenTerreno,
  formatearEstado,
  formatearPrioridad,
  fueTipologiaModificada,
} from '@/lib/utils/estadoUtils';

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

export interface IncidenteActualizadoPayload {
  evento: 'incidente:actualizado';
  /** Indica que el payload fue sintetizado desde mision:actualizada para sincronizar el tablero sin emitir toast duplicado */
  esSintetico?: boolean;
  datos: {
    id: string;
    codigo: string;
    nuevoEstado: EstadoIncidente;
    prioridad: PrioridadIncidente;
    prioridadSugerida?: PrioridadIncidente | null;
    justificacionPrioridad?: string | null;
    requiereAsistenciaSocial?: boolean;
    verificado?: boolean;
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
  rechazadoPorId?: string | null;
  rechazadoEn?: string;
}

export interface CuadrillaActualizadaPayload {
  id: string;
  nombre?: string;
  estado: string;
  delegacionId?: string | null;
}

export interface NotificacionTrazabilidadPayload {
  notificacionId: string;
  misionId: string;
  patrullaId: string;
  estado: 'PENDIENTE_ENVIO' | 'ENVIADA' | 'RECIBIDA' | 'LEIDA';
  intentosEnvio?: number;
  creadaAt?: string;
  enviadaAt?: string | null;
  recibidaAt?: string | null;
  leidaAt?: string | null;
  actualizadoEn?: string;
}

export interface UseEncargadoKanbanSocketOptions {
  onIncidenteCreado?: (payload: IncidenteCreadoPayload) => void;
  onIncidenteActualizado?: (payload: IncidenteActualizadoPayload) => void;
  onMisionRechazada?: (payload: MisionRechazadaPayload) => void;
  onCuadrillaActualizada?: (payload: CuadrillaActualizadaPayload) => void;
  onNotificacionTrazabilidadActualizada?: (payload: NotificacionTrazabilidadPayload) => void;
  onMisionHitoRegistrado?: (payload: MisionHitoRegistradoPayload) => void;
  onMisionActualizada?: (payload: MisionActualizadaPayload) => void;
  enabled?: boolean;
}

/**
 * Hook para la conexión en tiempo real del Encargado de Centro de Mando.
 * Se une a la sala 'sala:encargados' y escucha la creación y actualización de incidentes,
 * aceptación y actualización de misiones (H36/H40), llegada a terreno (H42),
 * trazabilidad (H35), rechazos de misiones (H41/H69) y disponibilidad de cuadrillas.
 */
export function useEncargadoKanbanSocket({
  onIncidenteCreado,
  onIncidenteActualizado,
  onMisionRechazada,
  onCuadrillaActualizada,
  onNotificacionTrazabilidadActualizada,
  onMisionHitoRegistrado,
  onMisionActualizada,
  enabled = true,
}: UseEncargadoKanbanSocketOptions = {}) {
  const [conectado, setConectado] = useState(false);
  const [ultimoEvento, setUltimoEvento] = useState<string | null>(null);

  const creadoRef = useRef(onIncidenteCreado);
  const actualizadoRef = useRef(onIncidenteActualizado);
  const rechazadaRef = useRef(onMisionRechazada);
  const cuadrillaActualizadaRef = useRef(onCuadrillaActualizada);
  const eventosProcesadosRef = useRef<Map<string, number>>(new Map());
  const trazabilidadRef = useRef(onNotificacionTrazabilidadActualizada);
  const misionHitoRef = useRef(onMisionHitoRegistrado);
  const misionActualizadaRef = useRef(onMisionActualizada);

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
    cuadrillaActualizadaRef.current = onCuadrillaActualizada;
  }, [onCuadrillaActualizada]);

  useEffect(() => {
    trazabilidadRef.current = onNotificacionTrazabilidadActualizada;
  }, [onNotificacionTrazabilidadActualizada]);

  useEffect(() => {
    misionHitoRef.current = onMisionHitoRegistrado;
  }, [onMisionHitoRegistrado]);

  useEffect(() => {
    misionActualizadaRef.current = onMisionActualizada;
  }, [onMisionActualizada]);

  useEffect(() => {
    if (!enabled) return;

    const socket = getSocket();

    if (!socket.connected) {
      socket.connect();
    }

    const onConnect = () => {
      setConectado(true);
      socket.emit('join', 'encargado');
      socket.emit('unirse', 'sala:encargados');
      socket.emit('join', 'mapa');
      socket.emit('unirse', 'mapa');
    };

    const onDisconnect = () => {
      setConectado(false);
    };

    if (socket.connected) {
      socket.emit('join', 'encargado');
      socket.emit('unirse', 'sala:encargados');
      socket.emit('join', 'mapa');
      socket.emit('unirse', 'mapa');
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

      const rawReporte =
        rawDatos?.reporteTerreno && typeof rawDatos.reporteTerreno === 'object'
          ? (rawDatos.reporteTerreno as ReporteEvaluacionTerreno)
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
      const tipoKey = typeof rawDatos?.tipoAfectacion === 'string' ? rawDatos.tipoAfectacion : '';
      const dictamenKey = dictamen || '';
      if (
        esEventoDuplicado(
          `inc-act:${id}:${nuevoEstado || 'VERIFICANDO'}:${reporteKey}:${tipoKey}:${dictamenKey}`
        )
      ) {
        return;
      }

      const justificacionPrioridad =
        typeof rawDatos?.justificacionPrioridad === 'string'
          ? rawDatos.justificacionPrioridad
          : typeof rawDatos?.justificacion_prioridad === 'string'
            ? rawDatos.justificacion_prioridad
            : rawReporte?.justificacionPrioridad ?? undefined;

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

      const normalizedPayload: IncidenteActualizadoPayload = {
        evento: 'incidente:actualizado',
        datos: {
          id,
          codigo: typeof rawDatos?.codigo === 'string' ? rawDatos.codigo : '',
          nuevoEstado: (nuevoEstado as EstadoIncidente) || 'VERIFICANDO',
          prioridad:
            typeof rawDatos?.prioridad === 'string'
              ? (rawDatos.prioridad as PrioridadIncidente)
              : ('MEDIA' as PrioridadIncidente),
          prioridadSugerida,
          justificacionPrioridad,
          requiereAsistenciaSocial,
          verificado:
            typeof rawDatos?.verificado === 'boolean' ? rawDatos.verificado : undefined,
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
              : justificacionPrioridad,
          reporteTerreno: rawReporte,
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
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const incidenteId =
        typeof raw?.incidenteId === 'string'
          ? raw.incidenteId
          : typeof raw?.incidente_id === 'string'
            ? raw.incidente_id
            : undefined;
      const estadoMision = typeof raw?.estado === 'string' ? raw.estado : undefined;
      const tipoMision =
        typeof raw?.tipoMision === 'string'
          ? raw.tipoMision
          : typeof raw?.tipo_mision === 'string'
            ? raw.tipo_mision
            : undefined;
      const codigoMision = typeof raw?.codigo === 'string' ? raw.codigo : '';

      // Regla de Negocio (H69): Solo cuando la patrulla ACEPTA la misión (estado EN_CURSO)
      // el incidente transiciona a la columna VERIFICANDO.
      if (incidenteId && (tipoMision === 'VERIFICACION' || !tipoMision)) {
        if (estadoMision === 'EN_CURSO') {
          if (esEventoDuplicado(`mision-ev:${incidenteId}:${estadoMision}`)) {
            return;
          }
          const syntheticIncPayload: IncidenteActualizadoPayload = {
            evento: 'incidente:actualizado',
            esSintetico: true,
            datos: {
              id: incidenteId,
              codigo: typeof raw?.incidenteCodigo === 'string' ? raw.incidenteCodigo : '',
              nuevoEstado: 'VERIFICANDO',
              prioridad: (raw?.prioridad as PrioridadIncidente) || 'MEDIA',
              actualizadoEn:
                typeof raw?.actualizadoEn === 'string'
                  ? raw.actualizadoEn
                  : new Date().toISOString(),
            },
            emitidoEn: new Date().toISOString(),
          };
          if (actualizadoRef.current) {
            actualizadoRef.current(syntheticIncPayload);
          }
          setUltimoEvento(`Misión ${codigoMision} aceptada: Incidente en verificación`);
        }
      }
    };

    const handleRechazada = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;

      const misionId = typeof raw?.misionId === 'string' ? raw.misionId : (raw?.id as string) || '';
      const codigo = typeof raw?.codigo === 'string' ? raw.codigo : '';
      const tipoMision = typeof raw?.tipoMision === 'string' ? raw.tipoMision : 'VERIFICACION';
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
      const rechazadoPorId = typeof raw?.rechazadoPorId === 'string' ? raw.rechazadoPorId : null;
      const rechazadoEn =
        typeof raw?.rechazadoEn === 'string' ? raw.rechazadoEn : new Date().toISOString();

      if (!misionId && !codigo) return;

      if (esEventoDuplicado(`${misionId || codigo}-RECHAZADA`, 3000)) {
        return;
      }

      const normalizedPayload: MisionRechazadaPayload = {
        misionId,
        codigo,
        tipoMision,
        motivo,
        justificacionRechazo: motivo,
        cuadrillaId: typeof raw?.cuadrillaId === 'string' ? raw.cuadrillaId : null,
        cuadrillaNombre: typeof raw?.cuadrillaNombre === 'string' ? raw.cuadrillaNombre : null,
        patrullaId,
        patrullaNombre,
        incidenteId,
        incidenteCodigo,
        rechazadoPorId,
        rechazadoEn,
      };

      setUltimoEvento(`Misión rechazada: ${codigo}`);

      if (misionId) {
        actualizarEstadoMisionTiempoReal({
          misionId,
          codigo,
          estado: 'RECHAZADA',
          cuadrillaId: normalizedPayload.cuadrillaId ?? null,
          actualizadoEn: rechazadoEn,
        });
      }

      if (rechazadaRef.current) {
        rechazadaRef.current(normalizedPayload);
      }
    };

    const handleCuadrillaActualizada = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const id = typeof raw?.id === 'string' ? raw.id : '';
      const estado = typeof raw?.estado === 'string' ? raw.estado : '';
      if (!id || !estado) return;

      const normalizedPayload: CuadrillaActualizadaPayload = {
        id,
        nombre: typeof raw?.nombre === 'string' ? raw.nombre : undefined,
        estado,
        delegacionId: typeof raw?.delegacionId === 'string' ? raw.delegacionId : null,
      };

      if (cuadrillaActualizadaRef.current) {
        cuadrillaActualizadaRef.current(normalizedPayload);
      }
    };

    const handleTrazabilidad = (payload: unknown) => {
      if (!esPayloadTrazabilidadValido(payload)) return;

      const typedPayload = payload as NotificacionTrazabilidadPayload;
      setTrazabilidadEstado(typedPayload.misionId, typedPayload.estado);
      setUltimoEvento(`Trazabilidad misión: ${typedPayload.estado}`);
      if (trazabilidadRef.current) {
        trazabilidadRef.current(typedPayload);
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

    const handleMisionActualizada = (payload: unknown) => {
      const normalized = normalizarPayloadMisionActualizada(payload);
      if (!normalized) return;

      actualizarEstadoMisionTiempoReal(normalized);
      setUltimoEvento(
        `Misión actualizada: ${normalized.codigo || normalized.misionId} → ${normalized.estado}`
      );
      if (misionActualizadaRef.current) {
        misionActualizadaRef.current(normalized);
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('incidente:creado', handleCreado);
    socket.on('incidente:actualizado', handleActualizado);
    socket.on('mision:creada', handleMisionEvent);
    socket.on('mision:actualizada', handleMisionEvent);
    socket.on('mision:rechazada', handleRechazada);
    socket.on('cuadrilla:actualizada', handleCuadrillaActualizada);
    socket.on('notificacion:trazabilidad_actualizada', handleTrazabilidad);
    socket.on('mision:hito_registrado', handleMisionHitoRegistrado);
    socket.on('mision:actualizada', handleMisionActualizada);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('incidente:creado', handleCreado);
      socket.off('incidente:actualizado', handleActualizado);
      socket.off('mision:creada', handleMisionEvent);
      socket.off('mision:actualizada', handleMisionEvent);
      socket.off('mision:rechazada', handleRechazada);
      socket.off('cuadrilla:actualizada', handleCuadrillaActualizada);
      socket.off('notificacion:trazabilidad_actualizada', handleTrazabilidad);
      socket.off('mision:hito_registrado', handleMisionHitoRegistrado);
      socket.off('mision:actualizada', handleMisionActualizada);
      socket.emit('leave', 'encargado');
      socket.emit('salir', 'sala:encargados');
      socket.emit('leave', 'mapa');
      socket.emit('salir', 'mapa');
    };
  }, [enabled]);

  return {
    conectado,
    ultimoEvento,
  };
}
