'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  incidentesService,
  obtenerDetalleIncidente,
  type IncidenteDetalle,
  type ReporteEvaluacionTerreno,
  type ResolucionIncidenteData,
} from '@/services/incidentesService';
import { IncidenteResumenSection } from './drawer/IncidenteResumenSection';
import { IncidenteUltimoReporteSection } from './drawer/IncidenteUltimoReporteSection';
import { IncidenteUbicacionSection } from './drawer/IncidenteUbicacionSection';
import { IncidenteInformanteSection } from './drawer/IncidenteInformanteSection';
import { IncidenteMisionesSection } from './drawer/IncidenteMisionesSection';
import { IncidenteRecursosSection } from './drawer/IncidenteRecursosSection';
import { IncidenteBitacoraSection } from './drawer/IncidenteBitacoraSection';
import { IncidenteEvidenciasSection } from './drawer/IncidenteEvidenciasSection';
import { IncidenteContextBanner } from './drawer/IncidenteContextBanner';
import {
  IncidenteFooterNotice,
  IncidenteFooterActions,
  formatearNotaMisionesAbiertas,
} from './drawer/IncidenteActionFooter';
import { evaluarElegibilidadDerivacionSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import { IncidenteVinculacionesSection } from './drawer/IncidenteVinculacionesSection';
import { DetailDrawer } from '@/components/common/drawer';
import { PageTabs, type PageTabItem } from '@/components/common/PageTabs';
import { MisionDetalleModal } from './mision/MisionDetalleModal';
import { ModalAsignarCuadrilla } from './ModalAsignarCuadrilla';
import { ModalResolverIncidente } from './ModalResolverIncidente';
import { AsignarPatrullaModal } from './patrullas/AsignarPatrullaModal';
import ModalDerivarAsistenciaSocial from './ModalDerivarAsistenciaSocial';
import { ModalSolicitarApoyoRecurso } from './apoyo/ModalSolicitarApoyoRecurso';
import { ModalCerrarSolicitudApoyo } from './apoyo/ModalCerrarSolicitudApoyo';
import { listarSolicitudesApoyo } from '@/services/solicitudesApoyoService';
import type { SolicitudApoyoDTO } from '@/types/solicitudApoyo';
import { useOptionalAuth } from '@/context/AuthContext';
import { useOptionalToast } from '@/components/ui/Toast';
import { usePuedeAsignarMision } from '@/hooks/usePuedeAsignarMision';
import {
  usePuedeDerivarCuadrante,
  usePuedeResolverIncidente,
  usePuedeLeerSolicitudesApoyo,
  usePuedeCrearSolicitudApoyo,
  usePuedeGestionarSolicitudesApoyo,
} from '@/hooks/usePermisosMando';
import { usePuedeDerivarAsistenciaSocial } from '@/hooks/usePuedeDerivarAsistenciaSocial';
import { useCatalogos } from '@/hooks/useCatalogos';
import {
  esReporteCierreCuadrilla,
  esReporteVerificacionCierre,
  esSolicitudApoyoCuadrilla,
  formatearEstado,
  formatearFechaHoraDrawer,
  formatearPrioridad,
  formatearTipologia,
  fueTipologiaModificada,
} from '@/lib/utils/estadoUtils';
import {
  obtenerVarianteChipEstadoIncidente,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import Select, { type SelectOption } from '@/components/ui/Select';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import {
  getTrazabilidadEstado,
  setTrazabilidadEstado,
  vincularMisionIncidente,
} from '@/lib/socket/trazabilidadStore';
import {
  esPayloadTrazabilidadValido,
  extraerEstadoInicialNotificacion,
  resolverSiguienteEstadoTrazabilidad,
} from '@/lib/socket/trazabilidadConfig';
import {
  actualizarEstadoMisionTiempoReal,
  registrarHitoMisionTiempoReal,
} from '@/lib/socket/misionesStore';
import {
  normalizarPayloadHitoMision,
  normalizarPayloadMisionActualizada,
  obtenerConfigHito,
} from '@/lib/utils/misionHitos';
import {
  esPayloadAdjuntoCreadoValido,
  type AdjuntoEvidencia,
  type CoordenadaHitoMapa,
  type DespacharCuadrillaResponse,
  type DespacharPatrullaResponseData,
  type DictamenAtencionTerreno,
} from '@/types/misiones';
import type { EstadoIncidente } from '@/services/incidentesService';
import {
  AlertTriangle,
  ChevronUp,
  FileText,
  Hash,
  History,
  Layers,
  LifeBuoy,
  Map as MapIcon,
  RotateCcw,
  Route,
} from 'lucide-react';
import styles from '@/styles/mando.module.css';

type TabIncidenteId = 'resumen' | 'operacion' | 'historial' | 'vinculaciones';

const DynamicPointPreviewMapDrawer = dynamic(
  () => import('@/components/maps/PointPreviewMapInner'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: '220px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F1F5F9',
          color: 'var(--color-text-muted, #5F676E)',
          fontSize: '0.82rem',
          border: '1px solid #CBD5E1',
        }}
      >
        Cargando mapa de cuadrantes...
      </div>
    ),
  }
);

export interface IncidenteDetalleDrawerProps {
  incidenteId: string | null;
  incidenteCodigo?: string | null;
  userId: string;
  onCerrar: () => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  onVerEnMapaHito?: (coordenada: CoordenadaHitoMapa) => void;
  onIncidenteActualizado?: (incidenteId?: string, nuevoEstado?: EstadoIncidente) => void;
  onUbicarEnMapa?: (latitud: number, longitud: number, etiqueta?: string) => void;
  onEventoAtpCambiado?: () => void;
}

