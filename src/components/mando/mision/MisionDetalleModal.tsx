'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  FileQuestion,
  Paperclip,
  HeartHandshake,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import {
  obtenerDetalleMision,
  DEFAULT_ENCARGADO_ID,
} from '@/services/misionesService';
import {
  actualizarEstadoMisionTiempoReal,
  getFechaInicioTiempoRealMision,
  getHitosTiempoRealMision,
  registrarHitoMisionTiempoReal,
  resolverEstadoMisionConCache,
  subscribeMisionesRealtime,
} from '@/lib/socket/misionesStore';
import {
  combinarBitacoraConTiempoReal,
  normalizarPayloadHitoMision,
  normalizarPayloadMisionActualizada,
} from '@/lib/utils/misionHitos';
import {
  esPayloadAdjuntoCreadoValido,
  type AdjuntoEvidencia,
  type CoordenadaHitoMapa,
  type DictamenAtencionTerreno,
  type MisionDetalleCompleto,
  type ReporteTerrenoDetalle,
} from '@/types/misiones';
import {
  esReporteCierreCuadrilla,
  esReporteVerificacionCierre,
  normalizarMaterialesConsumidos,
} from '@/lib/utils/estadoUtils';
import { MisionSkeletonLoader } from './MisionSkeletonLoader';
import { MisionDetalleHeader } from './MisionDetalleHeader';
import { MisionContextoSection } from './MisionContextoSection';
import { MisionEquipoSection } from './MisionEquipoSection';
import { MisionTimeline } from './MisionTimeline';
import { MisionReportesSection } from './MisionReportesSection';
import { MisionEvidenciasGallery } from './MisionEvidenciasGallery';
import styles from '@/styles/mision-detalle.module.css';

interface MisionDetalleModalProps {
  misionId: string | null;
  userId?: string;
  enfocarReportes?: boolean;
  reporteDestacadoId?: string | null;
  onVerEnMapa?: (coordenada: CoordenadaHitoMapa) => void;
  onCerrar: () => void;
  onUbicarEnMapa?: (latitud: number, longitud: number, etiqueta?: string) => void;
  onVerIncidente?: (incidenteId: string) => void;
}