export const IncidenteDetalleDrawer: React.FC<IncidenteDetalleDrawerProps> = ({
  incidenteId,
  incidenteCodigo = null,
  userId,
  onCerrar,
  onSelectCuadrilla,
  onVerEnMapaHito,
  onIncidenteActualizado,
  onUbicarEnMapa,
  onEventoAtpCambiado,
}) => {
  const toast = useOptionalToast();
  const auth = useOptionalAuth();

  const [detalle, setDetalle] = useState<IncidenteDetalle | null>(null);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [misionSeleccionadaId, setMisionSeleccionadaId] = useState<string | null>(null);
  const [enfocarReportesMision, setEnfocarReportesMision] = useState<boolean>(false);
  const [reporteDestacadoId, setReporteDestacadoId] = useState<string | null>(null);
  const [modalCuadrillaAbierto, setModalCuadrillaAbierto] = useState<boolean>(false);
  const [modalAsignarPatrullaAbierto, setModalAsignarPatrullaAbierto] = useState<boolean>(false);
  const [modalResolverAbierto, setModalResolverAbierto] = useState<boolean>(false);
  const [modalDerivarSocialAbierto, setModalDerivarSocialAbierto] = useState<boolean>(false);
  const [modalSolicitarApoyoAbierto, setModalSolicitarApoyoAbierto] = useState<boolean>(false);
  const [solicitudApoyoACerrar, setSolicitudApoyoACerrar] = useState<SolicitudApoyoDTO | null>(null);
  const [solicitudesApoyo, setSolicitudesApoyo] = useState<SolicitudApoyoDTO[]>([]);
  const [cargandoApoyos, setCargandoApoyos] = useState<boolean>(false);
  const [derivandoCuadrante, setDerivandoCuadrante] = useState<boolean>(false);
  const [tabActiva, setTabActiva] = useState<TabIncidenteId>('resumen');
  const [mapaDerivarAbierto, setMapaDerivarAbierto] = useState<boolean>(false);
  const [seleccionCuadrante, setSeleccionCuadrante] = useState<{
    incidenteId: string;
    cuadranteId: string;
  } | null>(null);
  const { cuadrantes: cuadrantesCatalogo = [] } = useCatalogos();
  const puedeAsignar = usePuedeAsignarMision();
  const puedeResolverPorPermiso = usePuedeResolverIncidente();
  const puedeDerivarCuadrante = usePuedeDerivarCuadrante();
  const puedeDerivarSocial = usePuedeDerivarAsistenciaSocial();
  const puedeLeerApoyos = usePuedeLeerSolicitudesApoyo();
  const puedeCrearApoyo = usePuedeCrearSolicitudApoyo();
  const puedeGestionarApoyo = usePuedeGestionarSolicitudesApoyo();
  const detalleRef = useRef<IncidenteDetalle | null>(null);
  const solicitudDetalleSeqRef = useRef<number>(0);
  const incidenteIdActualRef = useRef<string | null>(incidenteId);
  const ultimaRecargaPorMisionRef = useRef<number>(0);

  useEffect(() => {
    detalleRef.current = detalle;
  }, [detalle]);

  const cuadranteDerivacionId =
    seleccionCuadrante && detalle && seleccionCuadrante.incidenteId === detalle.id
      ? seleccionCuadrante.cuadranteId
      : (detalle?.cuadrante?.id ?? '');

  const tieneCoordsDerivar = Boolean(
    detalle &&
      typeof detalle.latitud === 'number' &&
      typeof detalle.longitud === 'number' &&
      Number.isFinite(detalle.latitud) &&
      Number.isFinite(detalle.longitud)
  );

  const opcionesCuadranteDerivacion = useMemo<SelectOption[]>(() => {
    return [
      { value: '', label: 'Seleccionar cuadrante...' },
      ...cuadrantesCatalogo.map((c) => ({
        value: c.id,
        label: c.nombre,
        ...(c.id === detalle?.cuadrante?.id
          ? { badges: [{ label: 'Actual', tone: 'info' as const }] }
          : {}),
      })),
    ];
  }, [cuadrantesCatalogo, detalle?.cuadrante?.id]);

  useEffect(() => {
    incidenteIdActualRef.current = incidenteId;
    queueMicrotask(() => {
      setTabActiva('resumen');
    });
    return () => {
      solicitudDetalleSeqRef.current += 1;
    };
  }, [incidenteId]);

  const cargarApoyosIncidente = useCallback(async (targetIncidenteId: string) => {
    if (!puedeLeerApoyos) {
      setSolicitudesApoyo([]);
      return;
    }
    setCargandoApoyos(true);
    try {
      const res = await listarSolicitudesApoyo({ incidenteId: targetIncidenteId, limit: 50 });
      setSolicitudesApoyo(res.data ?? []);
    } catch {
      setSolicitudesApoyo([]);
    } finally {
      setCargandoApoyos(false);
    }
  }, [puedeLeerApoyos]);

  useEffect(() => {
    queueMicrotask(() => {
      if (!incidenteId || !puedeLeerApoyos) {
        setSolicitudesApoyo([]);
        return;
      }
      void cargarApoyosIncidente(incidenteId);
    });
  }, [incidenteId, puedeLeerApoyos, cargarApoyosIncidente]);

  const puedeCrearEventoFibe = Boolean(
    auth &&
      !auth.cargando &&
      auth.estaAutenticado &&
      auth.tienePermiso('asistencia_social:crear')
  );

  // HU-86: el cierre formal exige 'incidentes:kanban' o rol ADMIN/ADMINISTRADOR
  const tienePermisoResolver = auth?.usuario
    ? auth.tienePermiso('incidentes:kanban') ||
      auth.usuario.rolCodigo === 'ADMIN' ||
      auth.usuario.rolCodigo === 'ADMINISTRADOR'
    : puedeResolverPorPermiso;

  // Verificación estricta de permisos RBAC ('misiones:asignar')
  const tienePermisoAsignar = auth?.usuario
    ? auth.tienePermiso('misiones:asignar')
    : puedeAsignar;
  const cargarDetalle = useCallback(
    (silencioso = false) => {
      if (!incidenteId) return;
      const targetId = incidenteId;
      const seq = ++solicitudDetalleSeqRef.current;
      const usarSilencioso = silencioso && detalleRef.current?.id === targetId;

      if (!usarSilencioso) {
        setDetalle(null);
        setCargando(true);
        setError(null);
      }

      obtenerDetalleIncidente(targetId, userId)
        .then((res) => {
          if (
            seq !== solicitudDetalleSeqRef.current ||
            incidenteIdActualRef.current !== targetId
          ) {
            return;
          }
          if (res.exito && res.datos) {
            const incId = res.datos.id;
            const misionesHidratadas = res.datos.misiones.map((m) => {
              vincularMisionIncidente(m.id, incId);
              if (m.trazabilidadNotificacion) {
                setTrazabilidadEstado(m.id, m.trazabilidadNotificacion, incId);
              }
              const consolidado = getTrazabilidadEstado(m.id) ?? m.trazabilidadNotificacion;
              return consolidado ? { ...m, trazabilidadNotificacion: consolidado } : m;
            });
            const detalleActualizado = { ...res.datos, misiones: misionesHidratadas };
            detalleRef.current = detalleActualizado;
            setDetalle(detalleActualizado);
            setError(null);
          } else if (!usarSilencioso) {
            detalleRef.current = null;
            setDetalle(null);
            setError(res.mensaje || 'Error al obtener el detalle del incidente.');
          }
        })
        .catch(() => {
          if (
            seq !== solicitudDetalleSeqRef.current ||
            incidenteIdActualRef.current !== targetId
          ) {
            return;
          }
          if (!usarSilencioso) {
            setDetalle(null);
            setError('Error de comunicación con el servidor al cargar el incidente.');
          }
        })
        .finally(() => {
          if (
            seq !== solicitudDetalleSeqRef.current ||
            incidenteIdActualRef.current !== targetId
          ) {
            return;
          }
          if (!usarSilencioso) {
            setCargando(false);
          }
        });
    },
    [incidenteId, userId]
  );

  useEffect(() => {
    let isMounted = true;

    queueMicrotask(() => {
      if (!isMounted) return;
      if (!incidenteId) {
        setDetalle(null);
        setError(null);
        setModalCuadrillaAbierto(false);
        setModalAsignarPatrullaAbierto(false);
        setModalResolverAbierto(false);
        setModalDerivarSocialAbierto(false);
        return;
      }
      cargarDetalle();
    });

    return () => {
      isMounted = false;
    };
  }, [incidenteId, cargarDetalle]);

  // Cierre por tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        !misionSeleccionadaId &&
        !modalCuadrillaAbierto &&
        !modalAsignarPatrullaAbierto &&
        !modalResolverAbierto
      ) {
        onCerrar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    onCerrar,
    misionSeleccionadaId,
    modalCuadrillaAbierto,
    modalAsignarPatrullaAbierto,
    modalResolverAbierto,
  ]);

  // Misión de verificación previa
  const misionVerificacion = useMemo(() => {
    if (!detalle?.misiones) return null;
    return (
      detalle.misiones.find(
        (m) =>
          m.tipoMision === 'VERIFICACION' &&
          m.estado !== 'CANCELADA' &&
          m.estado !== 'RECHAZADA'
      ) || null
    );
  }, [detalle]);

  // Cierre de faenas de cuadrilla con incidente aún en EN_ATENCION (espera H86)
  const misionCuadrillaCompletada = useMemo(() => {
    if (!detalle || detalle.estado !== 'EN_ATENCION') return null;
    const tieneActiva = detalle.misiones.some(
      (m) =>
        (m.tipoMision === 'ATENCION_CUADRILLA' || Boolean(m.cuadrilla)) &&
        ['PLANIFICADA', 'DESPACHADA', 'EN_CURSO'].includes(m.estado)
    );
    if (tieneActiva) return null;
    return (
      detalle.misiones.find(
        (m) =>
          (m.tipoMision === 'ATENCION_CUADRILLA' || Boolean(m.cuadrilla)) &&
          m.estado === 'COMPLETADA'
      ) || null
    );
  }, [detalle]);

  const tieneCuadrillaActiva = useMemo(() => {
    if (!detalle?.misiones) return false;
    return detalle.misiones.some(
      (m) =>
        (m.tipoMision === 'ATENCION_CUADRILLA' || Boolean(m.cuadrilla)) &&
        ['PLANIFICADA', 'DESPACHADA', 'EN_CURSO', 'EN_PROCESO'].includes(m.estado)
    );
  }, [detalle]);

  // 1. Visibilidad: Mostrar acción táctica de despacho en EN_ATENCION (siempre) o VERIFICANDO con evaluación completada
  const puedeDespacharCuadrilla = useMemo(() => {
    if (!tienePermisoAsignar || !detalle) return false;
    if (detalle.estado === 'EN_ATENCION') return true;
    return (
      detalle.estado === 'VERIFICANDO' &&
      misionVerificacion?.estado === 'COMPLETADA' &&
      !tieneCuadrillaActiva
    );
  }, [tienePermisoAsignar, detalle, misionVerificacion, tieneCuadrillaActiva]);

  const ultimoReporteCuadrilla = useMemo(() => {
    if (!detalle?.reportesEvaluacionTerreno) return null;
    return (
      detalle.reportesEvaluacionTerreno.find((r) => esReporteCierreCuadrilla(r)) || null
    );
  }, [detalle]);

  const mostrarBannerFaenasCompletadas = Boolean(
    detalle &&
    detalle.estado === 'EN_ATENCION' &&
    (misionCuadrillaCompletada || ultimoReporteCuadrilla) &&
    !detalle.misiones.some(
      (m) =>
        (m.tipoMision === 'ATENCION_CUADRILLA' || Boolean(m.cuadrilla)) &&
        ['PLANIFICADA', 'DESPACHADA', 'EN_CURSO'].includes(m.estado)
    )
  );

  // HU-86: misiones tácticas que impiden la resolución formal
  const misionesAbiertasDetalle = useMemo(() => {
    if (!detalle?.misiones) return [];
    return detalle.misiones.filter((mision) => {
      const estado = String(mision.estado).toUpperCase();
      return estado !== 'COMPLETADA' && estado !== 'CANCELADA' && estado !== 'RECHAZADA';
    });
  }, [detalle]);

  const sinMisionesTacticas = Boolean(
    detalle &&
    detalle.estado === 'EN_ATENCION' &&
    tienePermisoResolver &&
    detalle.misiones.length === 0
  );

  const mostrarAccionResolver = Boolean(
    detalle &&
    detalle.estado === 'EN_ATENCION' &&
    tienePermisoResolver &&
    detalle.misiones.length > 0
  );

  const puedeResolverIncidente = Boolean(
    mostrarAccionResolver && misionesAbiertasDetalle.length === 0
  );

  const handleResolucionExitosa = (data: ResolucionIncidenteData) => {
    setDetalle((prev) =>
      prev && prev.id === data.id
        ? {
            ...prev,
            estado: 'RESUELTO',
            fechaCierre: data.fechaCierre,
            actualizadoEn: data.actualizadoEn,
          }
        : prev
    );
    setModalResolverAbierto(false);
    onIncidenteActualizado?.(data.id, 'RESUELTO');
  };

  const handleResolucionConflicto = () => {
    void cargarDetalle(true);
    onIncidenteActualizado?.();
  };

  const handleDespachoExitoso = (resultado: DespacharCuadrillaResponse['data']) => {
    vincularMisionIncidente(resultado.mision.id, resultado.incidente.id);
    const detallesDespacho: Array<{ label: string; value: string }> = [
      { label: 'Cuadrilla', value: resultado.cuadrilla.nombre },
      { label: 'Misión', value: resultado.mision.codigo },
    ];
    if (resultado.patrullaLiberada) {
      detallesDespacho.push({
        label: 'Patrulla liberada',
        value: `${resultado.patrullaLiberada.nombre} (Disponible)`,
      });
    }
    toast?.showSuccess(
      resultado.patrullaLiberada
        ? `Cuadrilla "${resultado.cuadrilla.nombre}" despachada al incidente ${resultado.incidente.codigo}. Patrulla ${resultado.patrullaLiberada.nombre} liberada.`
        : `Cuadrilla "${resultado.cuadrilla.nombre}" despachada exitosamente al incidente ${resultado.incidente.codigo}.`,
      'Despacho Táctico Confirmado',
      {
        icon: 'cuadrilla',
        codeBadge: resultado.incidente.codigo,
        dedupKey: `despacho-cuadrilla:${resultado.incidente.id}:${resultado.cuadrilla.id}`,
        details: detallesDespacho,
      }
    );
    const estadoInicialCuadrilla = extraerEstadoInicialNotificacion(resultado);
    setTrazabilidadEstado(
      resultado.mision.id,
      estadoInicialCuadrilla,
      resultado.incidente.id,
      { tipoUnidad: 'CUADRILLA', reemplazarMisionActiva: true }
    );

    setDetalle((prev) =>
      prev
        ? {
            ...prev,
            apoyoSolicitado: false,
            requiereCuadrillaAdicional: false,
            detalleApoyoRequerido: null,
          }
        : prev
    );
    setModalCuadrillaAbierto(false);
    cargarDetalle();
    onIncidenteActualizado?.(
      resultado.incidente.id,
      resultado.incidente.estado as EstadoIncidente
    );
  };

  // Sincronización en tiempo real ante reclasificación, trazabilidad o cambios mientras el drawer está abierto
  useEffect(() => {
    if (!incidenteId) return;

    const socket = getSocket();

    if (!socket.connected && typeof socket.connect === 'function') {
      socket.connect();
    }
    const desuscribirSalas = suscribirSalasSocket(socket, [
      { sala: 'encargado' },
      { sala: 'sala:encargados' },
    ]);

    const handleActualizadoSocket = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const rawDatos = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const id =
        typeof rawDatos?.id === 'string'
          ? rawDatos.id
          : typeof rawDatos?.incidenteId === 'string'
            ? rawDatos.incidenteId
            : undefined;

      if (id === incidenteId) {
        setDetalle((prev) => {
          if (!prev) return prev;
          const nuevoTipo =
            typeof rawDatos?.tipoAfectacion === 'string'
              ? rawDatos.tipoAfectacion
              : prev.tipoAfectacion;
          const nuevaPrioridad =
            typeof rawDatos?.prioridad === 'string'
              ? (rawDatos.prioridad as IncidenteDetalle['prioridad'])
              : prev.prioridad;
          const nuevoEstado =
            typeof rawDatos?.nuevoEstado === 'string'
              ? (rawDatos.nuevoEstado as IncidenteDetalle['estado'])
              : typeof rawDatos?.estado === 'string'
                ? (rawDatos.estado as IncidenteDetalle['estado'])
                : prev.estado;
          const justificacionPrioridad =
            rawDatos?.justificacionPrioridad === null
              ? null
              : typeof rawDatos?.justificacionPrioridad === 'string'
                ? rawDatos.justificacionPrioridad
                : prev.justificacionPrioridad;
          const prioridadSugerida =
            rawDatos?.prioridadSugerida === null
              ? null
              : typeof rawDatos?.prioridadSugerida === 'string'
                ? (rawDatos.prioridadSugerida as IncidenteDetalle['prioridadSugerida'])
                : prev.prioridadSugerida;
          const reporteEntrante =
            rawDatos?.reporteTerreno && typeof rawDatos.reporteTerreno === 'object'
              ? (rawDatos.reporteTerreno as ReporteEvaluacionTerreno)
              : null;
          const justificacion =
            !reporteEntrante && typeof rawDatos?.justificacion === 'string'
              ? rawDatos.justificacion
              : prev.justificacionReclasificacion;
          const huboCambioPrioridad = Boolean(
            (rawDatos?.prioridad && rawDatos.prioridad !== prev.prioridad) ||
            (prioridadSugerida && nuevaPrioridad !== prioridadSugerida)
          );

          let nuevosReportes = prev.reportesEvaluacionTerreno || [];
          let nuevoUltimoReporte = prev.ultimoReporte;
          let esCierreVerificacion = nuevoEstado === 'NO_ABORDABLE';
          let esCierreCuadrilla = false;
          if (reporteEntrante) {
            if (esReporteCierreCuadrilla(reporteEntrante)) {
              esCierreCuadrilla = true;
            } else if (esReporteVerificacionCierre(reporteEntrante)) {
              esCierreVerificacion = true;
            }
            const yaExiste = nuevosReportes.some((r) => r.id === reporteEntrante.id);
            nuevosReportes = yaExiste
              ? nuevosReportes.map((r) => (r.id === reporteEntrante.id ? reporteEntrante : r))
              : [reporteEntrante, ...nuevosReportes];
            const misionRef = prev.misiones.find((m) => m.id === reporteEntrante.misionId);
            nuevoUltimoReporte = {
              origen: 'REPORTE_TERRENO',
              reporteId: reporteEntrante.id,
              misionId: reporteEntrante.misionId,
              misionCodigo: misionRef?.codigo || prev.ultimoReporte?.misionCodigo || '',
              evaluadorNombre: reporteEntrante.evaluador.nombre,
              creadoEn: reporteEntrante.creadoEn,
              resumen:
                reporteEntrante.accionesRealizadas ||
                reporteEntrante.observaciones ||
                reporteEntrante.resumenTecnico,
              prioridadAsignada: reporteEntrante.prioridadAsignada,
              versionReporte: reporteEntrante.versionReporte,
              esRectificacion: reporteEntrante.esRectificacion,
              tipoReporte: reporteEntrante.tipoReporte,
              dictamen: reporteEntrante.dictamen,
              motivoNoAbordable: reporteEntrante.motivoNoAbordable,
              estadoTerreno: reporteEntrante.estadoTerreno,
              requiereAsistenciaSocial: reporteEntrante.requiereAsistenciaSocial,
              personasAfectadas: reporteEntrante.personasAfectadas,
              personasAfectadasPrevias: reporteEntrante.personasAfectadasPrevias,
              personasAfectadasModificadas: reporteEntrante.personasAfectadasModificadas,
            };
          }

          const dictamenEntrante =
            typeof rawDatos?.dictamen === 'string'
              ? (rawDatos.dictamen as DictamenAtencionTerreno)
              : (reporteEntrante?.dictamen as DictamenAtencionTerreno | undefined) ??
              prev.dictamenTerreno;

          const motivoNoAbordableEntrante =
            typeof rawDatos?.motivoNoAbordable === 'string'
              ? rawDatos.motivoNoAbordable
              : typeof rawDatos?.motivo_no_abordable === 'string'
                ? rawDatos.motivo_no_abordable
                : reporteEntrante?.motivoNoAbordable ?? prev.motivoNoAbordable;

          const fechaCierreEntrante =
            typeof rawDatos?.fechaCierre === 'string'
              ? rawDatos.fechaCierre
              : typeof rawDatos?.fecha_cierre === 'string'
                ? rawDatos.fecha_cierre
                : prev.fechaCierre;

          const estadoFinal =
            esCierreCuadrilla && nuevoEstado === 'RESUELTO'
              ? prev.estado
              : nuevoEstado;

          const esApoyoCuadrillaEntrante = esSolicitudApoyoCuadrilla(reporteEntrante);

          return {
            ...prev,
            tipoAfectacion: nuevoTipo,
            misiones: prev.misiones.map((m) => {
              if (esCierreCuadrilla && m.tipoMision === 'ATENCION_CUADRILLA') {
                const coincide =
                  (reporteEntrante?.misionId && m.id === reporteEntrante.misionId) ||
                  ['PLANIFICADA', 'DESPACHADA', 'EN_CURSO'].includes(m.estado);
                if (coincide) {
                  return {
                    ...m,
                    estado: 'COMPLETADA',
                    fechaCierre:
                      fechaCierreEntrante || m.fechaCierre || new Date().toISOString(),
                    cuadrilla: m.cuadrilla
                      ? { ...m.cuadrilla, estado: 'DISPONIBLE' }
                      : m.cuadrilla,
                  };
                }
              }
              if (m.tipoMision === 'VERIFICACION') {
                const tituloAct =
                  nuevoTipo && prev.codigo
                    ? `Verificación: ${nuevoTipo} - ${prev.codigo}`
                    : m.titulo;
                const esMisionCerradaAhora =
                  esCierreVerificacion &&
                  (reporteEntrante?.misionId
                    ? m.id === reporteEntrante.misionId
                    : ['PLANIFICADA', 'DESPACHADA', 'EN_CURSO'].includes(m.estado));
                if (esMisionCerradaAhora) {
                  return {
                    ...m,
                    titulo: tituloAct,
                    estado: 'COMPLETADA',
                    fechaCierre: fechaCierreEntrante || m.fechaCierre || new Date().toISOString(),
                    patrulla: m.patrulla
                      ? { ...m.patrulla, estado: 'DISPONIBLE' }
                      : null,
                  };
                }
                return { ...m, titulo: tituloAct };
              }
              return m;
            }),
            prioridad: nuevaPrioridad,
            prioridadSugerida,
            justificacionPrioridad,
            requiereAsistenciaSocial:
              typeof rawDatos?.requiereAsistenciaSocial === 'boolean'
                ? rawDatos.requiereAsistenciaSocial
                : reporteEntrante?.requiereAsistenciaSocial !== undefined
                  ? reporteEntrante.requiereAsistenciaSocial
                  : prev.requiereAsistenciaSocial,
            verificado:
              typeof rawDatos?.verificado === 'boolean'
                ? rawDatos.verificado
                : esCierreVerificacion
                  ? true
                  : prev.verificado,
            faenasCuadrillaCompletadas:
              typeof rawDatos?.faenasCuadrillaCompletadas === 'boolean'
                ? rawDatos.faenasCuadrillaCompletadas
                : esCierreCuadrilla
                  ? true
                  : prev.faenasCuadrillaCompletadas,
            apoyoSolicitado:
              typeof rawDatos?.apoyoSolicitado === 'boolean'
                ? rawDatos.apoyoSolicitado
                : esApoyoCuadrillaEntrante
                  ? true
                  : prev.apoyoSolicitado,
            requiereCuadrillaAdicional:
              rawDatos?.apoyoSolicitado === false
                ? false
                : typeof rawDatos?.requiereCuadrillaAdicional === 'boolean'
                  ? rawDatos.requiereCuadrillaAdicional
                  : typeof rawDatos?.requiere_cuadrilla_adicional === 'boolean'
                    ? rawDatos.requiere_cuadrilla_adicional
                    : esApoyoCuadrillaEntrante &&
                        reporteEntrante?.requiereCuadrillaAdicional !== undefined
                      ? Boolean(reporteEntrante.requiereCuadrillaAdicional) ||
                        Boolean(prev.requiereCuadrillaAdicional)
                      : prev.requiereCuadrillaAdicional,
            detalleApoyoRequerido:
              rawDatos?.apoyoSolicitado === false
                ? null
                : typeof rawDatos?.detalleApoyoRequerido === 'string'
                  ? rawDatos.detalleApoyoRequerido
                  : esApoyoCuadrillaEntrante &&
                      reporteEntrante?.detalleApoyoRequerido !== undefined
                    ? reporteEntrante.detalleApoyoRequerido
                    : prev.detalleApoyoRequerido,
            estadoTerrenoFinal: esCierreCuadrilla
              ? reporteEntrante?.estadoTerreno ?? prev.estadoTerrenoFinal
              : prev.estadoTerrenoFinal,
            horasHombreRegistradas: esCierreCuadrilla
              ? reporteEntrante?.horasHombre ?? prev.horasHombreRegistradas
              : prev.horasHombreRegistradas,
            dictamenTerreno: dictamenEntrante,
            motivoNoAbordable: motivoNoAbordableEntrante,
            fechaCierre: esCierreCuadrilla ? prev.fechaCierre : fechaCierreEntrante,
            estado: estadoFinal,
            tipoIncidenteId:
              typeof rawDatos?.tipoIncidenteId === 'string'
                ? rawDatos.tipoIncidenteId
                : prev.tipoIncidenteId,
            reportesEvaluacionTerreno: nuevosReportes,
            ultimoReporte: nuevoUltimoReporte,
            reclasificadoEnTerreno: Boolean(
              fueTipologiaModificada(prev.tipoAfectacion, nuevoTipo) ||
              prev.reclasificadoEnTerreno
            ),
            justificacionReclasificacion: justificacion,
            cambioPrioridadMotivo: huboCambioPrioridad
              ? justificacionPrioridad ||
              justificacion ||
              'Ajustada tras verificación presencial en terreno'
              : prev.cambioPrioridadMotivo,
            actualizadoEn:
              typeof rawDatos?.actualizadoEn === 'string'
                ? rawDatos.actualizadoEn
                : new Date().toISOString(),
          };
        });

        const estadoEntrante =
          typeof rawDatos?.nuevoEstado === 'string'
            ? rawDatos.nuevoEstado
            : typeof rawDatos?.estado === 'string'
              ? rawDatos.estado
              : undefined;
        const tieneReporteEntrante = Boolean(
          rawDatos?.reporteTerreno && typeof rawDatos.reporteTerreno === 'object'
        );
        if (
          estadoEntrante === 'EN_ATENCION' &&
          !tieneReporteEntrante &&
          Date.now() - ultimaRecargaPorMisionRef.current > 100
        ) {
          ultimaRecargaPorMisionRef.current = Date.now();
          void cargarDetalle(true);
        }
      }
    };

    const handleTrazabilidad = (payload: unknown) => {
      if (!esPayloadTrazabilidadValido(payload)) return;

      const detalleActual = detalleRef.current;
      if (!detalleActual || detalleActual.id !== incidenteId) return;

      const perteneceAlIncidente = detalleActual.misiones.some(
        (m) => m.id === payload.misionId
      );
      if (!perteneceAlIncidente) return;

      const tipoUnidadEvento =
        payload.tipoUnidad ??
        (payload.cuadrillaId
          ? 'CUADRILLA'
          : payload.patrullaId
            ? 'PATRULLA'
            : undefined);
      setTrazabilidadEstado(payload.misionId, payload.estado, incidenteId, {
        tipoUnidad: tipoUnidadEvento,
        reemplazarMisionActiva: true,
      });
      setDetalle((prev) => {
        if (!prev || prev.id !== incidenteId) return prev;
        let cambio = false;
        const misionesActualizadas = prev.misiones.map((m) => {
          if (m.id !== payload.misionId) return m;
          const siguiente = resolverSiguienteEstadoTrazabilidad(
            m.trazabilidadNotificacion,
            payload.estado
          );
          if (!siguiente) return m;
          cambio = true;
          return { ...m, trazabilidadNotificacion: siguiente };
        });
        return cambio ? { ...prev, misiones: misionesActualizadas } : prev;
      });
    };

    let refrescoTimer: ReturnType<typeof setTimeout> | null = null;

    const handleMisionActualizada = (raw: unknown) => {
      const normalized = normalizarPayloadMisionActualizada(raw);
      if (!normalized) return;

      actualizarEstadoMisionTiempoReal(normalized);

      const detalleActual = detalleRef.current;
      const perteneceAlIncidente =
        normalized.incidenteId === incidenteId ||
        Boolean(
          detalleActual?.id === incidenteId &&
            detalleActual.misiones.some((m) => m.id === normalized.misionId)
        );
      if (!perteneceAlIncidente) return;

      setDetalle((prev) => {
        if (!prev || prev.id !== incidenteId) return prev;
        let huboCambio = false;
        const misionesActualizadas = prev.misiones.map((m) => {
          if (m.id !== normalized.misionId) return m;
          huboCambio = true;
          const esEnCurso = normalized.estado === 'EN_CURSO' || normalized.estado === 'EN_PROCESO';
          return {
            ...m,
            estado: normalized.estado as typeof m.estado,
            fechaInicio: normalized.fechaInicio ?? m.fechaInicio,
            cuadrilla:
              m.cuadrilla && esEnCurso
                ? { ...m.cuadrilla, estado: 'EN_MISION' }
                : m.cuadrilla,
          };
        });
        if (!huboCambio) return prev;
        const esCuadrillaEnCurso =
          (Boolean(normalized.cuadrillaId) || normalized.tipoMision === 'ATENCION_CUADRILLA') &&
          (normalized.estado === 'EN_CURSO' || normalized.estado === 'EN_PROCESO');
        return {
          ...prev,
          estado: esCuadrillaEnCurso ? 'EN_ATENCION' : prev.estado,
          misiones: misionesActualizadas,
        };
      });

      if (normalized.estado === 'EN_CURSO' || normalized.estado === 'EN_PROCESO') {
        if (refrescoTimer) {
          clearTimeout(refrescoTimer);
          refrescoTimer = null;
        }
        ultimaRecargaPorMisionRef.current = Date.now();
        void cargarDetalle(true);
        return;
      }

      if (refrescoTimer) {
        clearTimeout(refrescoTimer);
      }
      refrescoTimer = setTimeout(() => {
        refrescoTimer = null;
        cargarDetalle(true);
      }, 80);
    };

    const handleNuevaMisionIncidente = (raw: unknown) => {
      const p = raw as Record<string, unknown> | null | undefined;
      const datos = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const incId =
        typeof datos?.incidenteId === 'string'
          ? datos.incidenteId
          : typeof datos?.incidente_id === 'string'
            ? datos.incidente_id
            : undefined;
      const misionId =
        typeof datos?.misionId === 'string'
          ? datos.misionId
          : typeof datos?.id === 'string'
            ? datos.id
            : undefined;
      const pertenece =
        incId === incidenteId ||
        Boolean(misionId && detalleRef.current?.misiones.some((m) => m.id === misionId));
      if (!pertenece) return;
      if (refrescoTimer) clearTimeout(refrescoTimer);
      refrescoTimer = setTimeout(() => {
        refrescoTimer = null;
        void cargarDetalle(true);
      }, 80);
    };

    const handleMisionHito = (raw: unknown) => {
      const normalized = normalizarPayloadHitoMision(raw);
      if (!normalized) return;

      registrarHitoMisionTiempoReal(normalized);

      const detalleActual = detalleRef.current;
      if (!detalleActual || detalleActual.id !== incidenteId) return;
      const perteneceAlIncidente = detalleActual.misiones.some(
        (m) => m.id === normalized.misionId
      );
      if (!perteneceAlIncidente) return;

      const hitoConfig = obtenerConfigHito(normalized.hito);
      if (!normalized.nuevoEstadoMision && !hitoConfig.esLlegadaTerreno) return;

      setDetalle((prev) => {
        if (!prev || prev.id !== incidenteId) return prev;
        const misionTarget = prev.misiones.find((m) => m.id === normalized.misionId);
        const esMisionCuadrilla = Boolean(
          misionTarget &&
            (misionTarget.tipoMision === 'ATENCION_CUADRILLA' || Boolean(misionTarget.cuadrilla))
        );
        const nuevoEstadoMision =
          normalized.nuevoEstadoMision ||
          (hitoConfig.esLlegadaTerreno ? 'EN_CURSO' : undefined);
        const transicionaAEnAtencion =
          esMisionCuadrilla &&
          (hitoConfig.esLlegadaTerreno ||
            nuevoEstadoMision === 'EN_CURSO' ||
            nuevoEstadoMision === 'EN_PROCESO') &&
          (prev.estado === 'VERIFICANDO' || prev.estado === 'REPORTADO');

        return {
          ...prev,
          estado: transicionaAEnAtencion ? 'EN_ATENCION' : prev.estado,
          misiones: prev.misiones.map((m) =>
            m.id === normalized.misionId
              ? {
                  ...m,
                  estado: (nuevoEstadoMision ?? m.estado) as typeof m.estado,
                  fechaInicio:
                    m.fechaInicio ??
                    (hitoConfig.esLlegadaTerreno || hitoConfig.esAceptacion
                      ? normalized.registradoEn
                      : m.fechaInicio),
                  cuadrilla:
                    m.cuadrilla &&
                    (nuevoEstadoMision === 'EN_CURSO' || nuevoEstadoMision === 'EN_PROCESO')
                      ? { ...m.cuadrilla, estado: 'EN_MISION' }
                      : m.cuadrilla,
                }
              : m
          ),
        };
      });
    };

    const handleMisionRechazada = (payload: unknown) => {
      const p = payload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const incId = typeof raw?.incidenteId === 'string' ? raw.incidenteId : undefined;
      if (incId === incidenteId) {
        if (refrescoTimer) {
          clearTimeout(refrescoTimer);
        }
        refrescoTimer = setTimeout(() => {
          refrescoTimer = null;
          cargarDetalle(true);
        }, 80);
      }
    };

    const handleAdjuntoCreado = (rawPayload: unknown) => {
      const p = rawPayload as Record<string, unknown> | null | undefined;
      const candidato = (p?.datos || p?.data || rawPayload) as unknown;
      if (!esPayloadAdjuntoCreadoValido(candidato)) return;

      const coincideIncidente = candidato.incidenteId === incidenteId;
      const coincideReporte =
        Boolean(candidato.reporteTerrenoId) &&
        Boolean(
          detalleRef.current?.reportesEvaluacionTerreno?.some(
            (r) => r.id === candidato.reporteTerrenoId
          )
        );

      if (coincideIncidente) {
        const nuevoAdjunto: AdjuntoEvidencia = {
          id: candidato.id,
          nombreArchivo: candidato.nombreArchivo,
          url: candidato.url,
          tipoMime: candidato.tipoMime,
          tamanoBytes: candidato.tamanoBytes,
          creadoEn: candidato.creadoEn,
        };

        setDetalle((prev) => {
          if (!prev || prev.id !== incidenteId) return prev;
          const actuales = prev.adjuntos ?? [];
          if (actuales.some((item) => item.id === nuevoAdjunto.id)) {
            return prev;
          }
          return {
            ...prev,
            adjuntos: [nuevoAdjunto, ...actuales],
          };
        });

        void cargarDetalle(true);
      } else if (coincideReporte) {
        void cargarDetalle(true);
      }
    };

    const handleAsistenciaSocialEvento = (rawPayload: unknown) => {
      const p = rawPayload as Record<string, unknown> | null | undefined;
      const nested = (p?.evento || p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      const incId =
        typeof nested?.incidenteId === 'string'
          ? nested.incidenteId
          : typeof nested?.incidente_id === 'string'
            ? nested.incidente_id
            : typeof p?.incidenteId === 'string'
              ? p.incidenteId
              : typeof p?.incidente_id === 'string'
                ? p.incidente_id
                : undefined;
      if (incId === incidenteId) {
        cargarDetalle();
      }
    };

    const handleMisionApoyoSolicitado = (rawPayload: unknown) => {
      const p = rawPayload as Record<string, unknown> | null | undefined;
      const raw = (p?.datos || p?.data || p) as Record<string, unknown> | null | undefined;
      if (!raw || typeof raw !== 'object') return;
      const incId =
        typeof raw.incidenteId === 'string'
          ? raw.incidenteId
          : typeof raw.incidente_id === 'string'
            ? raw.incidente_id
            : undefined;
      const misId =
        typeof raw.misionId === 'string'
          ? raw.misionId
          : typeof raw.mision_id === 'string'
            ? raw.mision_id
            : undefined;

      const pertenece =
        incId === incidenteId ||
        Boolean(misId && detalleRef.current?.misiones.some((m) => m.id === misId));
      if (!pertenece) return;

      const detalleApoyo =
        typeof raw.detalleApoyoRequerido === 'string'
          ? raw.detalleApoyoRequerido
          : typeof raw.detalle_apoyo_requerido === 'string'
            ? raw.detalle_apoyo_requerido
            : null;
      const requiereApoyo =
        typeof raw.requiereApoyoAdicional === 'boolean'
          ? raw.requiereApoyoAdicional
          : typeof raw.requiere_apoyo_adicional === 'boolean'
            ? raw.requiere_apoyo_adicional
            : true;
      const requiereCuadrillaAdicional =
        requiereApoyo === false
          ? false
          : typeof raw.requiereCuadrillaAdicional === 'boolean'
            ? raw.requiereCuadrillaAdicional
            : typeof raw.requiere_cuadrilla_adicional === 'boolean'
              ? raw.requiere_cuadrilla_adicional
              : false;

      setDetalle((prev) => {
        if (!prev || prev.id !== incidenteId) return prev;
        return {
          ...prev,
          apoyoSolicitado: Boolean(requiereApoyo),
          requiereCuadrillaAdicional,
          detalleApoyoRequerido: Boolean(requiereApoyo)
            ? detalleApoyo ?? prev.detalleApoyoRequerido ?? null
            : null,
        };
      });

      cargarDetalle(true);
    };

    socket.on('incidente:actualizado', handleActualizadoSocket);
    socket.on('notificacion:trazabilidad_actualizada', handleTrazabilidad);
    socket.on('mision:actualizada', handleMisionActualizada);
    socket.on('mision:creada', handleNuevaMisionIncidente);
    socket.on('mision:asignada', handleNuevaMisionIncidente);
    socket.on('mision:hito_registrado', handleMisionHito);
    socket.on('mision:rechazada', handleMisionRechazada);
    socket.on('adjunto:creado', handleAdjuntoCreado);
    socket.on('mision:apoyo_solicitado', handleMisionApoyoSolicitado);
    socket.on('asistencia_social:creada', handleAsistenciaSocialEvento);
    socket.on('asistencia_social:actualizada', handleAsistenciaSocialEvento);

    return () => {
      if (refrescoTimer) {
        clearTimeout(refrescoTimer);
      }
      desuscribirSalas();
      socket.off('incidente:actualizado', handleActualizadoSocket);
      socket.off('notificacion:trazabilidad_actualizada', handleTrazabilidad);
      socket.off('mision:actualizada', handleMisionActualizada);
      socket.off('mision:creada', handleNuevaMisionIncidente);
      socket.off('mision:asignada', handleNuevaMisionIncidente);
      socket.off('mision:hito_registrado', handleMisionHito);
      socket.off('mision:rechazada', handleMisionRechazada);
      socket.off('adjunto:creado', handleAdjuntoCreado);
      socket.off('mision:apoyo_solicitado', handleMisionApoyoSolicitado);
      socket.off('asistencia_social:creada', handleAsistenciaSocialEvento);
      socket.off('asistencia_social:actualizada', handleAsistenciaSocialEvento);
    };
  }, [incidenteId, cargarDetalle]);

  const handleAsignacionExitosa = (data: DespacharPatrullaResponseData) => {
    const estadoInicial = extraerEstadoInicialNotificacion(data);
    setTrazabilidadEstado(data.mision.id, estadoInicial, data.incidente.id, {
      tipoUnidad: 'PATRULLA',
      reemplazarMisionActiva: true,
    });

    setDetalle((prev) => {
      if (!prev) return prev;
      const nuevaMision = {
        id: data.mision.id,
        codigo: data.mision.codigo,
        titulo: data.mision.titulo,
        descripcion: null,
        tipoMision: data.mision.tipoMision,
        estado: data.mision.estado,
        prioridad: prev.prioridad,
        justificacionRechazo: null,
        patrulla: {
          id: data.patrulla.id,
          nombre: data.patrulla.nombre,
          estado: data.patrulla.estado,
        },
        cuadrilla: null,
        trazabilidadNotificacion: estadoInicial,
        fechaInicio: null,
        fechaCierre: null,
        creadoEn: new Date().toISOString(),
      };
      return {
        ...prev,
        estado: 'REPORTADO',
        misiones: [nuevaMision, ...prev.misiones],
      };
    });

    // Mantener en estado REPORTADO hasta que la patrulla acepte en terreno
    onIncidenteActualizado?.(data.incidente.id, 'REPORTADO');
  };

  const adjuntosConsolidados = useMemo<AdjuntoEvidencia[]>(() => {
    if (!detalle) return [];
    const directos = detalle.adjuntos ?? [];
    const deReportes = (detalle.reportesEvaluacionTerreno ?? []).flatMap(
      (rep) => rep.adjuntos ?? []
    );
    const mapa = new Map<string, AdjuntoEvidencia>();
    for (const item of [...directos, ...deReportes]) {
      if (item?.id && !mapa.has(item.id)) {
        mapa.set(item.id, item);
      }
    }
    return Array.from(mapa.values());
  }, [detalle]);

  if (!incidenteId) return null;

  const misionUnidadActiva =
    detalle?.misiones.find(
      (m) =>
        (Boolean(m.cuadrilla) || Boolean(m.patrulla)) &&
        ['PLANIFICADA', 'DESPACHADA', 'EN_CURSO'].includes(m.estado)
    ) ?? null;
  const tipoUnidadActivaResumen = misionUnidadActiva?.cuadrilla
    ? 'CUADRILLA'
    : misionUnidadActiva?.patrulla
      ? 'PATRULLA'
      : null;
  const tieneMisionDespachada = Boolean(
    detalle?.misiones?.some((m) => m.estado === 'DESPACHADA' || m.estado === 'PLANIFICADA')
  );
  const tieneEventoSocialActivo = Boolean(
    detalle?.eventoAsistenciaSocial &&
      detalle.eventoAsistenciaSocial.estado !== 'DESCARTADO'
  );
  const identificadorMostrado =
    detalle?.codigo ||
    incidenteCodigo ||
    (incidenteId ? `ID: ${incidenteId.slice(0, 8)}` : 'Cargando caso...');

  const cuadranteSubtitulo = detalle?.cuadrante
    ? obtenerNombreCuadrante(detalle.cuadrante.nombre || detalle.cuadrante.id, 'Sin cuadrante')
    : 'Sin cuadrante';

  const subtituloHeader = detalle
    ? `${formatearTipologia(detalle.tipoAfectacion)} · ${cuadranteSubtitulo} · Ingreso: ${formatearFechaHoraDrawer(detalle.creadoEn)}`
    : undefined;

  const tieneRechazoPendiente = Boolean(
    detalle &&
      (detalle.estado === 'VERIFICANDO' || detalle.estado === 'REPORTADO') &&
      !tieneCuadrillaActiva &&
      detalle.misiones.some(
        (m) =>
          m.estado === 'RECHAZADA' &&
          (m.tipoMision === 'ATENCION_CUADRILLA' || Boolean(m.cuadrilla))
      )
  );

  const totalVinculos =
    (detalle?.eventoAtpId ? 1 : 0) + (tieneEventoSocialActivo ? 1 : 0);
  const fIBEpendiente = Boolean(
    detalle?.requiereAsistenciaSocial && !tieneEventoSocialActivo
  );

  const tabsIncidente: ReadonlyArray<PageTabItem<TabIncidenteId>> = [
    {
      id: 'resumen',
      label: 'Resumen',
      icon: <FileText size={14} />,
    },
    {
      id: 'operacion',
      label: 'Operación',
      icon: <Route size={14} />,
      badge: detalle?.misiones.length ?? 0,
      hasError: Boolean(detalle?.apoyoSolicitado) || tieneRechazoPendiente,
      errorAriaLabel: 'Requiere atención operativa',
    },
    {
      id: 'historial',
      label: 'Historial',
      icon: <History size={14} />,
      badge: adjuntosConsolidados.length + (detalle?.bitacoraHitos?.length ?? 0),
    },
    {
      id: 'vinculaciones',
      label: 'Vinculaciones',
      icon: <Layers size={14} />,
      badge: totalVinculos,
      hasError: fIBEpendiente,
      errorAriaLabel: 'Derivación FIBE pendiente',
    },
  ];

  const hayModalAbierto = Boolean(
    misionSeleccionadaId ||
      modalCuadrillaAbierto ||
      modalAsignarPatrullaAbierto ||
      modalResolverAbierto ||
      modalDerivarSocialAbierto
  );

  const handleDerivarCuadrante = async () => {
    const destinoId = cuadranteDerivacionId || detalle?.cuadrante?.id;
    if (!detalle || !destinoId) return;
    setDerivandoCuadrante(true);
    const res = await incidentesService.derivarCuadrante(
      detalle.id,
      destinoId
    );
    setDerivandoCuadrante(false);
    if (res.exito) {
      toast?.showSuccess(res.mensaje, 'Derivación a Cuadrante');
      cargarDetalle(true);
      onIncidenteActualizado?.(detalle.id, 'DERIVADO_CUADRANTE');
    } else {
      toast?.showError(res.mensaje, 'Error al derivar');
    }
  };

  const mostrarDerivarCuadrante = Boolean(
    detalle && detalle.estado === 'REPORTADO' && puedeDerivarCuadrante
  );

  const mostrarFooterNotice = Boolean(
    detalle &&
      !cargando &&
      (mostrarDerivarCuadrante ||
        (detalle.estado === 'RESUELTO' &&
          (() => {
            const e = evaluarElegibilidadDerivacionSocial(detalle);
            return (
              (e.yaDerivado && Boolean(e.eventoSocial)) ||
              (e.tieneEventoPendiente && Boolean(e.eventoSocial) && puedeDerivarSocial) ||
              (e.elegible && puedeDerivarSocial)
            );
          })()) ||
        (detalle.estado !== 'RESUELTO' &&
          detalle.estado !== 'NO_ABORDABLE' &&
          (Boolean(detalle.apoyoSolicitado) ||
            mostrarBannerFaenasCompletadas ||
            sinMisionesTacticas)))
  );

  const mostrarFooterActions = Boolean(
    detalle &&
      !cargando &&
      ((detalle.estado === 'RESUELTO' &&
        (() => {
          const e = evaluarElegibilidadDerivacionSocial(detalle);
          return (
            (e.yaDerivado && Boolean(e.eventoSocial)) ||
            (e.tieneEventoPendiente && Boolean(e.eventoSocial) && puedeDerivarSocial) ||
            (e.elegible && puedeDerivarSocial)
          );
        })()) ||
        (detalle.requiereAsistenciaSocial &&
          detalle.estado !== 'RESUELTO' &&
          !tieneEventoSocialActivo &&
          puedeCrearEventoFibe) ||
        (detalle.estado === 'DERIVADO_CUADRANTE' &&
          !tieneMisionDespachada &&
          tienePermisoAsignar) ||
        puedeDespacharCuadrilla ||
        mostrarAccionResolver)
  );

  const footerNoticeNode =
    !cargando && detalle && mostrarFooterNotice ? (
      <>
        {mostrarDerivarCuadrante && (
          <div
            data-testid="barra-derivar-cuadrante"
            className={`${styles.drawerBanner} ${styles.drawerBannerNeutral} ${styles.derivarCuadrantePanel}`}
          >
            <div className={styles.drawerBannerTop}>
              <span className={styles.drawerBannerText}>
                Incidente pendiente de revisión territorial. Selecciona el cuadrante destino para derivarlo.
              </span>
              {tieneCoordsDerivar && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid="btn-toggle-mapa-derivar-drawer"
                  aria-expanded={mapaDerivarAbierto}
                  onClick={() => setMapaDerivarAbierto((prev) => !prev)}
                  icon={
                    mapaDerivarAbierto ? (
                      <ChevronUp size={14} aria-hidden="true" />
                    ) : (
                      <MapIcon size={14} aria-hidden="true" />
                    )
                  }
                >
                  {mapaDerivarAbierto ? 'Ocultar mapa' : 'Ver mapa de cuadrantes'}
                </Button>
              )}
            </div>
            {mapaDerivarAbierto && tieneCoordsDerivar && (
              <div
                data-testid="mapa-derivar-cuadrante-drawer"
                style={{ marginTop: '0.25rem' }}
              >
                <DynamicPointPreviewMapDrawer
                  latitud={detalle.latitud}
                  longitud={detalle.longitud}
                  titulo={detalle.codigo}
                  direccion={detalle.direccion}
                  prioridad={detalle.prioridad}
                  height="220px"
                  minHeight="220px"
                  zoom={14}
                  compactOverlay
                  openPopupOnMount={false}
                  cuadranteResaltadoId={cuadranteDerivacionId || null}
                  onCuadranteClick={(id) =>
                    setSeleccionCuadrante({
                      incidenteId: detalle.id,
                      cuadranteId: id,
                    })
                  }
                  testId="mapa-derivar-cuadrante-drawer-leaflet"
                />
              </div>
            )}
            <div className={styles.derivarCuadranteActions}>
              <div className={styles.derivarCuadranteSelect}>
                <Select
                  id="drawer-derivar-cuadrante-select"
                  label="Cuadrante destino"
                  searchable
                  searchPlaceholder="Buscar cuadrante..."
                  options={opcionesCuadranteDerivacion}
                  value={cuadranteDerivacionId}
                  onChange={(e) => {
                    if (detalle) {
                      setSeleccionCuadrante({
                        incidenteId: detalle.id,
                        cuadranteId: e.target.value,
                      });
                    }
                  }}
                />
              </div>
              <Button
                type="button"
                variant="teal"
                size="sm"
                disabled={derivandoCuadrante || !cuadranteDerivacionId}
                onClick={() => void handleDerivarCuadrante()}
              >
                {derivandoCuadrante ? 'Derivando...' : 'Derivar a Cuadrante'}
              </Button>
            </div>
          </div>
        )}
        <IncidenteFooterNotice
          detalle={detalle}
          puedeDerivarSocial={puedeDerivarSocial}
          misionCuadrillaCompletada={misionCuadrillaCompletada}
          ultimoReporteCuadrilla={ultimoReporteCuadrilla}
          mostrarBannerFaenasCompletadas={mostrarBannerFaenasCompletadas}
          sinMisionesTacticas={sinMisionesTacticas}
        />
      </>
    ) : undefined;

  const footerNoteNode =
    !cargando && detalle && mostrarAccionResolver && misionesAbiertasDetalle.length > 0
      ? formatearNotaMisionesAbiertas(misionesAbiertasDetalle)
      : undefined;

  const footerActionsNode =
    !cargando && detalle && mostrarFooterActions ? (
      <IncidenteFooterActions
        detalle={detalle}
        puedeDerivarCuadrante={false}
        derivandoCuadrante={derivandoCuadrante}
        onDerivarCuadrante={() => void handleDerivarCuadrante()}
        puedeAsignarPatrulla={tienePermisoAsignar}
        tieneMisionDespachada={tieneMisionDespachada}
        onAsignarPatrulla={() => setModalAsignarPatrullaAbierto(true)}
        puedeDespacharCuadrilla={puedeDespacharCuadrilla}
        onDespacharCuadrilla={() => setModalCuadrillaAbierto(true)}
        mostrarAccionResolver={mostrarAccionResolver}
        puedeResolverIncidente={puedeResolverIncidente}
        onAbrirResolver={() => setModalResolverAbierto(true)}
        puedeCrearEventoFibe={puedeCrearEventoFibe}
        tieneEventoSocialActivo={tieneEventoSocialActivo}
        puedeDerivarSocial={puedeDerivarSocial}
        onAbrirDerivarSocial={() => setModalDerivarSocialAbierto(true)}
      />
    ) : undefined;

  return (
    <>
      <DetailDrawer
        isOpen
        onClose={onCerrar}
        size="lg"
        disableEscapeClose={hayModalAbierto}
        entityLabel="Incidente"
        entityIcon={<Hash size={12} aria-hidden="true" />}
        title={identificadorMostrado}
        subtitle={subtituloHeader}
        ariaLabel={`Detalle del incidente ${detalle?.codigo || ''}`}
        headerTestId="incidente-detalle-header"
        titleTestId="incidente-header-codigo"
        closeButtonLabel="Cerrar panel de detalle"
        loading={cargando}
        loadingText="Cargando información detallada del incidente..."
        error={error}
        onRetry={() => cargarDetalle(false)}
        headerBadges={
          detalle ? (
            <>
              <Chip variant={obtenerVarianteChipEstadoIncidente(detalle.estado)} size="sm">
                Estado: {formatearEstado(detalle.estado)}
              </Chip>
              <Chip variant={obtenerVarianteChipPrioridad(detalle.prioridad)} size="sm">
                Prioridad: {formatearPrioridad(detalle.prioridad)}
              </Chip>
              {detalle.prioridadSugerida && detalle.prioridadSugerida !== detalle.prioridad && (
                <Chip
                  variant="warning"
                  size="sm"
                  title={
                    detalle.justificacionPrioridad
                      ? `Ajustada manualmente en terreno. Justificación: ${detalle.justificacionPrioridad}`
                      : 'Prioridad modificada respecto a la sugerencia automática del sistema'
                  }
                >
                  Sugerida: {formatearPrioridad(detalle.prioridadSugerida)}
                </Chip>
              )}
              {detalle.requiereAsistenciaSocial &&
                !tieneEventoSocialActivo &&
                detalle.estado !== 'RESUELTO' && (
                  <Chip variant="warning" size="sm">
                    FIBE Requerida
                  </Chip>
                )}
              {detalle.apoyoSolicitado &&
                detalle.estado !== 'RESUELTO' &&
                detalle.estado !== 'NO_ABORDABLE' && (
                  <Chip
                    variant={detalle.requiereCuadrillaAdicional ? 'danger' : 'warning'}
                    size="sm"
                    icon={<AlertTriangle size={11} />}
                  >
                    {detalle.requiereCuadrillaAdicional
                      ? 'Cuadrilla adicional'
                      : 'Apoyo solicitado'}
                  </Chip>
                )}
            </>
          ) : undefined
        }
        tabs={
          !cargando && detalle ? (
            <PageTabs
              variant="compact"
              ariaLabel="Secciones del detalle del incidente"
              tabs={tabsIncidente}
              activeTab={tabActiva}
              onChange={setTabActiva}
              testId="incidente-drawer-tabs"
            />
          ) : undefined
        }
        footerNotice={footerNoticeNode}
        footerNote={footerNoteNode}
        footerActions={footerActionsNode}
      >
        {!cargando && detalle && (
          <div role="tabpanel" aria-label={`Pestaña ${tabActiva}`} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4, 16px)' }}>
            {tabActiva === 'resumen' && (
              <>
                <IncidenteContextBanner
                  detalle={detalle}
                  misionUnidadActiva={misionUnidadActiva}
                  tipoUnidadActivaResumen={tipoUnidadActivaResumen}
                />
                <IncidenteResumenSection
                  detalle={detalle}
                  onVerReporteCambioAfectacion={(misionId, reporteId) => {
                    setEnfocarReportesMision(true);
                    setReporteDestacadoId(reporteId);
                    setMisionSeleccionadaId(misionId);
                  }}
                />
                <IncidenteUbicacionSection detalle={detalle} />
                <IncidenteUltimoReporteSection
                  detalle={detalle}
                  onVerDetalleReporte={(misionId, reporteId) => {
                    setEnfocarReportesMision(true);
                    setReporteDestacadoId(reporteId);
                    setMisionSeleccionadaId(misionId);
                  }}
                />
                <IncidenteInformanteSection
                  detalle={detalle}
                  collapsible
                  defaultOpen
                />
              </>
            )}

            {tabActiva === 'operacion' && (
              <>
                <IncidenteMisionesSection
                  key={detalle.id}
                  misiones={detalle.misiones}
                  reportesEvaluacionTerreno={detalle.reportesEvaluacionTerreno}
                  incidenteEstado={detalle.estado}
                  ocultarBotonDespachoInterno
                  onVerDetalleMision={(misionId) => {
                    setEnfocarReportesMision(false);
                    setReporteDestacadoId(null);
                    setMisionSeleccionadaId(misionId);
                  }}
                  onVerReportesMision={(misionId, reporteId) => {
                    setEnfocarReportesMision(true);
                    setReporteDestacadoId(reporteId || null);
                    setMisionSeleccionadaId(misionId);
                  }}
                  onVerDetalleCuadrilla={onSelectCuadrilla}
                  onAsignarPatrulla={() => setModalAsignarPatrullaAbierto(true)}
                  puedeAsignar={tienePermisoAsignar}
                />
                <IncidenteRecursosSection recursos={detalle.recursosAsociados} />

                {/* Sección de Apoyos y recursos temporales inter-cuadrante */}
                {(puedeLeerApoyos || puedeCrearApoyo) && (
                  <section
                    data-testid="seccion-apoyos-incidente"
                    style={{
                      marginTop: 'var(--space-4, 16px)',
                      padding: 'var(--space-3, 12px)',
                      border: '1px solid var(--color-border, #D6DCE2)',
                      backgroundColor: 'var(--color-surface, #FFFFFF)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <LifeBuoy size={16} aria-hidden="true" />
                        <strong style={{ fontSize: '0.875rem' }}>
                          Apoyos y recursos temporales
                        </strong>
                      </div>
                      {puedeCrearApoyo &&
                        ['DERIVADO_CUADRANTE', 'VERIFICANDO', 'EN_ATENCION'].includes(
                          detalle.estado
                        ) && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            icon={<LifeBuoy size={14} />}
                            onClick={() => setModalSolicitarApoyoAbierto(true)}
                          >
                            Solicitar apoyo de recursos
                          </Button>
                        )}
                    </div>

                    {cargandoApoyos ? (
                      <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted, #5F676E)' }}>
                        Cargando solicitudes de apoyo...
                      </span>
                    ) : solicitudesApoyo.length === 0 ? (
                      <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted, #5F676E)' }}>
                        No hay solicitudes de apoyo asociadas a este incidente.
                      </span>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {solicitudesApoyo.map((sol) => {
                          const puedeCerrarSol =
                            ['APROBADA', 'PENDIENTE'].includes(sol.estado) &&
                            (puedeCrearApoyo || puedeGestionarApoyo);
                          const estadoVariant =
                            sol.estado === 'PENDIENTE'
                              ? 'warning'
                              : sol.estado === 'APROBADA'
                                ? 'info'
                                : sol.estado === 'RECHAZADA'
                                  ? 'danger'
                                  : sol.estado === 'COMPLETADA'
                                    ? 'success'
                                    : 'neutral';
                          return (
                            <div
                              key={sol.id}
                              style={{
                                border: '1px solid var(--color-border, #D6DCE2)',
                                padding: '8px 10px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '8px',
                                  flexWrap: 'wrap',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                  <strong style={{ fontSize: '0.8125rem' }}>{sol.codigo}</strong>
                                  <Chip variant={estadoVariant} size="sm">
                                    {sol.estado === 'PENDIENTE'
                                      ? 'Pendiente'
                                      : sol.estado === 'APROBADA'
                                        ? 'Aprobada'
                                        : sol.estado === 'RECHAZADA'
                                          ? 'Rechazada'
                                          : sol.estado === 'COMPLETADA'
                                            ? 'Finalizada'
                                            : 'Cancelada'}
                                  </Chip>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted, #5F676E)' }}>
                                    {sol.claseRecurso} / {sol.tipoRecurso} × {sol.cantidadSolicitada}
                                  </span>
                                </div>
                                {puedeCerrarSol && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    icon={<RotateCcw size={13} />}
                                    onClick={() => setSolicitudApoyoACerrar(sol)}
                                  >
                                    Finalizar apoyo / Devolver
                                  </Button>
                                )}
                              </div>
                              {sol.asignaciones.length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  {sol.asignaciones.map((asig) => (
                                    <div
                                      key={asig.id}
                                      style={{
                                        fontSize: '0.75rem',
                                        color: 'var(--color-text-secondary, #374151)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        flexWrap: 'wrap',
                                      }}
                                    >
                                      <Chip variant={asig.esConsumible ? 'warning' : 'info'} size="sm">
                                        {asig.esConsumible ? 'Consumible' : 'Retornable'}
                                      </Chip>
                                      <span>
                                        <strong>{asig.recursoNombre}</strong> ({asig.cantidadAsignada} u.) — Origen:{' '}
                                        {asig.cuadranteOrigenNombre ?? 'Bodega Central'}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                )}
              </>
            )}

            {tabActiva === 'historial' && (
              <>
                <IncidenteEvidenciasSection
                  adjuntos={adjuntosConsolidados}
                  mostrarSiVacio
                />
                <IncidenteBitacoraSection
                  bitacoraHitos={detalle.bitacoraHitos}
                  mostrarSiVacio
                />
              </>
            )}

            {tabActiva === 'vinculaciones' && (
              <IncidenteVinculacionesSection
                detalle={detalle}
                puedeCrearEventoFibe={puedeCrearEventoFibe}
                puedeDerivarSocial={puedeDerivarSocial}
                onAbrirDerivarSocial={() => setModalDerivarSocialAbierto(true)}
                onEventoAtpCambio={(nuevoEventoAtpId) => {
                  setDetalle((prev) =>
                    prev ? { ...prev, eventoAtpId: nuevoEventoAtpId } : prev
                  );
                  onEventoAtpCambiado?.();
                }}
              />
            )}
          </div>
        )}
      </DetailDrawer>

      {/* Modal de Detalle de Misión (HU-17 / HU-23 / HU-38) con preservación del contexto del incidente y tablero */}
      <MisionDetalleModal
        misionId={misionSeleccionadaId}
        userId={userId}
        enfocarReportes={enfocarReportesMision}
        reporteDestacadoId={reporteDestacadoId}
        onVerEnMapa={
          onVerEnMapaHito
            ? (coordenada) => {
                setMisionSeleccionadaId(null);
                setEnfocarReportesMision(false);
                setReporteDestacadoId(null);
                onVerEnMapaHito(coordenada);
              }
            : undefined
        }
        onUbicarEnMapa={onUbicarEnMapa}
        onCerrar={() => {
          setMisionSeleccionadaId(null);
          setEnfocarReportesMision(false);
          setReporteDestacadoId(null);
        }}
      />

      {modalCuadrillaAbierto && detalle && (
        <ModalAsignarCuadrilla
          key={`asignar-cuadrilla-${detalle.id}`}
          isOpen={modalCuadrillaAbierto}
          onClose={() => setModalCuadrillaAbierto(false)}
          incidente={detalle}
          userId={userId}
          onSuccess={handleDespachoExitoso}
        />
      )}

      {/* Modal de Asignación de Patrulla Verificadora (HU-20) */}
      <AsignarPatrullaModal
        isOpen={modalAsignarPatrullaAbierto}
        onClose={() => setModalAsignarPatrullaAbierto(false)}
        incidente={
          detalle
            ? {
              id: detalle.id,
              codigo: detalle.codigo,
              tipoAfectacion: detalle.tipoAfectacion,
              direccion: detalle.direccion,
              prioridad: detalle.prioridad,
            }
            : null
        }
        userId={userId}
        onAsignacionExitosa={handleAsignacionExitosa}
      />

      {/* Modal de Resolución Formal del Incidente (HU-86) */}
      <ModalResolverIncidente
        key={modalResolverAbierto ? `resolver-${detalle?.id ?? 'none'}` : 'resolver-cerrado'}
        isOpen={modalResolverAbierto}
        onClose={() => setModalResolverAbierto(false)}
        incidente={
          detalle
            ? {
              id: detalle.id,
              codigo: detalle.codigo,
              direccion: detalle.direccion,
              misiones: detalle.misiones.map((mision) => ({
                id: mision.id,
                codigo: mision.codigo,
                estado: mision.estado,
                tipoMision: mision.tipoMision,
              })),
            }
            : null
        }
        onSuccess={handleResolucionExitosa}
        onConflicto={handleResolucionConflicto}
      />

      {/* Modal de Derivación a Asistencia Social post-incidente (HU-25) */}
      <ModalSolicitarApoyoRecurso
        isOpen={modalSolicitarApoyoAbierto}
        onClose={() => setModalSolicitarApoyoAbierto(false)}
        incidentePreseleccionadoId={detalle?.id ?? null}
        incidentesActivos={
          detalle
            ? [
                {
                  id: detalle.id,
                  codigo: detalle.codigo,
                  codigoSeguimiento: detalle.codigoSeguimiento,
                  tipoAfectacion: detalle.tipoAfectacion,
                  descripcion: detalle.descripcion,
                  direccion: detalle.direccion,
                  latitud: detalle.latitud,
                  longitud: detalle.longitud,
                  estado: detalle.estado,
                  prioridad: detalle.prioridad,
                  requiereAsistenciaSocial: detalle.requiereAsistenciaSocial,
                  fuenteOrigen: detalle.fuenteOrigen,
                  informanteNombre: detalle.informante?.nombre ?? null,
                  cuadranteNombre: detalle.cuadrante?.nombre ?? null,
                  totalMisiones: detalle.misiones.length,
                  eventoAtpId: detalle.eventoAtpId,
                  verificado: detalle.verificado ?? false,
                  cuadrillaAceptada: false,
                  apoyoSolicitado: detalle.apoyoSolicitado ?? false,
                  requiereCuadrillaAdicional: detalle.requiereCuadrillaAdicional ?? false,
                  creadoEn: detalle.creadoEn,
                  actualizadoEn: detalle.actualizadoEn,
                },
              ]
            : []
        }
        onSuccess={() => {
          if (detalle?.id) {
            void cargarApoyosIncidente(detalle.id);
          }
          setModalSolicitarApoyoAbierto(false);
        }}
      />

      <ModalCerrarSolicitudApoyo
        isOpen={Boolean(solicitudApoyoACerrar)}
        solicitud={solicitudApoyoACerrar}
        onClose={() => setSolicitudApoyoACerrar(null)}
        onSuccess={() => {
          setSolicitudApoyoACerrar(null);
          if (detalle?.id) {
            void cargarApoyosIncidente(detalle.id);
          }
          cargarDetalle(true);
          onIncidenteActualizado?.();
        }}
      />

      <ModalDerivarAsistenciaSocial
        key={`derivar-social-${detalle?.id ?? 'sin-incidente'}`}
        isOpen={modalDerivarSocialAbierto}
        onClose={() => setModalDerivarSocialAbierto(false)}
        incidente={detalle}
        usuarioId={userId}
        onDerivado={(respuesta) => {
          const resumenSocial = {
            id: respuesta.evento.id,
            codigo: respuesta.evento.codigo,
            estado: respuesta.evento.estado,
            asistenteSocialId: respuesta.evento.asistenteSocialId ?? null,
            asistenteSocialNombre: respuesta.evento.asistenteSocialNombre ?? null,
            creadoEn: respuesta.evento.creadoEn,
            actualizadoEn: respuesta.evento.actualizadoEn,
          };
          setDetalle((prev) =>
            prev
              ? {
                  ...prev,
                  asistenciaSocial: resumenSocial,
                  eventoAsistenciaSocial: resumenSocial,
                }
              : prev
          );
          toast?.showSuccess(
            `Incidente derivado a Asistencia Social (DGRD) para levantamiento de Ficha FIBE (${respuesta.evento.codigo}).`,
            'Derivación a Asistencia Social',
            {
              icon: 'asistencia_social',
              dedupKey: `asoc-creada:${respuesta.evento.id}`,
              details: [
                { label: 'Evento Social', value: respuesta.evento.codigo },
                {
                  label: 'Asistente Social',
                  value:
                    respuesta.evento.asistenteSocialNombre ||
                    respuesta.evento.asistenteSocialId ||
                    'Asignado',
                },
                { label: 'Estado', value: formatearEstado(respuesta.evento.estado) },
              ],
            }
          );
          cargarDetalle();
          onIncidenteActualizado?.();
          setModalDerivarSocialAbierto(false);
        }}
      />
    </>
  );
};