export const MisionDetalleModal: React.FC<MisionDetalleModalProps> = ({
  misionId,
  userId = DEFAULT_ENCARGADO_ID,
  enfocarReportes = false,
  reporteDestacadoId = null,
  onVerEnMapa,
  onCerrar,
  onUbicarEnMapa,
  onVerIncidente,
}) => {
  const [mision, setMision] = useState<MisionDetalleCompleto | null>(null);
  const [cargando, setCargando] = useState<boolean>(Boolean(misionId));
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | undefined>(undefined);
  const [realtimeTick, setRealtimeTick] = useState(0);
  const seccionReportesRef = useRef<HTMLDivElement | null>(null);
  const misionRef = useRef<MisionDetalleCompleto | null>(null);
  const incidenteIdRef = useRef<string | null>(null);

  useEffect(() => {
    misionRef.current = mision;
    incidenteIdRef.current = mision?.incidente?.id ?? null;
  }, [mision]);

  const aplicarMision = useCallback((datos: MisionDetalleCompleto) => {
    misionRef.current = datos;
    incidenteIdRef.current = datos.incidente?.id ?? null;
    setMision(datos);
  }, []);

  useEffect(() => {
    let activo = true;
    if (!misionId) return;

    queueMicrotask(() => {
      if (!activo) return;
      setCargando(true);
      setError(null);
      setCodigoError(undefined);
    });

    void (async () => {
      const res = await obtenerDetalleMision(misionId, userId);
      if (!activo) return;

      if (res.exito && res.datos) {
        aplicarMision(res.datos);
      } else {
        setError(res.mensaje);
        setCodigoError(res.codigoError);
      }
      setCargando(false);
    })();

    return () => {
      activo = false;
    };
  }, [misionId, userId, aplicarMision]);

  // Suscripción reactiva en tiempo real a hitos y cambios de estado de la misión activa
  useEffect(() => {
    if (!misionId) return;

    const unsubscribeStore = subscribeMisionesRealtime(() => {
      setRealtimeTick((t) => t + 1);
    });

    let socket: ReturnType<typeof getSocket> | null = null;
    try {
      socket = getSocket();
    } catch {
      socket = null;
    }

    if (!socket) {
      return () => {
        unsubscribeStore();
      };
    }

    if (!socket.connected) {
      socket.connect();
    }

    const misionRoom = `mision:${misionId}`;
    const desuscribirSalaMision = suscribirSalasSocket(socket, [{ sala: misionRoom }]);

    const handleHito = (raw: unknown) => {
      const normalized = normalizarPayloadHitoMision(raw);
      if (!normalized || normalized.misionId !== misionId) return;
      registrarHitoMisionTiempoReal(normalized);
    };

    socket.on('mision:hito_registrado', handleHito);

    return () => {
      unsubscribeStore();
      socket?.off('mision:hito_registrado', handleHito);
      desuscribirSalaMision();
    };
  }, [misionId]);

  const misionConTiempoReal = useMemo(
    () => {
      // realtimeTick fuerza la recomputación cuando cambia el store reactivo de misiones.
      void realtimeTick;
      return mision && misionId
        ? {
            ...mision,
            estado: resolverEstadoMisionConCache(
              misionId,
              mision.estado
            ) as MisionDetalleCompleto['estado'],
            fechaInicio: mision.fechaInicio ?? getFechaInicioTiempoRealMision(misionId) ?? null,
            bitacoraTiempos: combinarBitacoraConTiempoReal(
              mision.bitacoraTiempos || [],
              getHitosTiempoRealMision(misionId)
            ),
          }
        : mision;
    },
    [mision, misionId, realtimeTick]
  );

  // Hacer scroll automático hacia la tarjeta del reporte destacado o la sección de reportes
  useEffect(() => {
    if (!cargando && mision && (enfocarReportes || reporteDestacadoId)) {
      const timer = setTimeout(() => {
        if (!seccionReportesRef.current) return;
        const targetEl = reporteDestacadoId
          ? (seccionReportesRef.current.querySelector(
            `[data-report-id="${reporteDestacadoId}"]`
          ) as HTMLElement | null) ||
          (reporteDestacadoId.startsWith('reclasificacion-')
            ? (seccionReportesRef.current.querySelector(
              '[data-testid="reporte-verificacion-reclasificacion"]'
            ) as HTMLElement | null)
            : null)
          : null;

        const elemToScroll = targetEl || seccionReportesRef.current;
        if (typeof elemToScroll.scrollIntoView === 'function') {
          elemToScroll.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [cargando, mision, enfocarReportes, reporteDestacadoId]);

  // Sincronización en tiempo real de nuevos reportes, rectificaciones, rechazo y adjuntos de la misión abierta
  useEffect(() => {
    if (!misionId) return;

    let activo = true;
    const socket = getSocket();

    if (!socket.connected && typeof socket.connect === 'function') {
      socket.connect();
    }
    const desuscribirSalas = suscribirSalasSocket(socket, [
      { sala: 'encargado' },
      { sala: 'sala:encargados' },
    ]);

    const handleAdjuntoCreado = (rawPayload: unknown) => {
      const p = rawPayload as Record<string, unknown> | null | undefined;
      const candidato = (p?.datos || p?.data || rawPayload) as unknown;
      if (!esPayloadAdjuntoCreadoValido(candidato)) return;

      const misionActual = misionRef.current;
      if (!misionActual || misionActual.id !== misionId) return;

      const nuevoAdjunto: AdjuntoEvidencia = {
        id: candidato.id,
        nombreArchivo: candidato.nombreArchivo,
        url: candidato.url,
        tipoMime: candidato.tipoMime,
        tamanoBytes: candidato.tamanoBytes,
        creadoEn: candidato.creadoEn,
      };

      const pertenecePorReporte = Boolean(
        candidato.reporteTerrenoId &&
        (misionActual.reportesTerreno || []).some(
          (r) => r.id === candidato.reporteTerrenoId
        )
      );
      const pertenecePorIncidente = Boolean(
        candidato.incidenteId && misionActual.incidente?.id === candidato.incidenteId
      );
      const pertenecePorMision = Boolean(
        candidato.misionId && candidato.misionId === misionActual.id
      );

      if (pertenecePorReporte) {
        setMision((prev) => {
          if (!prev || prev.id !== misionId) return prev;
          return {
            ...prev,
            reportesTerreno: prev.reportesTerreno.map((rep) => {
              if (rep.id !== candidato.reporteTerrenoId) return rep;
              if (rep.adjuntos.some((a) => a.id === nuevoAdjunto.id)) return rep;
              return {
                ...rep,
                adjuntos: [...rep.adjuntos, nuevoAdjunto],
              };
            }),
          };
        });
        return;
      }

      if (pertenecePorIncidente || pertenecePorMision) {
        setMision((prev) => {
          if (!prev || prev.id !== misionId) return prev;
          const directos = prev.adjuntos ?? [];
          if (directos.some((a) => a.id === nuevoAdjunto.id)) return prev;
          return {
            ...prev,
            adjuntos: [nuevoAdjunto, ...directos],
          };
        });
      }

      if (candidato.reporteTerrenoId || pertenecePorIncidente || pertenecePorMision) {
        void obtenerDetalleMision(misionId, userId)
          .then((res) => {
            if (activo && res.exito && res.datos) {
              aplicarMision(res.datos);
            }
          })
          .catch(() => {});
      }
    };

    const handleIncidenteActualizado = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const rawDatos = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const repRaw = rawDatos?.reporteTerreno as Record<string, unknown> | undefined;
      if (!repRaw || repRaw.misionId !== misionId) return;

      const tipoReporteEntrante =
        typeof repRaw.tipoReporte === 'string'
          ? repRaw.tipoReporte
          : typeof repRaw.tipo_reporte === 'string'
            ? repRaw.tipo_reporte
            : undefined;
      const etiquetaReporteEntrante =
        typeof repRaw.etiquetaReporte === 'string'
          ? repRaw.etiquetaReporte
          : typeof repRaw.etiqueta_reporte === 'string'
            ? repRaw.etiqueta_reporte
            : undefined;
      const dictamenEntrante =
        repRaw.dictamen === 'REQUIERE_CUADRILLA' || repRaw.dictamen === 'NO_ABORDABLE'
          ? (repRaw.dictamen as DictamenAtencionTerreno)
          : undefined;
      const requiereRecargaPorCierreCuadrilla = esReporteCierreCuadrilla({
        tipoReporte: tipoReporteEntrante,
        dictamen: dictamenEntrante,
        etiquetaReporte: etiquetaReporteEntrante,
        horasHombre:
          typeof repRaw.horasHombre === 'number'
            ? repRaw.horasHombre
            : typeof repRaw.horas_hombre === 'number'
              ? repRaw.horas_hombre
              : null,
        materialesConsumidos:
          repRaw.materialesConsumidos !== undefined ||
          repRaw.materiales_consumidos !== undefined
            ? normalizarMaterialesConsumidos(
                repRaw.materialesConsumidos ?? repRaw.materiales_consumidos
              )
            : undefined,
      });

      setMision((prev) => {
        if (!prev) return prev;
        const nuevoReporte: ReporteTerrenoDetalle = {
          id: String(repRaw.id || `rep-${Date.now()}`),
          misionId,
          tipoReporte: tipoReporteEntrante,
          dictamen:
            repRaw.dictamen === 'REQUIERE_CUADRILLA' || repRaw.dictamen === 'NO_ABORDABLE'
              ? (repRaw.dictamen as DictamenAtencionTerreno)
              : undefined,
          motivoNoAbordable:
            typeof repRaw.motivoNoAbordable === 'string' ? repRaw.motivoNoAbordable : null,
          requiereAsistenciaSocial:
            typeof repRaw.requiereAsistenciaSocial === 'boolean'
              ? repRaw.requiereAsistenciaSocial
              : undefined,
          personasAfectadasPrevias:
            typeof repRaw.personasAfectadasPrevias === 'number'
              ? repRaw.personasAfectadasPrevias
              : null,
          personasAfectadasModificadas:
            typeof repRaw.personasAfectadasModificadas === 'boolean'
              ? repRaw.personasAfectadasModificadas
              : undefined,
          versionReporte: Number(repRaw.versionReporte ?? prev.reportesTerreno.length + 1),
          esRectificacion: Boolean(repRaw.esRectificacion ?? prev.reportesTerreno.length > 0),
          etiquetaReporte:
            typeof repRaw.etiquetaReporte === 'string'
              ? repRaw.etiquetaReporte
              : typeof repRaw.etiqueta_reporte === 'string'
                ? repRaw.etiqueta_reporte
                : undefined,
          prioridadSugerida:
            (repRaw.prioridadSugerida as ReporteTerrenoDetalle['prioridadSugerida']) ?? null,
          prioridadAsignada:
            (repRaw.prioridadAsignada as ReporteTerrenoDetalle['prioridadAsignada']) ?? null,
          justificacionPrioridad:
            typeof repRaw.justificacionPrioridad === 'string'
              ? repRaw.justificacionPrioridad
              : null,
          detallesEvaluacion:
            repRaw.detallesEvaluacion && typeof repRaw.detallesEvaluacion === 'object'
              ? (repRaw.detallesEvaluacion as ReporteTerrenoDetalle['detallesEvaluacion'])
              : repRaw.evaluacion && typeof repRaw.evaluacion === 'object'
                ? (repRaw.evaluacion as ReporteTerrenoDetalle['detallesEvaluacion'])
                : undefined,
          evaluador:
            repRaw.evaluador && typeof repRaw.evaluador === 'object'
              ? {
                id: String((repRaw.evaluador as Record<string, unknown>).id || ''),
                nombre: String(
                  (repRaw.evaluador as Record<string, unknown>).nombre || 'Patrulla en Terreno'
                ),
                email: String((repRaw.evaluador as Record<string, unknown>).email || ''),
                rut:
                  typeof (repRaw.evaluador as Record<string, unknown>).rut === 'string'
                    ? String((repRaw.evaluador as Record<string, unknown>).rut)
                    : null,
              }
              : { id: 'patrulla', nombre: 'Patrulla en Terreno', email: '' },
          resumenTecnico: String(
            repRaw.resumenTecnico || repRaw.resumenFaenas || repRaw.resumen_faenas || ''
          ),
          resumenFaenas:
            typeof repRaw.resumenFaenas === 'string'
              ? repRaw.resumenFaenas
              : typeof repRaw.resumen_faenas === 'string'
                ? repRaw.resumen_faenas
                : null,
          accionesRealizadas:
            typeof repRaw.accionesRealizadas === 'string' ? repRaw.accionesRealizadas : null,
          requiereApoyoAdicional: Boolean(
            repRaw.requiereApoyoAdicional ?? repRaw.requiere_apoyo_adicional
          ),
          requiereCuadrillaAdicional: Boolean(
            repRaw.requiereCuadrillaAdicional ?? repRaw.requiere_cuadrilla_adicional
          ),
          detalleApoyoRequerido:
            typeof repRaw.detalleApoyoRequerido === 'string'
              ? repRaw.detalleApoyoRequerido
              : typeof repRaw.detalle_apoyo_requerido === 'string'
                ? repRaw.detalle_apoyo_requerido
                : null,
          danosEstimados: typeof repRaw.danosEstimados === 'string' ? repRaw.danosEstimados : null,
          observaciones:
            typeof repRaw.observaciones === 'string'
              ? repRaw.observaciones
              : typeof repRaw.detallesAdicionales === 'string'
                ? repRaw.detallesAdicionales
                : null,
          personasAfectadas: Number(repRaw.personasAfectadas ?? 0),
          estadoTerreno:
            typeof repRaw.estadoTerreno === 'string'
              ? repRaw.estadoTerreno
              : typeof repRaw.estado_terreno === 'string'
                ? repRaw.estado_terreno
                : 'EN_PROGRESO',
          horasHombre:
            typeof repRaw.horasHombre === 'number'
              ? repRaw.horasHombre
              : typeof repRaw.horas_hombre === 'number'
                ? repRaw.horas_hombre
                : null,
          ...(repRaw.materialesConsumidos !== undefined ||
          repRaw.materiales_consumidos !== undefined
            ? {
                materialesConsumidos: normalizarMaterialesConsumidos(
                  repRaw.materialesConsumidos ?? repRaw.materiales_consumidos
                ),
              }
            : { materialesConsumidos: undefined }),
          adjuntos: Array.isArray(repRaw.adjuntos)
            ? (repRaw.adjuntos as AdjuntoEvidencia[])
            : [],
          creadoEn:
            typeof repRaw.creadoEn === 'string' ? repRaw.creadoEn : new Date().toISOString(),
          actualizadoEn:
            typeof repRaw.creadoEn === 'string' ? repRaw.creadoEn : new Date().toISOString(),
        };

        const existeIdx = prev.reportesTerreno.findIndex((r) => r.id === nuevoReporte.id);
        const nuevosReportes =
          existeIdx >= 0
            ? prev.reportesTerreno.map((r, i) => (i === existeIdx ? nuevoReporte : r))
            : [nuevoReporte, ...prev.reportesTerreno];

        const esCierreCuadrilla = esReporteCierreCuadrilla(nuevoReporte);
        const esCierre =
          esReporteVerificacionCierre(nuevoReporte) ||
          esCierreCuadrilla ||
          rawDatos?.nuevoEstado === 'NO_ABORDABLE';

        const fechaCierreEntrante =
          typeof rawDatos?.fechaCierre === 'string'
            ? rawDatos.fechaCierre
            : typeof rawDatos?.fecha_cierre === 'string'
              ? rawDatos.fecha_cierre
              : undefined;
        const motivoNoAbordableEntrante =
          typeof rawDatos?.motivoNoAbordable === 'string'
            ? rawDatos.motivoNoAbordable
            : typeof rawDatos?.motivo_no_abordable === 'string'
              ? rawDatos.motivo_no_abordable
              : nuevoReporte.motivoNoAbordable ?? undefined;

        return {
          ...prev,
          estado: esCierre ? 'COMPLETADA' : prev.estado,
          fechaCierre:
            esCierre && fechaCierreEntrante
              ? fechaCierreEntrante
              : esCierre && !prev.fechaCierre
                ? new Date().toISOString()
                : prev.fechaCierre,
          patrulla:
            esCierre && prev.patrulla
              ? { ...prev.patrulla, estado: 'DISPONIBLE' }
              : prev.patrulla,
          prioridad:
            typeof rawDatos?.prioridad === 'string'
              ? (rawDatos.prioridad as MisionDetalleCompleto['prioridad'])
              : prev.prioridad,
          cuadrilla:
            esCierreCuadrilla && prev.cuadrilla
              ? { ...prev.cuadrilla, estado: 'DISPONIBLE' }
              : prev.cuadrilla,
          evaluaciones: prev.evaluaciones
            ? {
              ...prev.evaluaciones,
              ...(esCierreCuadrilla
                ? {
                  reporteCuadrillaEnviado: true,
                  reporteCuadrillaEnviadoEn: nuevoReporte.creadoEn,
                }
                : {}),
              ...(esCierre
                ? {
                  reporteVerificacionEnviado: true,
                  dictamenVerificacion:
                    nuevoReporte.dictamen ?? prev.evaluaciones.dictamenVerificacion,
                }
                : {}),
            }
            : esCierreCuadrilla
              ? {
                reporteCuadrillaEnviado: true,
                reporteCuadrillaEnviadoEn: nuevoReporte.creadoEn,
              }
              : prev.evaluaciones,
          incidente: prev.incidente
            ? {
              ...prev.incidente,
              estado:
                typeof rawDatos?.nuevoEstado === 'string'
                  ? rawDatos.nuevoEstado
                  : prev.incidente.estado,
              requiereAsistenciaSocial:
                typeof rawDatos?.requiereAsistenciaSocial === 'boolean'
                  ? rawDatos.requiereAsistenciaSocial
                  : typeof nuevoReporte.requiereAsistenciaSocial === 'boolean'
                    ? nuevoReporte.requiereAsistenciaSocial
                    : prev.incidente.requiereAsistenciaSocial,
              prioridad:
                typeof rawDatos?.prioridad === 'string'
                  ? rawDatos.prioridad
                  : prev.incidente.prioridad,
              prioridadSugerida:
                rawDatos?.prioridadSugerida === null
                  ? null
                  : typeof rawDatos?.prioridadSugerida === 'string'
                    ? rawDatos.prioridadSugerida
                    : prev.incidente.prioridadSugerida,
              justificacionPrioridad:
                rawDatos?.justificacionPrioridad === null
                  ? null
                  : typeof rawDatos?.justificacionPrioridad === 'string'
                    ? rawDatos.justificacionPrioridad
                    : prev.incidente.justificacionPrioridad,
              motivoNoAbordable:
                motivoNoAbordableEntrante !== undefined
                  ? motivoNoAbordableEntrante
                  : prev.incidente.motivoNoAbordable,
              fechaCierre:
                esCierre && rawDatos?.nuevoEstado === 'NO_ABORDABLE'
                  ? fechaCierreEntrante ?? prev.incidente.fechaCierre ?? new Date().toISOString()
                  : prev.incidente.fechaCierre,
            }
            : null,
          reportesTerreno: nuevosReportes,
        };
      });

      if (requiereRecargaPorCierreCuadrilla) {
        void obtenerDetalleMision(misionId, userId)
          .then((res) => {
            if (activo && res.exito && res.datos) {
              aplicarMision(res.datos);
            }
          })
          .catch(() => {});
      }
    };

    const handleMisionActualizada = (payload: unknown) => {
      const normalized = normalizarPayloadMisionActualizada(payload);
      if (normalized && normalized.misionId === misionId) {
        actualizarEstadoMisionTiempoReal(normalized);
      }

      const p = payload as Record<string, unknown> | null | undefined;
      const rawDatos = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      if (!rawDatos || typeof rawDatos !== 'object') return;
      const idEvento = String(
        rawDatos.misionId ??
        rawDatos.id ??
        (rawDatos.mision as Record<string, unknown> | undefined)?.id ??
        ''
      );
      if (!idEvento || idEvento !== misionId) return;

      const evEstado = typeof rawDatos.estado === 'string' ? rawDatos.estado.toUpperCase() : '';
      const hitoRaw = rawDatos.hito as Record<string, unknown> | undefined;
      if (
        evEstado !== 'COMPLETADA' &&
        (evEstado === 'EN_CURSO' || (hitoRaw && typeof hitoRaw === 'object'))
      ) {
        const tipoMisionEv =
          typeof rawDatos.tipoMision === 'string'
            ? rawDatos.tipoMision
            : typeof rawDatos.tipo_mision === 'string'
              ? rawDatos.tipo_mision
              : '';
        const fechaInicioEv =
          typeof rawDatos.fechaInicio === 'string'
            ? rawDatos.fechaInicio
            : typeof rawDatos.fecha_inicio === 'string'
              ? rawDatos.fecha_inicio
              : undefined;

        setMision((prev) => {
          if (!prev) return prev;
          const esCuadrillaEv =
            tipoMisionEv === 'ATENCION_CUADRILLA' ||
            (!tipoMisionEv && prev.tipoMision === 'ATENCION_CUADRILLA');
          const nuevoEstado =
            typeof rawDatos.estado === 'string'
              ? (rawDatos.estado as MisionDetalleCompleto['estado'])
              : prev.estado;

          let bitacoraActualizada = prev.bitacoraTiempos;
          if ((hitoRaw && typeof hitoRaw === 'object') || evEstado === 'EN_CURSO') {
            const codigoHito =
              hitoRaw && typeof hitoRaw.hito === 'string'
                ? hitoRaw.hito
                : typeof rawDatos.hito === 'string'
                  ? rawDatos.hito
                  : 'MISION_ACEPTADA';
            const codigoHitoUpper = codigoHito.toUpperCase();
            const hitoId = String(hitoRaw?.id || `hito-${Date.now()}`);
            const descripcionHito =
              hitoRaw && typeof hitoRaw.descripcion === 'string'
                ? hitoRaw.descripcion
                : codigoHitoUpper === 'MISION_ACEPTADA'
                  ? esCuadrillaEv
                    ? 'Asignación Aceptada por Cuadrilla'
                    : 'Misión Aceptada por Patrulla'
                  : '';
            const tsIso =
              hitoRaw && typeof hitoRaw.timestamp === 'string'
                ? hitoRaw.timestamp
                : hitoRaw && typeof hitoRaw.creadoEn === 'string'
                  ? hitoRaw.creadoEn
                  : fechaInicioEv || new Date().toISOString();
            const fechaObj = new Date(tsIso);
            const fechaStr =
              hitoRaw && typeof hitoRaw.fecha === 'string'
                ? hitoRaw.fecha
                : Number.isNaN(fechaObj.getTime())
                  ? ''
                  : fechaObj.toISOString().slice(0, 10);
            const horaStr =
              hitoRaw && typeof hitoRaw.hora === 'string'
                ? hitoRaw.hora
                : Number.isNaN(fechaObj.getTime())
                  ? ''
                  : fechaObj.toISOString().slice(11, 19);

            const yaExiste = prev.bitacoraTiempos.some(
              (h) =>
                (hitoRaw?.id && h.id === String(hitoRaw.id)) ||
                (h.hito === codigoHito && h.descripcion === descripcionHito)
            );
            if (!yaExiste) {
              const nuevoHito: MisionDetalleCompleto['bitacoraTiempos'][number] = {
                id: hitoId,
                hito: codigoHito,
                descripcion: descripcionHito,
                fecha: fechaStr,
                hora: horaStr,
                timestamp: tsIso,
                metadatos:
                  hitoRaw?.metadatos && typeof hitoRaw.metadatos === 'object'
                    ? (hitoRaw.metadatos as Record<string, unknown>)
                    : null,
              };
              bitacoraActualizada = [...prev.bitacoraTiempos, nuevoHito];
            }
          }

          return {
            ...prev,
            estado: nuevoEstado,
            fechaInicio:
              evEstado === 'EN_CURSO' ? fechaInicioEv || prev.fechaInicio : prev.fechaInicio,
            actualizadoEn:
              typeof rawDatos.actualizadoEn === 'string'
                ? rawDatos.actualizadoEn
                : prev.actualizadoEn,
            cuadrilla:
              evEstado === 'EN_CURSO' && esCuadrillaEv && prev.cuadrilla
                ? { ...prev.cuadrilla, estado: 'EN_MISION' }
                : prev.cuadrilla,
            patrulla:
              nuevoEstado === 'COMPLETADA' && prev.patrulla
                ? { ...prev.patrulla, estado: 'DISPONIBLE' }
                : prev.patrulla,
            incidente:
              evEstado === 'EN_CURSO' && prev.incidente
                ? {
                    ...prev.incidente,
                    estado: esCuadrillaEv
                      ? 'EN_ATENCION'
                      : prev.incidente.estado === 'REPORTADO'
                        ? 'VERIFICANDO'
                        : prev.incidente.estado,
                  }
                : prev.incidente,
            bitacoraTiempos: bitacoraActualizada,
          };
        });
      } else {
        void (async () => {
          const res = await obtenerDetalleMision(misionId, userId);
          if (activo && res.exito && res.datos) {
            aplicarMision(res.datos);
          }
        })();
      }
    };

    const handleMisionApoyoSolicitado = (rawPayload: unknown) => {
      const p = rawPayload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || rawPayload) as Record<string, unknown> | null | undefined;
      if (!raw || typeof raw !== 'object') return;
      const evMisionId =
        typeof raw.misionId === 'string'
          ? raw.misionId
          : typeof raw.mision_id === 'string'
            ? raw.mision_id
            : '';
      if (evMisionId !== misionId) return;

      void obtenerDetalleMision(misionId, userId)
        .then((res) => {
          if (activo && res.exito && res.datos) {
            aplicarMision(res.datos);
          }
        })
        .catch(() => {});
    };

    const handleMisionRechazada = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const idPayload =
        typeof raw?.misionId === 'string'
          ? raw.misionId
          : typeof raw?.id === 'string'
            ? raw.id
            : undefined;
      if (idPayload !== misionId) return;

      void obtenerDetalleMision(misionId, userId)
        .then((res) => {
          if (activo && res.exito && res.datos) {
            aplicarMision(res.datos);
          }
        })
        .catch(() => {});
    };

    const handleAsistenciaSocialEvento = (rawPayload: unknown) => {
      const p = rawPayload as Record<string, unknown> | null | undefined;
      const nested = (p?.evento || p?.datos || p?.data || p) as
        | Record<string, unknown>
        | null
        | undefined;
      const incId =
        typeof nested?.incidenteId === 'string'
          ? nested.incidenteId
          : typeof nested?.incidente_id === 'string'
            ? nested.incidente_id
            : typeof p?.incidenteId === 'string'
              ? p.incidenteId
              : typeof p?.incidente_id === 'string'
                ? p.incidente_id
                : '';
      if (!incId || !incidenteIdRef.current || incId !== incidenteIdRef.current) return;
      void obtenerDetalleMision(misionId, userId)
        .then((res) => {
          if (activo && res.exito && res.datos) {
            aplicarMision(res.datos);
          }
        })
        .catch(() => {});
    };

    socket.on('adjunto:creado', handleAdjuntoCreado);
    socket.on('incidente:actualizado', handleIncidenteActualizado);
    socket.on('mision:actualizada', handleMisionActualizada);
    socket.on('mision:apoyo_solicitado', handleMisionApoyoSolicitado);
    socket.on('asistencia_social:creada', handleAsistenciaSocialEvento);
    socket.on('asistencia_social:actualizada', handleAsistenciaSocialEvento);
    socket.on('mision:rechazada', handleMisionRechazada);
    return () => {
      activo = false;
      desuscribirSalas();
      socket.off('adjunto:creado', handleAdjuntoCreado);
      socket.off('incidente:actualizado', handleIncidenteActualizado);
      socket.off('mision:actualizada', handleMisionActualizada);
      socket.off('mision:apoyo_solicitado', handleMisionApoyoSolicitado);
      socket.off('asistencia_social:creada', handleAsistenciaSocialEvento);
      socket.off('asistencia_social:actualizada', handleAsistenciaSocialEvento);
      socket.off('mision:rechazada', handleMisionRechazada);
    };
  }, [misionId, userId, aplicarMision]);

  // Manejo de tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCerrar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCerrar]);

  const adjuntosDirectos = useMemo<AdjuntoEvidencia[]>(() => {
    if (!mision) return [];
    const idsEnReportes = new Set(
      (mision.reportesTerreno ?? []).flatMap((rep) =>
        (rep.adjuntos ?? []).map((adj) => adj.id)
      )
    );
    return (mision.adjuntos ?? []).filter((adj) => !idsEnReportes.has(adj.id));
  }, [mision]);

  const informeFinal = useMemo<ReporteTerrenoDetalle | null>(() => {
    if (!misionConTiempoReal || misionConTiempoReal.reportesTerreno.length === 0) return null;

    const reportesFinales = misionConTiempoReal.reportesTerreno.filter(
      (reporte) =>
        esReporteVerificacionCierre(reporte) || esReporteCierreCuadrilla(reporte)
    );
    const candidatos =
      reportesFinales.length > 0 ? reportesFinales : misionConTiempoReal.reportesTerreno;

    return [...candidatos].sort((a, b) => {
      const fechaA = new Date(a.creadoEn).getTime();
      const fechaB = new Date(b.creadoEn).getTime();
      if (fechaA !== fechaB) return fechaB - fechaA;
      return Number(b.versionReporte ?? 0) - Number(a.versionReporte ?? 0);
    })[0] ?? null;
  }, [misionConTiempoReal]);

  const alertaSocialH24 = useMemo(() => {
    if (
      !misionConTiempoReal ||
      misionConTiempoReal.estado !== 'COMPLETADA' ||
      !informeFinal
    ) {
      return null;
    }

    const personasAfectadas = Number(informeFinal.personasAfectadas ?? 0);
    const requiereApoyoAdicional = Boolean(informeFinal.requiereApoyoAdicional);
    const requiereAsistenciaSocial = Boolean(informeFinal.requiereAsistenciaSocial);

    if (
      !requiereApoyoAdicional &&
      !requiereAsistenciaSocial &&
      personasAfectadas <= 0
    ) {
      return null;
    }

    const motivos: string[] = [];
    if (personasAfectadas > 0) {
      motivos.push(`${personasAfectadas} persona(s) damnificada(s)`);
    }
    if (requiereApoyoAdicional) {
      motivos.push('requiere apoyo adicional');
    }
    if (requiereAsistenciaSocial) {
      motivos.push('requiere levantamiento de Ficha FIBE');
    }

    return {
      personasAfectadas,
      requiereApoyoAdicional,
      requiereAsistenciaSocial,
      motivos,
    };
  }, [misionConTiempoReal, informeFinal]);

  const incidenteIdAlerta = misionConTiempoReal?.incidente?.id ?? null;

  if (!misionId) return null;

  return (
    <div
      className={styles.modalOverlay}
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mision-detalle-titulo"
    >
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        {cargando && (
          <div style={{ padding: 'var(--space-6, 24px)' }}>
            <div style={{ marginBottom: 'var(--space-4, 16px)' }}>
              <Heading as="h3" variant="h3" color="teal">
                Cargando información detallada de la misión...
              </Heading>
            </div>
            <MisionSkeletonLoader />
          </div>
        )}

        {!cargando && error && (
          <div style={{ padding: 'var(--space-6, 24px)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4, 16px)' }}>
            <div className={styles.emptyStateContainer}>
              {codigoError === 403 ? (
                <ShieldAlert size={48} color="var(--color-danger, #D32F2F)" />
              ) : codigoError === 404 ? (
                <FileQuestion size={48} color="var(--color-warning, #E65100)" />
              ) : (
                <AlertTriangle size={48} color="var(--color-danger, #D32F2F)" />
              )}

              <Heading as="h3" variant="h3" color="charcoal">
                {codigoError === 403
                  ? 'Acceso Restringido'
                  : codigoError === 404
                    ? 'Misión No Encontrada'
                    : 'Error al consultar la misión'}
              </Heading>

              <p className={styles.emptyStateSubtitle}>{error}</p>

              <div style={{ marginTop: 'var(--space-2, 8px)' }}>
                <Button variant="secondary" size="md" onClick={onCerrar}>
                  Volver al listado
                </Button>
              </div>
            </div>
          </div>
        )}

        {!cargando && !error && misionConTiempoReal && (
          <>
            <MisionDetalleHeader mision={misionConTiempoReal} onCerrar={onCerrar} />

            <div className={styles.modalBody}>
              {/* Banner de Rechazo si aplica */}
              {misionConTiempoReal.estado === 'RECHAZADA' && misionConTiempoReal.justificacionRechazo && (
                <div className={styles.bannerRechazo} role="alert">
                  <AlertTriangle className={styles.bannerRechazoIcon} size={20} />
                  <div>
                    <strong style={{ display: 'block', fontSize: '14px', marginBottom: '2px' }}>
                      Misión Rechazada por la Unidad en Terreno
                    </strong>
                    <span style={{ fontSize: '13px' }}>
                      <strong>Motivo indicado:</strong>{' '}
                      <span>{misionConTiempoReal.justificacionRechazo}</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Alerta de seguimiento social H24 / derivación H25 */}
              {alertaSocialH24 && (
                <div
                  className={styles.bannerAlertaSocial}
                  role="alert"
                  data-testid="alerta-seguimiento-social-h24"
                >
                  <HeartHandshake className={styles.bannerAlertaSocialIcon} size={22} />
                  <div className={styles.bannerAlertaSocialContent}>
                    <strong>Seguimiento social requerido — posible derivación H25</strong>
                    <p>
                      El informe técnico final constata {alertaSocialH24.motivos.join(', ')}.
                    </p>
                    <p>
                      Evalúe derivar el incidente a Asistencia Social (DGRD) para el
                      levantamiento de Ficha FIBE, según el procedimiento H25.
                    </p>
                  </div>
                  {onVerIncidente && incidenteIdAlerta && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      icon={<HeartHandshake size={14} />}
                      onClick={() => onVerIncidente(incidenteIdAlerta)}
                    >
                      Ver incidente y derivar (H25)
                    </Button>
                  )}
                </div>
              )}

              {/* Contexto: Incidente o Prevención */}
              <MisionContextoSection
                incidente={misionConTiempoReal.incidente}
                prevencion={misionConTiempoReal.prevencion}
                descripcionMision={misionConTiempoReal.descripcion}
              />

              {/* Unidad y Recursos Asignados */}
              <MisionEquipoSection
                cuadrilla={misionConTiempoReal.cuadrilla}
                patrulla={misionConTiempoReal.patrulla}
              />

              {/* Línea de Tiempo Cronológica de Hitos (HU-23) */}
              <MisionTimeline
                misionId={misionConTiempoReal.id}
                userId={userId}
                onVerEnMapa={onVerEnMapa}
                onUbicarEnMapa={onUbicarEnMapa}
              />

              {/* Reportes de Terreno y Evidencia */}
              <MisionReportesSection
                key={`${misionConTiempoReal.id}-${reporteDestacadoId || 'default'}`}
                reportes={misionConTiempoReal.reportesTerreno || []}
                bitacora={misionConTiempoReal.bitacoraTiempos || []}
                patrulla={misionConTiempoReal.patrulla}
                cuadrilla={misionConTiempoReal.cuadrilla}
                incidente={misionConTiempoReal.incidente}
                reporteDestacadoId={reporteDestacadoId}
                seccionRef={seccionReportesRef}
              />

              {adjuntosDirectos.length > 0 && (
                <section className={styles.seccionBloque} aria-label="Evidencias directas de la misión">
                  <div className={styles.seccionHeader}>
                    <div className={styles.seccionTituloGroup}>
                      <Paperclip size={18} color="var(--color-primary-teal, #1B6F7D)" />
                      <Heading as="h3" variant="h4" color="teal" noMargin>
                        Evidencias de la Misión / Incidente ({adjuntosDirectos.length})
                      </Heading>
                    </div>
                  </div>
                  <div className={styles.seccionBody}>
                    <MisionEvidenciasGallery adjuntos={adjuntosDirectos} />
                  </div>
                </section>
              )}
            </div>

            <footer className={styles.modalFooter}>
              <Button variant="secondary" size="md" onClick={onCerrar}>
                Cerrar Detalle
              </Button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};
