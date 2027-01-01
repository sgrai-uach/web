'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';
import { AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useIncidentesKanban,
} from '@/hooks/useIncidentesKanban';
import { useAplicarCuadranteInicial, useCuadranteInicialUsuario } from '@/hooks/useCuadranteInicialUsuario';
import { useIncidentesKpis } from '@/hooks/useIncidentesKpis';
import { usePrevencionSocket } from '@/hooks/usePrevencionSocket';
import { useRecuperacionSocket } from '@/hooks/useRecuperacionSocket';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import type { EstadoIncidente, IncidenteResumen } from '@/services/incidentesService';
import type {
  EventoPrevencionDTO,
  EventoPrevencionListItemDTO,
  DetalleEventoPrevencionResponse,
  RecursoAsignadoPrevencionDTO,
} from '@/types/evento-prevencion';
import type {
  EventoRecuperacionResponse,
  DetalleEventoRecuperacionResponse,
  RecursoAsignadoItem,
} from '@/types/recuperacion';
import {
  MisionRechazadaPayload,
  MisionActualizadaPayload,
  MisionApoyoSolicitadoPayload,
  CuadrillaActualizadaPayload,
  RecursoActualizadoPayload,
  IncidenteActualizadoPayload,
  IncidenteCreadoPayload,
  AsistenciaSocialSocketPayload,
} from '@/hooks/useEncargadoKanbanSocket';
import {
  esJustificacionSinCambios,
  esReporteCierreCuadrilla,
  esReporteVerificacionCierre,
  formatearCantidadMaterial,
  formatearDictamenTerreno,
  formatearEstadoTerreno,
  formatearHorasHombre,
  formatearNombreCuadrilla,
  formatearNombrePatrulla,
  formatearPrioridad,
  formatearCompromisoVivienda,
  formatearEstado,
  formatearTipologia,
  fueTipologiaModificada,
  normalizarMaterialesConsumidos,
} from '@/lib/utils/estadoUtils';
import { CentroMandoHeader } from './CentroMandoHeader';
import { KanbanFiltros } from './KanbanFiltros';
import { KanbanColumn } from './KanbanColumn';
import { IncidentesKpiCards } from './IncidentesKpiCards';
import { IncidenteDetalleDrawer } from './IncidenteDetalleDrawer';
import { ModalResolverIncidente } from './ModalResolverIncidente';
import { ModalDerivarCuadrante } from './ModalDerivarCuadrante';
import { ModalSolicitarApoyoRecurso } from './apoyo/ModalSolicitarApoyoRecurso';
import { SolicitudesApoyoView } from './apoyo/SolicitudesApoyoView';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import { MisionesModal } from './misiones/MisionesModal';
import { MisionDetalleModal } from './mision/MisionDetalleModal';
import { AsignarPatrullaModal } from './patrullas/AsignarPatrullaModal';
import { PanelPatrullasModal } from './patrullas/PanelPatrullasModal';
import { ModalCrearEventoPrevencion } from './ModalCrearEventoPrevencion';
import { ModalCrearEventoRecuperacion } from './ModalCrearEventoRecuperacion';
import { MapaOperativoMando, type PuntoEnfocadoMapa } from './MapaOperativoMando';
import type { SolicitudCentrarCoordenada } from './MapaOperativoMandoInner';
import type { CoordenadaHitoMapa } from '@/types/misiones';
import type { IncidenteMapaFeature } from '@/types/mapa';
import { geoJsonCoordsToLatLng } from '@/types/mapa';
import { obtenerDetalleIncidente } from '@/services/incidentesService';
import { CentroMandoTabs, type VistaCentroMando } from './CentroMandoTabs';
import EventosPrevencionView from './prevencion/EventosPrevencionView';
import { OperativosRecuperacionView } from './recuperacion/OperativosRecuperacionView';
import { HistorialMisionesView } from './historial/HistorialMisionesView';
import CuadrillaDetalleDrawer from '@/components/admin/cuadrillas/CuadrillaDetalleDrawer';
import { cuadrillasService } from '@/services/cuadrillasService';
import { listarEventosPrevencion } from '@/services/prevencionService';
import { patrullasService } from '@/services/patrullasService';
import { listarEventosRecuperacion } from '@/services/recuperacionService';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import { usePuedeAsignarMision } from '@/hooks/usePuedeAsignarMision';
import { usePuedeDerivarAsistenciaSocial } from '@/hooks/usePuedeDerivarAsistenciaSocial';
import ModalDerivarAsistenciaSocial from './ModalDerivarAsistenciaSocial';
import { usePuedeCrearEventoAtp } from '@/hooks/usePuedeCrearEventoAtp';
import { usePuedeLeerEventoAtp } from '@/hooks/usePuedeLeerEventoAtp';
import {
  usePuedeVerKanban,
  usePuedeLeerRecuperacion,
  usePuedeLeerPrevencion,
  usePuedeLeerMisiones,
  usePuedeLeerIncidentesSupervisor,
  usePuedeResolverIncidente,
  usePuedeVerMapaEncargado,
  usePuedeDerivarCuadrante,
  usePuedeLeerSolicitudesApoyo,
  usePuedeCrearSolicitudApoyo,
  usePuedeGestionarSolicitudesApoyo,
} from '@/hooks/usePermisosMando';
import { extraerEstadoInicialNotificacion } from '@/lib/socket/trazabilidadConfig';
import { setTrazabilidadEstado } from '@/lib/socket/trazabilidadStore';
import { parsearPuntoEnfocadoDesdeSearchParams } from '@/lib/maps/mapaLinks';
import InlineNotice from '@/components/ui/InlineNotice';
import styles from '@/styles/mando.module.css';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';

const TITULOS_COLUMNAS = {
  REPORTADO: 'Reportado',
  DERIVADO_CUADRANTE: 'Derivado a Cuadrante',
  VERIFICANDO: 'En Verificación',
  EN_ATENCION: 'En Atención',
  RESUELTO: 'Resuelto',
  NO_ABORDABLE: 'No Abordable',
} as const;

export const CentroMandoClient: React.FC = () => {
  const { showInfo, showWarning, showSuccess, showError } = useToast();
  const setIncidenteSeleccionadoIdRef = React.useRef<(id: string | null) => void>(() => {});
  const refrescarKpisRef = React.useRef<(silent?: boolean) => void>(() => {});
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const puntoEnfocadoDesdeUrl = useMemo(
    () => parsearPuntoEnfocadoDesdeSearchParams(searchParams),
    [searchParams]
  );
  const claveUrlFoco = searchParams
    ? `${searchParams.get('lat') ?? ''}|${searchParams.get('lng') ?? ''}|${searchParams.get('etiqueta') ?? ''}`
    : '';
  const [focoUrlPrevio, setFocoUrlPrevio] = useState<string>(claveUrlFoco);
  const [puntoEnfocadoMapa, setPuntoEnfocadoMapa] = useState<PuntoEnfocadoMapa | null>(
    () => puntoEnfocadoDesdeUrl
  );
  if (claveUrlFoco !== focoUrlPrevio) {
    setFocoUrlPrevio(claveUrlFoco);
    if (puntoEnfocadoDesdeUrl) {
      setPuntoEnfocadoMapa(puntoEnfocadoDesdeUrl);
    }
  }
  const [alertasApoyoActivas, setAlertasApoyoActivas] = useState<MisionApoyoSolicitadoPayload[]>([]);
  const vistaParam = searchParams?.get('vista');
  const tabParam = searchParams?.get('tab');
  const tabInicial: VistaCentroMando =
    tabParam === 'prevencion' || vistaParam === 'prevencion'
      ? 'prevencion'
      : vistaParam === 'recuperacion' || tabParam === 'recuperacion'
        ? 'recuperacion'
        : vistaParam === 'apoyo' || tabParam === 'apoyo'
          ? 'apoyo'
          : vistaParam === 'historial'
            ? 'historial'
            : tabParam === 'mapa' || vistaParam === 'mapa'
              ? 'mapa'
              : 'kanban';
  const [vistaActiva, setVistaActiva] = useState<VistaCentroMando>(tabInicial);
  const [refreshKeyPrevencion, setRefreshKeyPrevencion] = useState<number>(0);

  const cambiarVistaActiva = useCallback(
    (nuevaVista: VistaCentroMando) => {
      const saliendoDePrevencion = vistaActiva === 'prevencion';
      setVistaActiva(nuevaVista);
      if (typeof window === 'undefined') return;

      const params = new URLSearchParams(window.location.search);

      if (nuevaVista === 'prevencion') {
        params.set('tab', 'prevencion');
        params.delete('vista');
      } else {
        params.delete('tab');
        if (nuevaVista === 'kanban') {
          params.delete('vista');
        } else {
          params.set('vista', nuevaVista);
        }
      }

      if (nuevaVista !== 'recuperacion' || saliendoDePrevencion) {
        [
          'page',
          'limit',
          'cuadranteId',
          'estado',
          'prioridad',
          'busqueda',
          'q',
          'fechaDesde',
          'fechaHasta',
          'ordenarPor',
          'orden',
        ].forEach((k) => params.delete(k));
      }

      if (nuevaVista !== 'mapa') {
        params.delete('lat');
        params.delete('lng');
        params.delete('etiqueta');
      }

      const qs = params.toString();
      const nuevaUrl = qs ? `${pathname}?${qs}` : pathname;
      window.history.replaceState(null, '', nuevaUrl);
    },
    [pathname, vistaActiva]
  );
  const [recuperacionRefreshSignal, setRecuperacionRefreshSignal] = useState(0);
  const [misionesModalAbierto, setMisionesModalAbierto] = useState(false);
  const [patrullasModalAbierto, setPatrullasModalAbierto] = useState(false);
  const [misionSeleccionadaId, setMisionSeleccionadaId] = useState<string | null>(null);
  const [hitoMapaCentrar, setHitoMapaCentrar] = useState<SolicitudCentrarCoordenada | null>(null);
  const [modalPrevencionAbierto, setModalPrevencionAbierto] = useState(false);
  const [modalRecuperacionAbierto, setModalRecuperacionAbierto] = useState(false);
  const [eventosPrevencion, setEventosPrevencion] = useState<
    (EventoPrevencionDTO | EventoPrevencionListItemDTO | DetalleEventoPrevencionResponse)[]
  >([]);
  const [eventosRecuperacion, setEventosRecuperacion] = useState<
    (EventoRecuperacionResponse | DetalleEventoRecuperacionResponse)[]
  >([]);
  const [cuadrillaSeleccionadaId, setCuadrillaSeleccionadaId] = useState<string | null>(null);
  const [cuadrillasOperativas, setCuadrillasOperativas] = useState<CuadrillaItem[]>([]);
  const [patrullasOperativas, setPatrullasOperativas] = useState<PatrullaVerificadoraDTO[]>([]);
  const [incidenteParaAsignar, setIncidenteParaAsignar] = useState<IncidenteResumen | null>(null);
  const [incidenteParaDerivarCuadrante, setIncidenteParaDerivarCuadrante] =
    useState<IncidenteResumen | null>(null);
  const [incidenteParaResolver, setIncidenteParaResolver] = useState<IncidenteResumen | null>(null);
  const [incidenteParaDerivarSocial, setIncidenteParaDerivarSocial] =
    useState<IncidenteResumen | null>(null);
  const [modalSolicitarApoyoAbierto, setModalSolicitarApoyoAbierto] = useState(false);
  const [solicitudesApoyoRefreshSignal, setSolicitudesApoyoRefreshSignal] = useState(0);
  const {
    esRestringidoACuadrante,
    cuadranteIdUsuario,
    cuadranteNombreUsuario,
  } = useCuadranteInicialUsuario();
  const [columnasColapsadas, setColumnasColapsadas] = useState<
    Record<EstadoIncidente, boolean>
  >({
    REPORTADO: false,
    DERIVADO_CUADRANTE: false,
    VERIFICANDO: false,
    EN_ATENCION: false,
    RESUELTO: false,
    NO_ABORDABLE: true,
  });
  const puedeAsignar = usePuedeAsignarMision();
  const puedeDerivarCuadrante = usePuedeDerivarCuadrante();
  const puedeResolverIncidente = usePuedeResolverIncidente();
  const puedeLeerSolicitudesApoyo = usePuedeLeerSolicitudesApoyo();
  const puedeCrearSolicitudApoyo = usePuedeCrearSolicitudApoyo();
  const puedeGestionarSolicitudesApoyo = usePuedeGestionarSolicitudesApoyo();
  const ocultarReportados = esRestringidoACuadrante && !puedeDerivarCuadrante;
  const puedeDerivarSocial = usePuedeDerivarAsistenciaSocial();
  const puedeCrearEventoAtp = usePuedeCrearEventoAtp();
  const puedeLeerEventoAtp = usePuedeLeerEventoAtp();
  const puedeVerKanban = usePuedeVerKanban();
  const puedeLeerRecuperacion = usePuedeLeerRecuperacion();
  const puedeLeerPrevencion = usePuedeLeerPrevencion();
  const puedeLeerMisiones = usePuedeLeerMisiones();
  const puedeVerMapa = usePuedeVerMapaEncargado();
  const puedeVerIncidente = usePuedeLeerIncidentesSupervisor();

  useEffect(() => {
    const puedeVerVista = (vista: VistaCentroMando): boolean => {
      switch (vista) {
        case 'kanban':
          return puedeVerKanban;
        case 'mapa':
          return puedeVerMapa;
        case 'apoyo':
          return puedeLeerSolicitudesApoyo;
        case 'recuperacion':
          return puedeLeerRecuperacion;
        case 'prevencion':
          return puedeLeerPrevencion;
        case 'historial':
          return puedeLeerMisiones;
        default:
          return false;
      }
    };

    if (puedeVerVista(vistaActiva)) return;
    // Un acceso directo a ?vista=historial sin misiones:leer debe mostrar la pantalla
    // de Acceso Restringido, no redirigir silenciosamente a otra vista.
    if (vistaActiva === 'historial') return;

    const vistaFallback: VistaCentroMando | null = puedeVerKanban
      ? 'kanban'
      : puedeVerMapa
        ? 'mapa'
        : puedeLeerSolicitudesApoyo
          ? 'apoyo'
          : puedeLeerRecuperacion
            ? 'recuperacion'
            : puedeLeerPrevencion
              ? 'prevencion'
              : null;

    if (vistaFallback) {
      queueMicrotask(() => cambiarVistaActiva(vistaFallback));
    }
  }, [
    puedeVerKanban,
    puedeVerMapa,
    puedeLeerSolicitudesApoyo,
    puedeLeerRecuperacion,
    puedeLeerPrevencion,
    puedeLeerMisiones,
    vistaActiva,
    cambiarVistaActiva,
  ]);

  const [estadoEnfocado, setEstadoEnfocado] = useState<EstadoIncidente | null>(null);
  const recargarRef = React.useRef<(() => void) | null>(null);

  const ultimosToastsRechazoRef = React.useRef<Map<string, number>>(new Map());
  const ultimaCargaCuadrillasRef = React.useRef<number>(0);
  const ultimaCargaPatrullasRef = React.useRef<number>(0);

  const ultimosToastsReporteRef = React.useRef<Map<string, number>>(new Map());

  const cargarCuadrillas = useCallback(() => {
    const ahora = Date.now();
    if (ahora - ultimaCargaCuadrillasRef.current < 300) {
      return () => { };
    }
    ultimaCargaCuadrillasRef.current = ahora;

    let isMounted = true;
    cuadrillasService
      .obtenerCuadrillas({ pagina: 1, limite: 100 })
      .then((res) => {
        if (isMounted && res.cuadrillas) {
          setCuadrillasOperativas(res.cuadrillas);
        }
      })
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return cargarCuadrillas();
  }, [cargarCuadrillas]);
  const mostrarToastCierreCuadrilla = React.useCallback(
    (params: {
      incidenteId: string;
      codigo?: string | null;
      prioridad?: IncidenteResumen['prioridad'];
      reporte?: IncidenteActualizadoPayload['datos']['reporteTerreno'];
      misionId?: string;
    }) => {
      const { incidenteId, codigo, prioridad, reporte, misionId } = params;
      const repId = reporte?.id || misionId || '1';
      const ahora = Date.now();
      const claveDedup = `cierre-cuadrilla:${incidenteId}:${repId}`;
      const ultimaVez = ultimosToastsReporteRef.current.get(claveDedup);
      if (ultimaVez && ahora - ultimaVez < 4000) {
        return;
      }
      ultimosToastsReporteRef.current.set(claveDedup, ahora);

      const materiales = normalizarMaterialesConsumidos(reporte?.materialesConsumidos);
      const resumenMateriales =
        materiales.length > 0
          ? materiales
            .slice(0, 2)
            .map(
              (m) =>
                `${m.nombre || 'Insumo'} (${formatearCantidadMaterial(m.cantidad, m.unidad)})`
            )
            .join(', ') +
          (materiales.length > 2 ? ` y ${materiales.length - 2} más` : '')
          : 'Sin consumo de insumos';

      const estadoTerrenoNorm = (reporte?.estadoTerreno || '').trim().toUpperCase();
      const requiereAlerta =
        estadoTerrenoNorm === 'CRITICO' ||
        estadoTerrenoNorm === 'INACCESIBLE' ||
        estadoTerrenoNorm === 'REQUIERE_SEGUIMIENTO' ||
        Boolean(reporte?.requiereApoyoAdicional) ||
        prioridad === 'CRITICA';

      const detallesCuadrilla: Array<{ label: string; value: string }> = [
        {
          label: 'Estado final del terreno',
          value: formatearEstadoTerreno(reporte?.estadoTerreno),
        },
      ];
      if (typeof reporte?.horasHombre === 'number') {
        detallesCuadrilla.push({
          label: 'Horas hombre',
          value: formatearHorasHombre(reporte.horasHombre),
        });
      }
      detallesCuadrilla.push({
        label: 'Materiales consumidos',
        value: resumenMateriales,
      });
      if (reporte?.requiereApoyoAdicional) {
        detallesCuadrilla.push({
          label: 'Apoyo adicional',
          value: 'Solicitado en terreno',
        });
      }

      const toastCuadrillaOptions = {
        icon: 'cuadrilla' as const,
        codeBadge: codigo || undefined,
        priorityBadge: prioridad,
        dedupKey: claveDedup,
        details: detallesCuadrilla,
        action: {
          label: 'Ver incidente',
          onClick: () => setIncidenteSeleccionadoIdRef.current?.(incidenteId),
        },
      };

      const mensajeCuadrilla = `La cuadrilla completó la misión en ${codigo || 'el incidente'}. La unidad volvió a estado Disponible; el incidente permanece En Atención para evaluación final.`;

      if (requiereAlerta) {
        showWarning(
          mensajeCuadrilla,
          'Cierre de Cuadrilla — Atención Requerida',
          toastCuadrillaOptions
        );
      } else {
        showSuccess(
          mensajeCuadrilla,
          'Informe Final de Cuadrilla Recibido',
          toastCuadrillaOptions
        );
      }
    },
    [showWarning, showSuccess]
  );

  const handleReporteTerrenoRecibido = React.useCallback(
    (payload: IncidenteActualizadoPayload) => {
      const rep = payload.datos.reporteTerreno;
      if (!rep) return;

      const ahora = Date.now();
      const claveDedup = `${payload.datos.id}-${rep.id || rep.versionReporte || 1}`;
      const ultimaVez = ultimosToastsReporteRef.current.get(claveDedup);
      if (ultimaVez && ahora - ultimaVez < 4000) {
        return;
      }
      ultimosToastsReporteRef.current.set(claveDedup, ahora);

      const esCierreCuadrilla = esReporteCierreCuadrilla(rep);
      if (esCierreCuadrilla) {
        mostrarToastCierreCuadrilla({
          incidenteId: payload.datos.id,
          codigo: payload.datos.codigo,
          prioridad: payload.datos.prioridad,
          reporte: rep,
          misionId: rep.misionId,
        });

        refrescarKpisRef.current?.(false);
        cargarCuadrillas();
        return;
      }

      const numVersion = Number(rep.versionReporte || 1);
      const esRect = Boolean(rep.esRectificacion || numVersion > 1);
      const esCierre =
        esReporteVerificacionCierre(rep) ||
        payload.datos.nuevoEstado === 'NO_ABORDABLE' ||
        Boolean(payload.datos.dictamen);
      const dictamenCierre =
        payload.datos.dictamen ??
        rep.dictamen ??
        (payload.datos.nuevoEstado === 'NO_ABORDABLE' ? 'NO_ABORDABLE' : 'REQUIERE_CUADRILLA');

      const prioridadTexto = formatearPrioridad(payload.datos.prioridad);
      const tituloToast = esCierre
        ? dictamenCierre === 'NO_ABORDABLE'
          ? 'Incidente Declarado No Abordable'
          : 'Informe de Verificación y Cierre'
        : esRect
          ? `Reporte #${numVersion} (Rectificación en Terreno)`
          : 'Reporte #1 (Evaluación en Terreno)';

      const detallesToast: Array<{ label: string; value: string }> = [];

      // Afectación registrada
      const evalData = (rep.evaluacion || {}) as Record<string, unknown>;
      const familiasRaw = Array.isArray(evalData.familias)
        ? (evalData.familias as Record<string, unknown>[])
        : undefined;
      const familiasCount =
        familiasRaw && familiasRaw.length > 0
          ? familiasRaw.length
          : typeof evalData.familiasAfectadas === 'number'
            ? evalData.familiasAfectadas
            : null;
      const personas = rep.personasAfectadas !== null && rep.personasAfectadas !== undefined
        ? Number(rep.personasAfectadas)
        : null;
      const viviendas = rep.evaluacion?.viviendasAfectadas !== null && rep.evaluacion?.viviendasAfectadas !== undefined
        ? Number(rep.evaluacion.viviendasAfectadas)
        : null;

      if (esCierre) {
        detallesToast.push({
          label: 'Dictamen',
          value: formatearDictamenTerreno(dictamenCierre),
        });
        const motivoNoAbordable =
          payload.datos.motivoNoAbordable || rep.motivoNoAbordable;
        if (dictamenCierre === 'NO_ABORDABLE' && motivoNoAbordable) {
          detallesToast.push({
            label: 'Motivo técnico',
            value: motivoNoAbordable,
          });
        }
        if (rep.estadoTerreno) {
          detallesToast.push({
            label: 'Estado del terreno',
            value: formatearEstado(rep.estadoTerreno),
          });
        }
        if (personas !== null) {
          detallesToast.push({
            label: 'Personas afectadas',
            value: `${personas} persona(s)`,
          });
        }
        const requiereFibeCierre = Boolean(
          payload.datos.requiereAsistenciaSocial ?? rep.requiereAsistenciaSocial
        );
        if (requiereFibeCierre) {
          detallesToast.push({
            label: 'Asistencia social',
            value: 'Requiere levantamiento de Ficha FIBE',
          });
        }
      } else {
        if (personas !== null || viviendas !== null || familiasCount !== null) {
          const partesAfectacion: string[] = [];
          if (familiasCount !== null) {
            partesAfectacion.push(`${familiasCount} ${familiasCount === 1 ? 'familia' : 'familias'}`);
          }
          if (personas !== null) {
            partesAfectacion.push(`${personas} persona(s)`);
          }
          if (viviendas !== null) {
            const compromisoTexto = rep.evaluacion?.nivelCompromisoVivienda
              ? ` (${formatearCompromisoVivienda(String(rep.evaluacion.nivelCompromisoVivienda))})`
              : '';
            partesAfectacion.push(`${viviendas} vivienda(s)${compromisoTexto}`);
          }
          detallesToast.push({
            label: 'Afectación',
            value: partesAfectacion.join(' | '),
          });
        }

        // Prioridad evaluada / sugerida
        if (
          payload.datos.prioridadSugerida &&
          payload.datos.prioridadSugerida !== payload.datos.prioridad
        ) {
          detallesToast.push({
            label: 'Ajuste de prioridad',
            value: `Asignada: ${prioridadTexto} (Sugerida por sistema: ${formatearPrioridad(payload.datos.prioridadSugerida)})`,
          });
        }

        // Acciones realizadas (sin duplicar el string generado de personas/viviendas)
        if (rep.accionesRealizadas && rep.accionesRealizadas.trim()) {
          detallesToast.push({
            label: 'Acciones realizadas',
            value: rep.accionesRealizadas.trim(),
          });
        } else if (payload.datos.justificacion && payload.datos.justificacion.trim()) {
          detallesToast.push({
            label: 'Observación en terreno',
            value: payload.datos.justificacion.trim(),
          });
        }
      }

      const mensajeBase = esCierre
        ? dictamenCierre === 'NO_ABORDABLE'
          ? `La patrulla cerró el incidente ${payload.datos.codigo || ''} declarándolo No Abordable.`
          : `La patrulla finalizó la verificación en ${payload.datos.codigo || ''}. Listo para despacho de cuadrilla.`
        : `Se registró una ${esRect ? 'rectificación' : 'evaluación inicial'
        } para el incidente ${payload.datos.codigo || ''}.`;

      const toastOptions = {
        icon: 'reporte' as const,
        codeBadge: payload.datos.codigo,
        priorityBadge: payload.datos.prioridad,
        dedupKey: `reporte-terreno:${payload.datos.id}:${rep.id || numVersion}`,
        details: detallesToast,
        action: {
          label: 'Ver incidente',
          onClick: () => setIncidenteSeleccionadoIdRef.current?.(payload.datos.id),
        },
      };

      if (dictamenCierre === 'NO_ABORDABLE' || payload.datos.prioridad === 'CRITICA') {
        showWarning(mensajeBase, tituloToast, toastOptions);
      } else {
        showInfo(mensajeBase, tituloToast, toastOptions);
      }

      refrescarKpisRef.current?.(false);
    },
    [cargarCuadrillas, mostrarToastCierreCuadrilla, showInfo, showWarning]
  );

  const ultimosToastsIncidenteRef = React.useRef<Map<string, number>>(new Map());
  const ultimasAceptacionesIncidenteRef = React.useRef<Map<string, number>>(new Map());

  const esToastIncidenteDuplicado = React.useCallback((clave: string, ventanaMs = 4000): boolean => {
    const ahora = Date.now();
    const ultimaVez = ultimosToastsIncidenteRef.current.get(clave);
    if (ultimaVez && ahora - ultimaVez < ventanaMs) {
      return true;
    }
    ultimosToastsIncidenteRef.current.set(clave, ahora);
    return false;
  }, []);

  const handleIncidenteCreadoSocket = React.useCallback(
    (payload: IncidenteCreadoPayload) => {
      const { datos } = payload;
      if (!datos) return;
      if (esToastIncidenteDuplicado(`creado:${datos.id}`)) return;

      showInfo(
        `Nuevo incidente ${datos.codigo} ingresado en ${datos.direccion || 'sector sin dirección'}.`,
        'Nuevo Incidente Reportado',
        {
          icon: 'incidente',
          codeBadge: datos.codigo,
          priorityBadge: datos.prioridad,
          dedupKey: `incidente-creado:${datos.id}`,
          entidadTipo: 'incidente',
          entidadId: datos.id,
          details: [
            { label: 'Tipología', value: datos.tipoAfectacion || 'No clasificada' },
            ...(datos.direccion ? [{ label: 'Ubicación', value: datos.direccion }] : []),
          ],
          action: {
            label: 'Ver incidente',
            onClick: () => setIncidenteSeleccionadoIdRef.current?.(datos.id),
          },
        }
      );

      refrescarKpisRef.current?.(false);
    },
    [showInfo, esToastIncidenteDuplicado]
  );

  const handleIncidenteActualizadoSocket = React.useCallback(
    (payload: IncidenteActualizadoPayload) => {
      const { datos } = payload;
      if (!datos) return;

      if (
        datos.id &&
        (datos.apoyoSolicitado === false ||
          datos.nuevoEstado === 'RESUELTO' ||
          datos.nuevoEstado === 'NO_ABORDABLE')
      ) {
        setAlertasApoyoActivas((prev) =>
          prev.filter((item) => item.incidenteId !== datos.id)
        );
      }

      if (payload.esSintetico) {
        refrescarKpisRef.current?.(false);
        return;
      }

      const tsRechazoIncidente = datos.id
        ? ultimosToastsRechazoRef.current.get(`rechazo-incidente:${datos.id}`)
        : undefined;
      if (tsRechazoIncidente && Date.now() - tsRechazoIncidente < 6000) {
        refrescarKpisRef.current?.(false);
        return;
      }

      const claveDedup = `act:${datos.id}:${datos.nuevoEstado}:${datos.tipoAfectacion || ''}:${datos.dictamen || ''}`;
      if (esToastIncidenteDuplicado(claveDedup)) return;

      const esNoAbordable =
        datos.nuevoEstado === 'NO_ABORDABLE' || datos.dictamen === 'NO_ABORDABLE';
      const esEventoTipologia = Boolean(datos.tipoAfectacion && datos.justificacion);

      if (!esNoAbordable && !esEventoTipologia) {
        const tsAceptacion = ultimasAceptacionesIncidenteRef.current.get(
          `${datos.id}:${datos.nuevoEstado}`
        );
        if (tsAceptacion && Date.now() - tsAceptacion < 6000) {
          return;
        }
      }

      if (esNoAbordable) {
        showWarning(
          `El incidente ${datos.codigo || ''} fue declarado No Abordable en terreno.`,
          'Incidente Declarado No Abordable',
          {
            icon: 'reporte',
            codeBadge: datos.codigo,
            priorityBadge: datos.prioridad,
            dedupKey: claveDedup,
            entidadTipo: 'incidente',
            entidadId: datos.id,
            details: [
              { label: 'Dictamen', value: 'No Abordable' },
              ...(datos.motivoNoAbordable
                ? [{ label: 'Motivo técnico', value: datos.motivoNoAbordable }]
                : []),
            ],
            action: {
              label: 'Ver incidente',
              onClick: () => setIncidenteSeleccionadoIdRef.current?.(datos.id),
            },
          }
        );
      } else if (esEventoTipologia) {
        const sinCambiosTipologia = datos.tipoAnterior
          ? !fueTipologiaModificada(datos.tipoAnterior, datos.tipoAfectacion)
          : esJustificacionSinCambios(datos.justificacion);

        showInfo(
          sinCambiosTipologia
            ? `La patrulla ratificó la tipología ${formatearTipologia(datos.tipoAfectacion)} sin modificaciones.`
            : `Tipología reclasificada a ${formatearTipologia(datos.tipoAfectacion)}.`,
          sinCambiosTipologia ? 'Tipología Confirmada en Terreno' : 'Reclasificación en Terreno',
          {
            icon: sinCambiosTipologia ? 'patrulla' : 'reclasificacion',
            codeBadge: datos.codigo,
            priorityBadge: datos.prioridad,
            dedupKey: claveDedup,
            details: [
              {
                label: sinCambiosTipologia ? 'Tipología constatada' : 'Nueva tipología',
                value: datos.tipoAfectacion || 'No especificada',
              },
              ...(datos.justificacion ? [{ label: 'Justificación', value: datos.justificacion }] : []),
            ],
            action: {
              label: 'Ver incidente',
              onClick: () => setIncidenteSeleccionadoIdRef.current?.(datos.id),
            },
          }
        );
      } else if (datos.nuevoEstado === 'RESUELTO') {
        showSuccess(
          `El incidente ${datos.codigo || ''} fue declarado Resuelto y archivado en las estadísticas comunales.`,
          'Incidente Resuelto',
          {
            icon: 'incidente',
            codeBadge: datos.codigo,
            priorityBadge: datos.prioridad,
            dedupKey: `resolucion-incidente:${datos.id}`,
            entidadTipo: 'incidente',
            entidadId: datos.id,
            details: datos.fechaCierre
              ? [
                  {
                    label: 'Fecha de cierre',
                    value: formatearFechaHoraChile(datos.fechaCierre),
                  },
                ]
              : undefined,
            action: {
              label: 'Ver incidente',
              onClick: () => setIncidenteSeleccionadoIdRef.current?.(datos.id),
            },
          }
        );
      } else {
        showInfo(
          `Incidente ${datos.codigo || ''} actualizado a estado ${formatearEstado(datos.nuevoEstado)}.`,
          'Actualización de Incidente',
          {
            icon: 'incidente',
            codeBadge: datos.codigo,
            priorityBadge: datos.prioridad,
            dedupKey: claveDedup,
            entidadTipo: 'incidente',
            entidadId: datos.id,
            persistirEnCentro: datos.nuevoEstado !== 'DERIVADO_CUADRANTE',
            action: {
              label: 'Ver incidente',
              onClick: () => setIncidenteSeleccionadoIdRef.current?.(datos.id),
            },
          }
        );
      }

      refrescarKpisRef.current?.(false);
    },
    [showInfo, showWarning, showSuccess, esToastIncidenteDuplicado]
  );

  const cargarEventosPrevencion = useCallback(() => {
    let isMounted = true;
    listarEventosPrevencion({ page: 1, limit: 100 })
      .then((res) => {
        if (isMounted && res.data) {
          // El mapa operativo solo muestra eventos preventivos activos (H78).
          setEventosPrevencion(
            res.data.filter(
              (ev) => ev.estado !== 'COMPLETADA' && ev.estado !== 'CANCELADA'
            )
          );
        }
      })
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, []);
  const cargarPatrullas = useCallback((usuarioId?: string) => {
    const ahora = Date.now();
    if (ahora - ultimaCargaPatrullasRef.current < 300) {
      return () => { };
    }
    ultimaCargaPatrullasRef.current = ahora;

    let isMounted = true;
    patrullasService
      .listar({ page: 1, limit: 100 }, usuarioId)
      .then((res) => {
        if (isMounted && res.exito && Array.isArray(res.data)) {
          setPatrullasOperativas(res.data);
        }
      })
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, []);

  const cargarEventosRecuperacion = useCallback(() => {
    let isMounted = true;
    listarEventosRecuperacion({ limite: 100 })
      .then((res) => {
        if (isMounted && res.data) {
          setEventosRecuperacion(res.data);
        }
      })
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleMisionRechazadaSocket = React.useCallback(
    (payload: MisionRechazadaPayload) => {
      const claveDedup = payload.misionId || payload.codigo;
      const ahora = Date.now();
      if (claveDedup) {
        const ultimaVez = ultimosToastsRechazoRef.current.get(claveDedup);
        if (ultimaVez && ahora - ultimaVez < 5000) {
          return;
        }
        ultimosToastsRechazoRef.current.set(claveDedup, ahora);
      }
      if (payload.incidenteId) {
        ultimosToastsRechazoRef.current.set(
          `rechazo-incidente:${payload.incidenteId}`,
          ahora
        );
      }

      const esCuadrilla =
        payload.tipoMision === 'ATENCION_CUADRILLA' ||
        Boolean(payload.cuadrillaId || payload.cuadrillaNombre);

      const unidadTexto = esCuadrilla
        ? payload.cuadrillaNombre
          ? `La cuadrilla ${payload.cuadrillaNombre}`
          : 'La cuadrilla operativa'
        : payload.patrullaNombre
          ? `La patrulla ${payload.patrullaNombre}`
          : 'La patrulla verificadora';

      const motivoTexto =
        payload.motivo || payload.justificacionRechazo || 'Sin justificación especificada';

      const incidenteTexto = payload.incidenteCodigo ? ` (${payload.incidenteCodigo})` : '';

      const estadoIncidenteFormateado = payload.incidenteEstado
        ? formatearEstado(payload.incidenteEstado)
        : null;
      const mensajeRechazo =
        payload.incidenteEstado === 'EN_ATENCION'
          ? `${unidadTexto} rechazó la misión ${payload.codigo}${incidenteTexto}. La unidad volvió a estado Disponible y el incidente se mantiene En Atención para reasignar el apoyo.`
          : esCuadrilla
            ? `${unidadTexto} rechazó la misión asignada${incidenteTexto}. La unidad volvió a estado Disponible y la emergencia quedó lista para reasignación.`
            : estadoIncidenteFormateado
              ? `${unidadTexto} rechazó la misión asignada${incidenteTexto}. El incidente ha vuelto a estado ${estadoIncidenteFormateado} para su reasignación táctica.`
              : `${unidadTexto} rechazó la misión asignada${incidenteTexto}. El incidente retorna a estado Reportado para su reasignación táctica.`;

      showWarning(
        mensajeRechazo,
        esCuadrilla ? 'Misión Rechazada por Cuadrilla' : 'Misión Rechazada por Patrulla',
        {
          icon: 'rechazo',
          codeBadge: payload.incidenteCodigo || payload.codigo,
          dedupKey: `mision-rechazada:${payload.misionId || payload.codigo}`,
          details: [
            {
              label: esCuadrilla ? 'Cuadrilla' : 'Patrulla',
              value:
                (esCuadrilla ? payload.cuadrillaNombre : payload.patrullaNombre) ||
                unidadTexto,
            },
            { label: 'Misión', value: payload.codigo },
            { label: 'Motivo de rechazo', value: motivoTexto },
            ...(payload.incidenteCodigo
              ? [{ label: 'Incidente', value: payload.incidenteCodigo }]
              : []),
            ...(estadoIncidenteFormateado
              ? [{ label: 'Estado del incidente', value: estadoIncidenteFormateado }]
              : []),
          ],
          ...(payload.incidenteId
            ? {
              action: {
                label: 'Ver incidente',
                onClick: () => setIncidenteSeleccionadoIdRef.current?.(payload.incidenteId!),
              },
            }
            : {}),
        }
      );

      refrescarKpisRef.current?.(false);
      if (esCuadrilla) {
        cargarCuadrillas();
      }
    },
    [showWarning, cargarCuadrillas]
  );

  const handleCuadrillaActualizadaSocket = React.useCallback(
    (payload: CuadrillaActualizadaPayload) => {
      const estadoNorm = payload.estado.toUpperCase();
      const esDisponible = estadoNorm === 'DISPONIBLE';
      const esEnMision = estadoNorm === 'EN_MISION';
      setCuadrillasOperativas((prev) => {
        const existe = prev.some((c) => c.id === payload.id);
        if (!existe) return prev;
        return prev.map((c) =>
          c.id === payload.id
            ? {
                ...c,
                estado: payload.estado as CuadrillaItem['estado'],
                nombre: payload.nombre || c.nombre,
                misionActiva: esDisponible
                  ? undefined
                  : esEnMision && c.misionActiva
                    ? { ...c.misionActiva, estado: 'EN_CURSO' }
                    : c.misionActiva,
              }
            : c
        );
      });
      if (esDisponible) {
        cargarCuadrillas();
      }
    },
    [cargarCuadrillas]
  );

  const handleMisionAceptadaSocket = React.useCallback(
    (_payload: MisionActualizadaPayload) => {
      void _payload;
      refrescarKpisRef.current?.(false);
      cargarCuadrillas();
    },
    [cargarCuadrillas]
  );

  const handleMisionActualizadaSocket = React.useCallback(
    (payload: MisionActualizadaPayload) => {
      const estadoNorm = (payload.estado || '').toUpperCase();
      const codigoHito =
        typeof payload.hito === 'string'
          ? payload.hito.toUpperCase()
          : payload.hito && typeof payload.hito === 'object' && typeof payload.hito.hito === 'string'
            ? payload.hito.hito.toUpperCase()
            : '';

      if (estadoNorm === 'EN_CURSO' && (!codigoHito || codigoHito === 'MISION_ACEPTADA')) {
        const esCuadrilla = payload.tipoMision === 'ATENCION_CUADRILLA';
        const misionIdRef = payload.misionId || payload.id || payload.codigo;
        const incId = payload.incidenteId;
        const estadoIncidenteObjetivo = esCuadrilla ? 'EN_ATENCION' : 'VERIFICANDO';

        if (incId) {
          ultimasAceptacionesIncidenteRef.current.set(
            `${incId}:${estadoIncidenteObjetivo}`,
            Date.now()
          );
          esToastIncidenteDuplicado(`act:${incId}:${estadoIncidenteObjetivo}::`);
        }

        const tituloToast = esCuadrilla
          ? 'Asignación Aceptada por Cuadrilla'
          : 'Misión Aceptada por Patrulla';
        const nombreUnidad = esCuadrilla
          ? formatearNombreCuadrilla(payload.cuadrillaNombre)
          : formatearNombrePatrulla(payload.patrullaNombre);
        const mensajeToast = esCuadrilla
          ? `${nombreUnidad} aceptó la asignación${payload.codigo ? ` (${payload.codigo})` : ''} e inicia desplazamiento al incidente.`
          : `${nombreUnidad} aceptó la misión${payload.codigo ? ` (${payload.codigo})` : ''} e inicia verificación en terreno.`;

        showInfo(mensajeToast, tituloToast, {
          icon: esCuadrilla ? 'cuadrilla' : 'patrulla',
          codeBadge: payload.incidenteCodigo || payload.codigo || undefined,
          priorityBadge: payload.prioridad || undefined,
          dedupKey: `mision-aceptada:${misionIdRef}`,
          details: [
            { label: esCuadrilla ? 'Cuadrilla' : 'Patrulla', value: nombreUnidad },
            ...(payload.codigo ? [{ label: 'Misión', value: payload.codigo }] : []),
            {
              label: 'Estado Incidente',
              value: esCuadrilla ? 'En Atención' : 'Verificando',
            },
          ],
          action: incId
            ? {
                label: 'Ver incidente',
                onClick: () => setIncidenteSeleccionadoIdRef.current?.(incId),
              }
            : undefined,
        });

        refrescarKpisRef.current?.(false);
        cargarCuadrillas();
        return;
      }

      if (estadoNorm === 'COMPLETADA') {
        if (
          payload.tipoMision === 'ATENCION_CUADRILLA' &&
          payload.incidenteId &&
          payload.reporteTerreno
        ) {
          mostrarToastCierreCuadrilla({
            incidenteId: payload.incidenteId,
            codigo: payload.incidenteCodigo,
            reporte: payload.reporteTerreno,
            misionId: payload.misionId || payload.id,
          });
        }
        refrescarKpisRef.current?.(false);
        cargarCuadrillas();
      }
    },
    [cargarCuadrillas, esToastIncidenteDuplicado, mostrarToastCierreCuadrilla, showInfo]
  );

  const handleRecursoActualizadoSocket = React.useCallback(
    (payload: RecursoActualizadoPayload) => {
      const estadoNorm = (payload.estado || '').toUpperCase();
      if (estadoNorm === 'BAJO_STOCK' || estadoNorm === 'NO_DISPONIBLE') {
        const nombreRecurso = payload.nombre || 'Recurso del inventario';
        const detalleStock =
          typeof payload.cantidadDisponible === 'number'
            ? `${payload.cantidadDisponible} disponible(s)`
            : `Estado: ${formatearEstado(estadoNorm)}`;

        showWarning(
          `El recurso "${nombreRecurso}" pasó a estado ${formatearEstado(estadoNorm)} tras consumo reportado en terreno.`,
          estadoNorm === 'BAJO_STOCK' ? 'Alerta de Bajo Stock' : 'Recurso Sin Disponibilidad',
          {
            icon: 'inventario',
            dedupKey: `recurso-alerta:${payload.id}:${estadoNorm}`,
            details: [
              { label: 'Recurso', value: nombreRecurso },
              { label: 'Disponibilidad', value: detalleStock },
            ],
          }
        );
      }
    },
    [showWarning]
  );

  const handleMisionApoyoSolicitadoSocket = React.useCallback(
    (payload: MisionApoyoSolicitadoPayload) => {
      if (payload.requiereApoyoAdicional === false) {
        setAlertasApoyoActivas((prev) =>
          prev.filter(
            (item) =>
              item.incidenteId !== payload.incidenteId &&
              item.misionId !== payload.misionId
          )
        );
        return;
      }

      const claveDedup = `apoyo-solicitado:${payload.reporteId || payload.misionId}:${payload.solicitadoEn}`;
      const ahora = Date.now();
      const ultimaVez = ultimosToastsReporteRef.current.get(claveDedup);
      if (ultimaVez && ahora - ultimaVez < 4000) {
        return;
      }
      ultimosToastsReporteRef.current.set(claveDedup, ahora);

      setAlertasApoyoActivas((prev) => {
        const yaExiste = prev.some(
          (a) =>
            (payload.reporteId && a.reporteId === payload.reporteId) ||
            (a.misionId === payload.misionId && a.solicitadoEn === payload.solicitadoEn)
        );
        if (yaExiste) return prev;
        return [payload, ...prev].slice(0, 5);
      });

      const nombreCuadrilla = payload.cuadrillaNombre
        ? formatearNombreCuadrilla(payload.cuadrillaNombre)
        : 'Cuadrilla en terreno';
      const refObjetivo = payload.incidenteCodigo || payload.misionCodigo || 'la faena en curso';
      const detalleTexto =
        payload.detalleApoyoRequerido?.trim() || 'Refuerzo adicional solicitado desde terreno';

      const detallesApoyo: Array<{ label: string; value: string }> = [
        { label: 'Cuadrilla', value: nombreCuadrilla },
        ...(payload.misionCodigo ? [{ label: 'Misión', value: payload.misionCodigo }] : []),
        ...(payload.evaluadorNombre
          ? [{ label: 'Solicitado por', value: payload.evaluadorNombre }]
          : []),
        ...(payload.requiereCuadrillaAdicional
          ? [{ label: 'Escalamiento', value: 'Cuadrilla adicional solicitada' }]
          : []),
        { label: 'Requerimiento', value: detalleTexto },
      ];

      const notificarToast = payload.requiereCuadrillaAdicional ? showError : showWarning;
      notificarToast(
        payload.requiereCuadrillaAdicional
          ? `${nombreCuadrilla} solicitó una cuadrilla adicional urgente en ${refObjetivo}.`
          : `${nombreCuadrilla} solicitó apoyo adicional en ${refObjetivo}.`,
        payload.requiereCuadrillaAdicional
          ? 'Cuadrilla Adicional Solicitada en Terreno'
          : 'Apoyo Adicional Solicitado en Terreno',
        {
          durationMs: 12000,
          icon: 'cuadrilla',
          codeBadge: payload.incidenteCodigo || payload.misionCodigo || undefined,
          priorityBadge: payload.prioridadAlerta || 'ALTA',
          dedupKey: `toast-apoyo:${payload.reporteId || payload.misionId}`,
          details: detallesApoyo,
          action: payload.incidenteId
            ? {
                label: 'Ver incidente',
                onClick: () => setIncidenteSeleccionadoIdRef.current?.(payload.incidenteId!),
              }
            : payload.misionId
              ? {
                  label: 'Ver misión',
                  onClick: () => setMisionSeleccionadaId(payload.misionId),
                }
              : undefined,
        }
      );
    },
    [showError, showWarning]
  );


  const handleAsistenciaSocialCreadaSocket = React.useCallback(
    (payload: AsistenciaSocialSocketPayload) => {
      const detallesToast: Array<{ label: string; value: string }> = [
        { label: 'Evento Social', value: payload.codigo || payload.id },
        { label: 'Estado', value: formatearEstado(payload.estado) },
      ];
      if (payload.asistenteSocialNombre) {
        detallesToast.push({
          label: 'Asistente Social',
          value: payload.asistenteSocialNombre,
        });
      }

      showSuccess(
        `El incidente fue derivado a Asistencia Social (DGRD) para levantamiento de Ficha FIBE.`,
        'Derivación a Asistencia Social',
        {
          icon: 'asistencia_social',
          dedupKey: `asoc-creada:${payload.id}`,
          details: detallesToast,
        }
      );
    },
    [showSuccess]
  );
  const handleSolicitudApoyoSocket = React.useCallback(() => {
    setSolicitudesApoyoRefreshSignal((prev) => prev + 1);
  }, []);

  const {
    userId,
    setUserId,
    columnas,
    paginacionColumna,
    cargando,
    cargandoColumna,
    error,
    esForbidden,
    filtros,
    setFiltros,
    errorRangoFechas,
    estadosVisibles,
    limpiarFiltros,
    cargarMas,
    recargar,
    moverIncidenteAEstado,
    marcarIncidenteMisionDespachada,
    marcarIncidenteDerivadoSocial,
    conectado,
    ultimoEvento,
    totalIncidentesVisibles,
    incidenteSeleccionadoId,
    setIncidenteSeleccionadoId,
    trazabilidadPorIncidente,
  } = useIncidentesKanban({
    enabled: puedeVerKanban,
    esRestringidoACuadrante,
    cuadranteRestringidoId: cuadranteIdUsuario,
    ocultarReportados,
    puedeGestionarSolicitudesApoyo,
    onSolicitudApoyoCreada: handleSolicitudApoyoSocket,
    onSolicitudApoyoActualizada: handleSolicitudApoyoSocket,
    onMisionRechazada: handleMisionRechazadaSocket,
    onMisionAceptada: handleMisionAceptadaSocket,
    onMisionActualizada: handleMisionActualizadaSocket,
    onMisionApoyoSolicitado: handleMisionApoyoSolicitadoSocket,
    onCuadrillaActualizada: handleCuadrillaActualizadaSocket,
    onRecursoActualizado: handleRecursoActualizadoSocket,
    onReporteTerrenoRecibido: handleReporteTerrenoRecibido,
    onIncidenteCreadoSocket: handleIncidenteCreadoSocket,
    onIncidenteActualizadoSocket: handleIncidenteActualizadoSocket,
    onAsistenciaSocialCreada: handleAsistenciaSocialCreadaSocket,
    onEventoAtpVinculado: () => {
      void recargarRef.current?.();
    },
  });
  useEffect(() => {
    recargarRef.current = recargar;
  }, [recargar]);

  useEffect(() => {
    setIncidenteSeleccionadoIdRef.current = setIncidenteSeleccionadoId;
  }, [setIncidenteSeleccionadoId]);

  useEffect(() => {
    if (!puedeVerMapa) return;
    const cancelCuadrillas = cargarCuadrillas();
    const cancelPatrullas = cargarPatrullas(userId);
    const cancelRecuperacion =
      puedeVerKanban || puedeLeerRecuperacion ? cargarEventosRecuperacion() : undefined;
    const cancelPrevencion =
      puedeLeerPrevencion ? cargarEventosPrevencion() : undefined;
    return () => {
      cancelCuadrillas?.();
      cancelPatrullas?.();
      cancelRecuperacion?.();
      cancelPrevencion?.();
    };
  }, [
    puedeVerMapa,
    puedeVerKanban,
    puedeLeerRecuperacion,
    puedeLeerPrevencion,
    userId,
    cargarCuadrillas,
    cargarPatrullas,
    cargarEventosRecuperacion,
    cargarEventosPrevencion,
  ]);

  const limpiarQueryParamDetalle = useCallback(
    (claves: string[]) => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      let cambiado = false;
      claves.forEach((clave) => {
        if (params.has(clave)) {
          params.delete(clave);
          cambiado = true;
        }
      });
      if (!cambiado) return;
      const qs = params.toString();
      const nuevaUrl = qs ? `${pathname}?${qs}` : pathname;
      window.history.replaceState(null, '', nuevaUrl);
    },
    [pathname]
  );

  // CA-5 (BUG-H22-WEB-03): Abrir incidente o misión automáticamente si se accede por query param
  const incidenteIdParam = searchParams?.get('incidenteId') || searchParams?.get('incidente');
  useEffect(() => {
    if (incidenteIdParam) {
      setIncidenteSeleccionadoId(incidenteIdParam);
    }
  }, [incidenteIdParam, setIncidenteSeleccionadoId]);

  const misionIdParam = searchParams?.get('misionId') || searchParams?.get('mision');
  useEffect(() => {
    if (!misionIdParam) return;
    let activo = true;
    queueMicrotask(() => {
      if (activo) {
        setMisionSeleccionadaId(misionIdParam);
      }
    });
    return () => {
      activo = false;
    };
  }, [misionIdParam]);

  // Actualizar cuadrillas operativas ante eventos socket en tiempo real (BUG-H22-WEB-04)
  useEffect(() => {
    if (ultimoEvento) {
      return cargarCuadrillas();
    }
  }, [ultimoEvento, cargarCuadrillas]);

  const {
    kpis,
    cargando: cargandoKpis,
    cuadranteId,
    setCuadranteId,
    cuadrantes,
    refrescarKpis,
    conectado: conectadoKpis,
  } = useIncidentesKpis({
    userId,
    enabled: puedeVerKanban,
    esRestringidoACuadrante,
    cuadranteRestringidoId: cuadranteIdUsuario,
  });

  useAplicarCuadranteInicial({
    onAplicar: ({ cuadranteId: cuadranteInicial }) => {
      if (!cuadranteId) {
        setCuadranteId(cuadranteInicial);
      }
    },
  });

  useEffect(() => {
    refrescarKpisRef.current = refrescarKpis;
  }, [refrescarKpis]);

  const toastsCierrePrevencionRef = useRef<Map<string, number>>(new Map());
  const notificarCierrePrevencion = (
    eventoId: string | null,
    codigo: string | null,
    cancelado = false
  ) => {
    const clave = eventoId || codigo || 'evento-prevencion';
    const ahora = Date.now();
    const ultimo = toastsCierrePrevencionRef.current.get(clave);
    if (ultimo && ahora - ultimo < 4000) {
      return;
    }
    toastsCierrePrevencionRef.current.set(clave, ahora);
    const detalleCodigo = codigo ? ` (${codigo})` : '';
    if (cancelado) {
      showInfo(
        `El evento preventivo${detalleCodigo} fue cancelado y retirado del mapa operativo.`,
        'Evento Preventivo Cancelado'
      );
    } else {
      showSuccess(
        `Mitigación concluida${detalleCodigo}. El evento fue retirado del mapa operativo y las unidades liberadas quedaron disponibles.`,
        'Mitigación Concluida'
      );
    }
  };

  // Hook de tiempo real para eventos de prevención (HU-30 / HU-77 / HU-33 / H78)
  usePrevencionSocket({
    onPrevencionCreada: (nuevoEvento) => {
      setEventosPrevencion((prev) => {
        const existe = prev.some((e) => e.id === nuevoEvento.id);
        if (existe) return prev;
        return [nuevoEvento, ...prev];
      });
      showInfo(
        `Nuevo operativo preventivo registrado en ${nuevoEvento.sector || 'sector asignado'}.`,
        'Operación Preventiva en Vivo',
        {
          icon: 'operativo',
          codeBadge: nuevoEvento.codigo,
          details: [
            { label: 'Sector', value: nuevoEvento.sector || 'No especificado' },
            ...(nuevoEvento.puntoCritico?.nombre ? [{ label: 'Punto crítico', value: nuevoEvento.puntoCritico.nombre }] : []),
          ],
        }
      );
    },
    onPrevencionActualizada: (payload) => {
      const obj = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
      const eventoObj =
        obj && 'evento' in obj && typeof obj.evento === 'object' && obj.evento !== null
          ? (obj.evento as Partial<EventoPrevencionListItemDTO>)
          : null;
      const rawEv = (eventoObj || obj) as Partial<EventoPrevencionListItemDTO> | null;
      const evId = rawEv?.id || (obj?.id ? String(obj.id) : null);
      const accion = typeof obj?.accion === 'string' ? obj.accion : undefined;
      const estadoEvento = rawEv?.estado;
      const esCierre =
        accion === 'CERRADA' ||
        estadoEvento === 'COMPLETADA' ||
        estadoEvento === 'CANCELADA';

      if (evId && esCierre) {
        setEventosPrevencion((prev) => prev.filter((item) => item.id !== evId));
        notificarCierrePrevencion(
          evId,
          rawEv?.codigo ?? null,
          estadoEvento === 'CANCELADA'
        );
        ultimaCargaPatrullasRef.current = 0;
        ultimaCargaCuadrillasRef.current = 0;
        void cargarPatrullas(userId);
        void cargarCuadrillas();
        return;
      }

      if (evId) {
        const rootMision = (obj?.mision ?? rawEv?.mision) as EventoPrevencionListItemDTO['mision'] | undefined;
        const rootPatrulla = (obj?.patrulla ?? rawEv?.patrulla) as EventoPrevencionListItemDTO['patrulla'] | undefined;
        const rootRecursos = (obj?.recursos ?? rawEv?.recursos) as RecursoAsignadoPrevencionDTO[] | undefined;

        const misionActualizada: EventoPrevencionListItemDTO['mision'] | undefined = rootMision
          ? {
            id: rootMision.id,
            codigo: rootMision.codigo,
            titulo: rootMision.titulo,
            estado: rootMision.estado,
            tipoMision: rootMision.tipoMision,
            fechaInicio: rootMision.fechaInicio ?? null,
            fechaCierre: rootMision.fechaCierre ?? null,
          }
          : undefined;

        setEventosPrevencion((prev) => {
          const existe = prev.some((item) => item.id === evId);
          if (!existe) {
            void cargarEventosPrevencion();
            return prev;
          }
          return prev.map((item) => {
            if (item.id !== evId) return item;
            const actualizado: EventoPrevencionListItemDTO = {
              id: item.id,
              codigo: rawEv?.codigo || item.codigo,
              nombre: rawEv?.nombre || item.nombre,
              descripcion: rawEv?.descripcion !== undefined ? rawEv.descripcion : item.descripcion,
              sector: rawEv?.sector !== undefined ? rawEv.sector : item.sector,
              direccionTexto:
                rawEv?.direccionTexto !== undefined ? rawEv.direccionTexto : item.direccionTexto,
              prioridad: rawEv?.prioridad || item.prioridad,
              estado: rawEv?.estado || item.estado,
              latitud: rawEv?.latitud ?? item.latitud,
              longitud: rawEv?.longitud ?? item.longitud,
              ubicacionGeoJson: 'ubicacionGeoJson' in item ? (item.ubicacionGeoJson ?? null) : null,
              cuadrante: item.cuadrante,
              puntoCritico: item.puntoCritico
                ? {
                  ...item.puntoCritico,
                  latitud: item.puntoCritico.latitud ?? item.latitud,
                  longitud: item.puntoCritico.longitud ?? item.longitud,
                }
                : null,
              patrulla: (rootPatrulla !== undefined ? rootPatrulla : item.patrulla) ?? null,
              cuadrilla: 'cuadrilla' in item ? (item.cuadrilla ?? null) : null,
              mision:
                misionActualizada !== undefined
                  ? misionActualizada
                  : item.mision
                    ? {
                      id: item.mision.id,
                      codigo: item.mision.codigo,
                      titulo: item.mision.titulo,
                      estado: item.mision.estado,
                      tipoMision: item.mision.tipoMision,
                      fechaInicio: 'fechaInicio' in item.mision ? item.mision.fechaInicio : null,
                      fechaCierre: 'fechaCierre' in item.mision ? item.mision.fechaCierre : null,
                    }
                    : null,
              recursos: Array.isArray(rootRecursos) ? rootRecursos : item.recursos,
              fechaEstimadaFin:
                rawEv?.fechaEstimadaFin !== undefined
                  ? rawEv.fechaEstimadaFin
                  : item.fechaEstimadaFin,
              creadoPorId: item.creadoPorId,
              actualizadoPorId: item.actualizadoPorId,
              creadoEn: item.creadoEn,
              actualizadoEn: rawEv?.actualizadoEn || item.actualizadoEn,
            };
            return actualizado;
          });
        });
      }
    },
    onPuntoCriticoActualizado: (payload) => {
      const obj =
        payload && typeof payload === 'object'
          ? (payload as Record<string, unknown>)
          : null;
      if (!obj) return;

      const accion = typeof obj.accion === 'string' ? obj.accion : undefined;
      const estadoEvento =
        typeof obj.estadoEvento === 'string' ? obj.estadoEvento : undefined;
      const esCierre =
        accion === 'EVENTO_PREVENCION_CERRADO' ||
        estadoEvento === 'COMPLETADA' ||
        estadoEvento === 'CANCELADA';
      if (!esCierre) return;

      const eventoPrevencionId =
        typeof obj.eventoPrevencionId === 'string' ? obj.eventoPrevencionId : null;
      const codigo =
        typeof obj.eventoPrevencionCodigo === 'string'
          ? obj.eventoPrevencionCodigo
          : null;
      if (eventoPrevencionId || codigo) {
        setEventosPrevencion((prev) =>
          prev.filter(
            (item) =>
              !(
                (eventoPrevencionId && item.id === eventoPrevencionId) ||
                (codigo && item.codigo === codigo)
              )
          )
        );
        notificarCierrePrevencion(
          eventoPrevencionId,
          codigo,
          estadoEvento === 'CANCELADA'
        );
      }
      ultimaCargaPatrullasRef.current = 0;
      ultimaCargaCuadrillasRef.current = 0;
      void cargarPatrullas(userId);
      void cargarCuadrillas();
    },
    onPatrullaActualizada: () => {
      void cargarPatrullas(userId);
    },
  });

  // Deduplicación de notificaciones Toast por evento WebSocket (evita repetidos entre salas)
  const toastsRecientesRef = useRef<Map<string, number>>(new Map());
  const debeMostrarToastRecuperacion = useCallback((clave: string): boolean => {
    const ahora = Date.now();
    const ultimo = toastsRecientesRef.current.get(clave);
    if (ultimo && ahora - ultimo < 3000) {
      return false;
    }
    toastsRecientesRef.current.set(clave, ahora);
    for (const [k, ts] of toastsRecientesRef.current.entries()) {
      if (ahora - ts > 10000) {
        toastsRecientesRef.current.delete(k);
      }
    }
    return true;
  }, []);

  // Hook de tiempo real para eventos de recuperación (HU-29, HU-32, HU-74, HU-75)
  useRecuperacionSocket({
    onRecuperacionCreada: (nuevoEvento) => {
      setEventosRecuperacion((prev) => {
        const existe = prev.some((e) => e.id === nuevoEvento.id);
        if (existe) return prev;
        return [nuevoEvento, ...prev];
      });
      if (debeMostrarToastRecuperacion(`creada:${nuevoEvento.id}`)) {
        showInfo(
          `Nuevo operativo de recuperación en ${nuevoEvento.sector}.`,
          'Operación Territorial en Vivo',
          {
            icon: 'operativo',
            codeBadge: nuevoEvento.codigo,
            details: [
              { label: 'Sector', value: nuevoEvento.sector },
              ...(nuevoEvento.nombre ? [{ label: 'Operativo', value: nuevoEvento.nombre }] : []),
            ],
          }
        );
      }
    },
    onRecuperacionActualizada: (payload) => {
      const obj = payload && typeof payload === 'object' ? (payload as unknown as Record<string, unknown>) : null;
      const eventoObj =
        obj && 'evento' in obj && typeof obj.evento === 'object' && obj.evento !== null
          ? (obj.evento as Record<string, unknown>)
          : null;
      const dataObj =
        obj && 'data' in obj && typeof obj.data === 'object' && obj.data !== null
          ? (obj.data as Record<string, unknown>)
          : null;
      const ev = (eventoObj || dataObj || obj) as (EventoRecuperacionResponse & { accion?: string }) | null;
      if (!ev?.id) return;

      const accion = ev.accion ?? (obj?.accion as string | undefined);
      const esFinalizado =
        accion === 'CERRADA' ||
        ev.estado === 'COMPLETADA' ||
        ev.estado === 'CANCELADA';

      const rootMision = obj?.mision ?? (dataObj?.mision as unknown);
      const rootPatrulla = obj?.patrulla ?? (dataObj?.patrulla as unknown);
      const rootRecursos = (obj?.recursos ?? dataObj?.recursos ?? obj?.recursosAsignados) as RecursoAsignadoItem[] | undefined;

      setEventosRecuperacion((prev) => {
        if (esFinalizado) {
          return prev.filter((item) => item.id !== ev.id);
        }
        const existe = prev.some((item) => item.id === ev.id);
        if (!existe) return prev;
        return prev.map((item) => {
          if (item.id !== ev.id) return item;
          const updated = { ...item, ...ev };
          if (rootMision !== undefined) {
            updated.mision = rootMision as EventoRecuperacionResponse['mision'];
          }
          if (rootPatrulla !== undefined) {
            updated.patrulla = rootPatrulla as EventoRecuperacionResponse['patrulla'];
          }
          if (rootRecursos !== undefined && Array.isArray(rootRecursos)) {
            updated.recursos = rootRecursos;
            updated.recursosAsignados = rootRecursos;
          }
          return updated;
        });
      });

      const claveToast = `act:${ev.id}:${accion || ev.estado}:${ev.actualizadoEn || ''}`;
      if (!debeMostrarToastRecuperacion(claveToast)) {
        return;
      }

      if (esFinalizado) {
        showInfo(
          `Operativo de recuperación ${ev.codigo} concluido en ${ev.sector}.`,
          'Operativo Concluido'
        );
      } else if (accion === 'REPORTE_TERRENO') {
        showInfo(
          `La patrulla reportó el cierre en terreno para ${ev.codigo} (${ev.sector}). Listo para confirmar en Centro de Mando.`,
          'Cierre Reportado desde Terreno'
        );
      } else if (accion === 'EN_EJECUCION') {
        showInfo(
          `El operativo ${ev.codigo} (${ev.sector}) pasó a En Ejecución.`,
          'Operativo en Ejecución'
        );
      }
    },
  });

  // Lista plana de incidentes para visualizar en el mapa táctico
  const todosLosIncidentes = useMemo(() => {
    return Object.values(columnas).flat();
  }, [columnas]);

  // Manejo de cambio de cuadrante sincronizado entre KPIs y Kanban
  const handleCuadranteChange = (nuevaCuadranteId: string) => {
    if (esRestringidoACuadrante) return;
    setCuadranteId(nuevaCuadranteId);
    setFiltros({
      ...filtros,
      cuadranteId: nuevaCuadranteId || undefined,
    });
  };

  // Manejo de clic en tarjeta de estado
  const handleSelectEstado = (estado: EstadoIncidente) => {
    if (estadoEnfocado === estado) {
      setEstadoEnfocado(null);
      if (filtros.estado === estado) {
        setFiltros({
          ...filtros,
          estado: 'TODOS',
        });
      }
    } else {
      setEstadoEnfocado(estado);
      if (filtros.estado && filtros.estado !== 'TODOS' && filtros.estado !== estado) {
        setFiltros({
          ...filtros,
          estado,
          soloHoy: true,
          fechaDesde: undefined,
          fechaHasta: undefined,
        });
      } else if (!filtros.soloHoy) {
        setFiltros({
          ...filtros,
          soloHoy: true,
          fechaDesde: undefined,
          fechaHasta: undefined,
        });
      }

      setColumnasColapsadas((prev) =>
        prev[estado] ? { ...prev, [estado]: false } : prev
      );

      setTimeout(() => {
        const colEl = document.getElementById(`kanban-col-${estado}`);
        if (colEl) {
          colEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }, 50);
    }
  };

  const handleRefrescoCompleto = () => {
    refrescarKpis(true);
    recargar();
    cargarCuadrillas();
    cargarEventosPrevencion();
    cargarPatrullas(userId);
    cargarEventosRecuperacion();
    setRefreshKeyPrevencion((k) => k + 1);
  };

  const handleLimpiarPuntoEnfocado = useCallback(() => {
    setPuntoEnfocadoMapa(null);
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    params.delete('lat');
    params.delete('lng');
    params.delete('etiqueta');
    const qs = params.toString();
    window.history.replaceState(null, '', qs ? `${pathname}?${qs}` : pathname);
  }, [pathname]);

  const handleVerEnMapaHito = useCallback(
    (coordenada: CoordenadaHitoMapa) => {
      setMisionSeleccionadaId(null);
      setMisionesModalAbierto(false);
      setPatrullasModalAbierto(false);
      setIncidenteSeleccionadoId(null);
      setHitoMapaCentrar((prev) => ({
        ...coordenada,
        seq: (prev?.seq ?? 0) + 1,
      }));
      cambiarVistaActiva('mapa');
    },
    [cambiarVistaActiva, setIncidenteSeleccionadoId]
  );

  const contadoresPorEstado = useMemo(() => {
    const mapa: Record<string, number> = {
      TODOS: totalIncidentesVisibles,
    };
    Object.entries(columnas).forEach(([estado, items]) => {
      mapa[estado] = items.length;
    });
    return mapa;
  }, [columnas, totalIncidentesVisibles]);

  return (
    <div className={styles.pageContainer}>
      <CentroMandoHeader
        totalIncidentesVisibles={totalIncidentesVisibles}
        conectado={conectado}
        userId={userId}
        setUserId={setUserId}
        onAbrirMisiones={
          puedeVerKanban || puedeLeerMisiones ? () => setMisionesModalAbierto(true) : undefined
        }
        onAbrirPatrullas={puedeVerKanban ? () => setPatrullasModalAbierto(true) : undefined}
        onOpenCrearPrevencion={
          puedeCrearEventoAtp ? () => setModalPrevencionAbierto(true) : undefined
        }
        onOpenCrearRecuperacion={
          puedeCrearEventoAtp ? () => setModalRecuperacionAbierto(true) : undefined
        }
        puedeVerEventosAtp={puedeLeerEventoAtp}
        puedeCrearEventoAtp={puedeCrearEventoAtp}
        cuadranteRestringidoNombre={
          esRestringidoACuadrante ? cuadranteNombreUsuario : null
        }
        onAbrirSolicitarApoyo={
          puedeCrearSolicitudApoyo
            ? () => setModalSolicitarApoyoAbierto(true)
            : undefined
        }
      />

      {esForbidden &&
        vistaActiva === 'kanban' &&
        !puedeLeerSolicitudesApoyo &&
        !puedeLeerRecuperacion &&
        !puedeVerMapa &&
        !puedeLeerPrevencion &&
        !puedeLeerMisiones ? (
        <AccesoDenegadoState
          modulo="el Centro de Mando"
          mensajePersonalizado="No cuenta con los permisos necesarios para acceder a esta sección. Si requiere acceso, puede solicitarlos a un administrador."
          botonVolverHref="/callcenter"
          botonVolverTexto="Ir a Bandeja de Avisos"
        />
      ) : (
        <>
          {/* Selector de visualización jerárquico (nivel superior) */}
          <CentroMandoTabs
            vistaActiva={vistaActiva}
            onCambiarVista={cambiarVistaActiva}
            mostrarKanban={puedeVerKanban}
            mostrarMapa={puedeVerMapa}
            mostrarApoyo={puedeLeerSolicitudesApoyo}
            mostrarPrevencion={puedeLeerPrevencion}
            mostrarRecuperacion={puedeLeerRecuperacion}
            mostrarHistorial={puedeLeerMisiones}
          />

          {vistaActiva === 'kanban' && !esForbidden && puedeVerKanban && (
            <>
              <IncidentesKpiCards
                kpis={kpis}
                cargando={cargandoKpis}
                cuadranteId={
                  esRestringidoACuadrante && cuadranteIdUsuario
                    ? cuadranteIdUsuario
                    : cuadranteId
                }
                onCuadranteChange={handleCuadranteChange}
                cuadrantes={cuadrantes}
                onRefrescar={handleRefrescoCompleto}
                estadoSeleccionado={estadoEnfocado}
                onSelectEstado={handleSelectEstado}
                conectado={conectadoKpis || conectado}
                esRestringidoACuadrante={esRestringidoACuadrante}
                cuadranteFijoNombre={cuadranteNombreUsuario}
                ocultarReportados={ocultarReportados}
              />

              <KanbanFiltros
                filtros={filtros}
                onFiltrosChange={setFiltros}
                onLimpiarFiltros={limpiarFiltros}
                onRecargar={handleRefrescoCompleto}
                contadoresPorEstado={contadoresPorEstado}
                cargando={cargando}
                esRestringidoACuadrante={esRestringidoACuadrante}
                ocultarReportados={ocultarReportados}
                errorRangoFechas={errorRangoFechas}
              />
            </>
          )}

          {error &&
            !esForbidden &&
            vistaActiva !== 'recuperacion' &&
            vistaActiva !== 'prevencion' &&
            vistaActiva !== 'historial' && (
            <div style={{ marginBottom: 'var(--space-3)' }}>
              <InlineNotice variant="error">
                {error}
              </InlineNotice>
            </div>
          )}

          {alertasApoyoActivas.length > 0 && (
            <div
              data-testid="banner-alertas-apoyo-kanban"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2, 8px)',
                marginBottom: 'var(--space-3, 12px)',
              }}
            >
              {alertasApoyoActivas.map((alerta) => {
                const clave = `${alerta.reporteId || alerta.misionId}-${alerta.solicitadoEn}`;
                const refTitulo = alerta.incidenteCodigo || alerta.misionCodigo || 'Terreno';
                const requiereCuadrilla = Boolean(alerta.requiereCuadrillaAdicional);
                return (
                  <InlineNotice
                    key={clave}
                    variant={requiereCuadrilla ? 'error' : 'warning'}
                    icon={<AlertTriangle size={18} aria-hidden="true" />}
                    title={
                      requiereCuadrilla
                        ? `Cuadrilla Adicional Solicitada — ${refTitulo}`
                        : `Apoyo Adicional Solicitado — ${refTitulo}`
                    }
                    onClose={() =>
                      setAlertasApoyoActivas((prev) =>
                        prev.filter(
                          (item) =>
                            `${item.reporteId || item.misionId}-${item.solicitadoEn}` !== clave
                        )
                      )
                    }
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ fontSize: '0.85rem' }}>
                        <strong>
                          {alerta.cuadrillaNombre
                            ? formatearNombreCuadrilla(alerta.cuadrillaNombre)
                            : 'Cuadrilla'}
                          :
                        </strong>{' '}
                        {alerta.detalleApoyoRequerido ||
                          'Se solicitaron refuerzos adicionales en terreno.'}
                      </span>
                      {alerta.incidenteId ? (
                        <Button
                          type="button"
                          variant={requiereCuadrilla ? 'destructive' : 'primary'}
                          size="sm"
                          onClick={() => setIncidenteSeleccionadoId(alerta.incidenteId!)}
                        >
                          Revisar incidente
                        </Button>
                      ) : alerta.misionId ? (
                        <Button
                          type="button"
                          variant={requiereCuadrilla ? 'destructive' : 'primary'}
                          size="sm"
                          onClick={() => setMisionSeleccionadaId(alerta.misionId)}
                        >
                          Revisar misión
                        </Button>
                      ) : null}
                    </div>
                  </InlineNotice>
                );
              })}
            </div>
          )}

          {vistaActiva === 'apoyo' ? (
            puedeLeerSolicitudesApoyo ? (
              <main>
                <SolicitudesApoyoView
                  puedeGestionar={puedeGestionarSolicitudesApoyo}
                  puedeCrear={puedeCrearSolicitudApoyo}
                  esRestringidoACuadrante={esRestringidoACuadrante}
                  onAbrirSolicitar={
                    puedeCrearSolicitudApoyo
                      ? () => setModalSolicitarApoyoAbierto(true)
                      : undefined
                  }
                  refreshSignal={solicitudesApoyoRefreshSignal}
                  onSeleccionarIncidente={
                    puedeVerKanban
                      ? (incId) => setIncidenteSeleccionadoId(incId)
                      : undefined
                  }
                />
              </main>
            ) : (
              <AccesoDenegadoState
                modulo="las Solicitudes de Apoyo"
                mensajePersonalizado="No cuenta con los permisos necesarios para acceder a esta sección. Si requiere acceso, puede solicitarlos a un administrador."
                botonVolverHref="/callcenter"
                botonVolverTexto="Ir a Bandeja de Avisos"
              />
            )
          ) : vistaActiva === 'recuperacion' ? (
            <main>
              <OperativosRecuperacionView
                cuadrantes={cuadrantes}
                refreshSignal={recuperacionRefreshSignal}
                onCrearRecuperacion={
                  puedeCrearEventoAtp ? () => setModalRecuperacionAbierto(true) : undefined
                }
              />
            </main>
          ) : vistaActiva === 'prevencion' ? (
            puedeLeerPrevencion ? (
              <main>
                <EventosPrevencionView
                  onAbrirCrearPrevencion={() => setModalPrevencionAbierto(true)}
                  refreshKey={refreshKeyPrevencion}
                />
              </main>
            ) : (
              <AccesoDenegadoState
          modulo="el Centro de Mando"
          mensajePersonalizado="No cuenta con los permisos necesarios para acceder a esta sección. Si requiere acceso, puede solicitarlos a un administrador."
          botonVolverHref="/callcenter"
          botonVolverTexto="Ir a Bandeja de Avisos"
        />
            )
          ) : vistaActiva === 'historial' ? (
            puedeLeerMisiones ? (
              <main>
                <HistorialMisionesView
                  userId={userId}
                  onSelectMision={(misionId) => setMisionSeleccionadaId(misionId)}
                />
              </main>
            ) : (
              <AccesoDenegadoState
          modulo="el Centro de Mando"
          mensajePersonalizado="No cuenta con los permisos necesarios para acceder a esta sección. Si requiere acceso, puede solicitarlos a un administrador."
          botonVolverHref="/callcenter"
          botonVolverTexto="Ir a Bandeja de Avisos"
        />
            )
          ) : vistaActiva === 'mapa' ? (
            puedeVerMapa ? (
              <main>
                <MapaOperativoMando
                  incidentes={todosLosIncidentes}
                  eventosPrevencion={eventosPrevencion}
                  eventosRecuperacion={eventosRecuperacion}
                  cuadrillas={cuadrillasOperativas}
                  puntoEnfocado={puntoEnfocadoMapa}
                  onLimpiarPuntoEnfocado={handleLimpiarPuntoEnfocado}
                  patrullas={patrullasOperativas}
                  cuadrantes={cuadrantes}
                  cuadranteId={
                    esRestringidoACuadrante && cuadranteIdUsuario
                      ? cuadranteIdUsuario
                      : cuadranteId
                  }
                  onCuadranteChange={handleCuadranteChange}
                  esRestringidoACuadrante={esRestringidoACuadrante}
                  puedeAsignarPatrulla={puedeAsignar}
                  coordenadaCentrarSolicitud={hitoMapaCentrar}
                  onLimpiarCoordenadaCentrada={() => setHitoMapaCentrar(null)}
                  onSelectIncidente={
                    puedeVerKanban ? (incId) => setIncidenteSeleccionadoId(incId) : undefined
                  }
                  onAsignarPatrullaIncidente={async (incId, feature?: IncidenteMapaFeature) => {
                    const inc = todosLosIncidentes.find((i) => i.id === incId);
                    if (inc) {
                      setIncidenteParaAsignar(inc);
                      return;
                    }
                    if (feature) {
                      const latLng = geoJsonCoordsToLatLng(feature.geometry?.coordinates);
                      const p = feature.properties;
                      setIncidenteParaAsignar({
                        id: p.id,
                        codigo: p.codigo,
                        codigoSeguimiento: p.codigo,
                        tipoAfectacion: p.tipoAfectacion,
                        descripcion: null,
                        direccion: p.direccionTexto,
                        latitud: latLng ? latLng[0] : 0,
                        longitud: latLng ? latLng[1] : 0,
                        prioridad: p.prioridad as IncidenteResumen['prioridad'],
                        estado: p.estado as IncidenteResumen['estado'],
                        creadoEn: p.creadoEn,
                        actualizadoEn: p.creadoEn,
                        cuadranteNombre: p.cuadranteNombre ?? null,
                        informanteNombre: null,
                        totalMisiones: p.misionActivaId ? 1 : 0,
                        cuadrillaAceptada: false,
                        requiereAsistenciaSocial: p.requiereAsistenciaSocial,
                        fuenteOrigen: 'MANUAL',
                        eventoAtpId: null,
                        verificado: false,
                        apoyoSolicitado: false,
                        requiereCuadrillaAdicional: false,
                      });
                      return;
                    }
                    const detalle = await obtenerDetalleIncidente(incId, userId);
                    if (detalle.exito && detalle.datos) {
                      const d = detalle.datos;
                      setIncidenteParaAsignar({
                        ...d,
                        cuadranteNombre: d.cuadrante?.nombre ?? null,
                        informanteNombre: d.informante?.nombre ?? null,
                        totalMisiones: d.misiones?.length ?? 0,
                        cuadrillaAceptada: false,
                      });
                    } else {
                      setIncidenteSeleccionadoId(incId);
                    }
                  }}
                  onSelectCuadrilla={(cuadrillaId) => setCuadrillaSeleccionadaId(cuadrillaId)}
                />
              </main>
            ) : (
              <AccesoDenegadoState
          modulo="el Centro de Mando"
          mensajePersonalizado="No cuenta con los permisos necesarios para acceder a esta sección. Si requiere acceso, puede solicitarlos a un administrador."
          botonVolverHref="/callcenter"
          botonVolverTexto="Ir a Bandeja de Avisos"
        />
            )
          ) : esForbidden || !puedeVerKanban ? (
            <AccesoDenegadoState
          modulo="el Centro de Mando"
          mensajePersonalizado="No cuenta con los permisos necesarios para acceder a esta sección. Si requiere acceso, puede solicitarlos a un administrador."
          botonVolverHref="/callcenter"
          botonVolverTexto="Ir a Bandeja de Avisos"
        />
          ) : (
            <main className={styles.kanbanArea}>
              <div className={styles.kanbanBoard}>
                {estadosVisibles.map((estado) => {
                  const tituloColumna = TITULOS_COLUMNAS[estado];
                  const itemsColumna = columnas[estado];
                  const paginacion = paginacionColumna[estado];
                  const totalColumna = paginacion
                    ? Math.max(paginacion.total, itemsColumna.length)
                    : itemsColumna.length;
                  const esUnicaColumnaAislada =
                    filtros.estado === estado || estadosVisibles.length === 1;
                  const estaColapsada =
                    !esUnicaColumnaAislada && Boolean(columnasColapsadas[estado]);
                  const claseBordeEstado =
                    estado === 'REPORTADO'
                      ? styles.columnHeaderReportado
                      : estado === 'DERIVADO_CUADRANTE'
                        ? styles.columnHeaderDerivadoCuadrante
                        : estado === 'VERIFICANDO'
                          ? styles.columnHeaderVerificando
                          : estado === 'EN_ATENCION'
                            ? styles.columnHeaderEnAtencion
                            : estado === 'RESUELTO'
                              ? styles.columnHeaderResuelto
                              : styles.columnHeaderNoAbordable;

                  if (estaColapsada) {
                    return (
                      <button
                        key={estado}
                        type="button"
                        id={`kanban-col-${estado}`}
                        className={`${styles.kanbanColumnRail} ${claseBordeEstado}`}
                        onClick={() =>
                          setColumnasColapsadas((prev) => ({
                            ...prev,
                            [estado]: false,
                          }))
                        }
                        aria-expanded={false}
                        aria-label={`Expandir columna ${tituloColumna} (${totalColumna} incidentes)`}
                        title={`Expandir columna ${tituloColumna}`}
                        data-testid={`toggle-columna-rail-${estado}`}
                      >
                        <ChevronRight size={16} aria-hidden="true" />
                        <span className={styles.kanbanColumnRailLabel}>
                          {tituloColumna}
                        </span>
                        <span className={styles.kanbanColumnRailCount}>
                          {totalColumna}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <KanbanColumn
                      key={estado}
                      id={`kanban-col-${estado}`}
                      estado={estado}
                      titulo={tituloColumna}
                      incidentes={itemsColumna}
                      paginacion={paginacion}
                      cargandoMas={cargandoColumna[estado]}
                      resaltada={estadoEnfocado === estado}
                      onCargarMas={cargarMas}
                      onSeleccionarIncidente={(inc) => setIncidenteSeleccionadoId(inc.id)}
                      onDerivarCuadrante={(inc) => setIncidenteParaDerivarCuadrante(inc)}
                      puedeDerivarCuadrante={puedeDerivarCuadrante}
                      onAsignarPatrulla={(inc) => setIncidenteParaAsignar(inc)}
                      puedeAsignarPatrulla={puedeAsignar}
                      onResolver={(inc) => setIncidenteParaResolver(inc)}
                      puedeResolver={puedeResolverIncidente}
                      onDerivarAsistenciaSocial={(inc) => setIncidenteParaDerivarSocial(inc)}
                      puedeDerivarAsistenciaSocial={puedeDerivarSocial}
                      trazabilidadPorIncidente={trazabilidadPorIncidente}
                      headerAction={
                        !esUnicaColumnaAislada ? (
                          <button
                            type="button"
                            className={styles.columnCollapseBtn}
                            onClick={() =>
                              setColumnasColapsadas((prev) => ({
                                ...prev,
                                [estado]: true,
                              }))
                            }
                            aria-expanded={true}
                            aria-label={`Contraer columna ${tituloColumna}`}
                            title={`Contraer columna ${tituloColumna}`}
                            data-testid={`collapse-columna-${estado}`}
                          >
                            <ChevronLeft size={14} aria-hidden="true" />
                          </button>
                        ) : null
                      }
                    />
                  );
                })}
              </div>
            </main>
          )}

          <IncidenteDetalleDrawer
            incidenteId={incidenteSeleccionadoId}
            incidenteCodigo={
              todosLosIncidentes.find((i) => i.id === incidenteSeleccionadoId)?.codigo ?? null
            }
            userId={userId}
            onCerrar={() => {
              setIncidenteSeleccionadoId(null);
              limpiarQueryParamDetalle(['incidenteId', 'incidente']);
            }}
            onSelectCuadrilla={(cuadrillaId) => setCuadrillaSeleccionadaId(cuadrillaId)}
            onVerEnMapaHito={puedeVerMapa ? handleVerEnMapaHito : undefined}
            onUbicarEnMapa={(lat, lng, etiqueta) => {
              setIncidenteSeleccionadoId(null);
              setMisionSeleccionadaId(null);
              setPuntoEnfocadoMapa({ latitud: lat, longitud: lng, etiqueta });
              cambiarVistaActiva('mapa');
              showInfo(
                `Coordenadas ${etiqueta ? `(${etiqueta})` : ''}: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
                'Ubicación en Mapa Operativo'
              );
            }}
            onEventoAtpCambiado={() => {
              recargar();
              refrescarKpis();
            }}
            onIncidenteActualizado={(incId, nuevoEstado) => {
              if (incId) {
                setAlertasApoyoActivas((prev) =>
                  prev.filter((item) => item.incidenteId !== incId)
                );
              }
              if (incId && nuevoEstado) {
                if (nuevoEstado === 'REPORTADO') {
                  marcarIncidenteMisionDespachada(incId, true);
                } else {
                  moverIncidenteAEstado(incId, nuevoEstado);
                }
              }
              recargar();
              refrescarKpis();
              cargarCuadrillas();
            }}
          />

          {/* Modal de Derivación a Cuadrante desde tarjeta Kanban */}
          <ModalDerivarCuadrante
            key={
              incidenteParaDerivarCuadrante
                ? `derivar-cuadrante-${incidenteParaDerivarCuadrante.id}`
                : 'derivar-cuadrante-cerrado'
            }
            isOpen={!!incidenteParaDerivarCuadrante}
            onClose={() => setIncidenteParaDerivarCuadrante(null)}
            incidente={
              incidenteParaDerivarCuadrante
                ? {
                    id: incidenteParaDerivarCuadrante.id,
                    codigo: incidenteParaDerivarCuadrante.codigo,
                    direccion: incidenteParaDerivarCuadrante.direccion,
                    cuadranteNombre: incidenteParaDerivarCuadrante.cuadranteNombre,
                    latitud: incidenteParaDerivarCuadrante.latitud,
                    longitud: incidenteParaDerivarCuadrante.longitud,
                    prioridad: incidenteParaDerivarCuadrante.prioridad,
                  }
                : null
            }
            onSuccess={({ incidenteId, cuadranteNombre }) => {
              moverIncidenteAEstado(
                incidenteId,
                'DERIVADO_CUADRANTE',
                undefined,
                cuadranteNombre ? { cuadranteNombre } : undefined
              );
              setIncidenteParaDerivarCuadrante(null);
              recargar();
              refrescarKpis();
            }}
          />

          {/* Modal de Asignación de Patrulla desde tarjeta Kanban */}
          <AsignarPatrullaModal
            isOpen={!!incidenteParaAsignar}
            onClose={() => setIncidenteParaAsignar(null)}
            incidente={incidenteParaAsignar}
            userId={userId}
            onAsignacionExitosa={(data) => {
              const estadoInicial = extraerEstadoInicialNotificacion(data);
              setTrazabilidadEstado(data.mision.id, estadoInicial, data.incidente.id, {
                tipoUnidad: 'PATRULLA',
                reemplazarMisionActiva: true,
              });
              marcarIncidenteMisionDespachada(data.incidente.id, true);
              recargar();
              refrescarKpis();
              cargarCuadrillas();
              setIncidenteParaAsignar(null);
            }}
          />

          {/* Modal de Resolución Formal del Incidente (HU-86) */}
          <ModalResolverIncidente
            key={incidenteParaResolver ? `resolver-${incidenteParaResolver.id}` : 'resolver-cerrado'}
            isOpen={!!incidenteParaResolver}
            onClose={() => setIncidenteParaResolver(null)}
            incidente={
              incidenteParaResolver
                ? {
                  id: incidenteParaResolver.id,
                  codigo: incidenteParaResolver.codigo,
                  direccion: incidenteParaResolver.direccion,
                }
                : null
            }
            onSuccess={(data) => {
              moverIncidenteAEstado(data.id, 'RESUELTO');
              setIncidenteParaResolver(null);
              recargar();
              refrescarKpis();
              cargarCuadrillas();
            }}
            onConflicto={() => {
              recargar();
              refrescarKpis();
            }}
          />

          <MisionesModal
            isOpen={misionesModalAbierto}
            onClose={() => setMisionesModalAbierto(false)}
            userId={userId}
            onSelectMision={(misionId) => setMisionSeleccionadaId(misionId)}
          />

          <PanelPatrullasModal
            isOpen={patrullasModalAbierto}
            onClose={() => setPatrullasModalAbierto(false)}
            userId={userId}
            onSelectMision={(misionId) => {
              setMisionSeleccionadaId(misionId);
            }}
            onSelectIncidente={(incidenteId) => {
              setPatrullasModalAbierto(false);
              setIncidenteSeleccionadoId(incidenteId);
            }}
          />

          <MisionDetalleModal
            misionId={misionSeleccionadaId}
            onVerEnMapa={puedeVerMapa ? handleVerEnMapaHito : undefined}
            onCerrar={() => {
              setMisionSeleccionadaId(null);
              limpiarQueryParamDetalle(['misionId', 'mision']);
            }}
            userId={userId}
            onUbicarEnMapa={(lat, lng, etiqueta) => {
              setMisionSeleccionadaId(null);
              setPuntoEnfocadoMapa({ latitud: lat, longitud: lng, etiqueta });
              setVistaActiva('mapa');
              showInfo(
                `Coordenadas ${etiqueta ? `(${etiqueta})` : ''}: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
                'Ubicación en Mapa Operativo'
              );
            }}
            onVerIncidente={
              puedeVerIncidente && puedeDerivarSocial
                ? (incidenteId) => {
                    setMisionSeleccionadaId(null);
                    setIncidenteSeleccionadoId(incidenteId);
                  }
                : undefined
            }
          />

          <ModalDerivarAsistenciaSocial
            key={incidenteParaDerivarSocial?.id ?? 'sin-incidente'}
            isOpen={!!incidenteParaDerivarSocial}
            onClose={() => setIncidenteParaDerivarSocial(null)}
            incidente={incidenteParaDerivarSocial}
            usuarioId={userId}
            onDerivado={(respuesta) => {
              if (incidenteParaDerivarSocial) {
                marcarIncidenteDerivadoSocial(incidenteParaDerivarSocial.id, {
                  id: respuesta.evento.id,
                  codigo: respuesta.evento.codigo,
                  estado: respuesta.evento.estado,
                  asistenteSocialId: respuesta.evento.asistenteSocialId ?? null,
                  asistenteSocialNombre: respuesta.evento.asistenteSocialNombre ?? null,
                  creadoEn: respuesta.evento.creadoEn,
                  actualizadoEn: respuesta.evento.actualizadoEn,
                });
              }
              showSuccess(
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
            }}
          />

          <ModalCrearEventoPrevencion
            isOpen={modalPrevencionAbierto}
            onClose={() => setModalPrevencionAbierto(false)}
            userId={userId}
            onSuccess={(eventoCreado) => {
              setEventosPrevencion((prev) => [eventoCreado, ...prev]);
              handleRefrescoCompleto();
            }}
          />

          <ModalCrearEventoRecuperacion
            isOpen={modalRecuperacionAbierto}
            onClose={() => setModalRecuperacionAbierto(false)}
            userId={userId}
            onSuccess={(eventoCreado) => {
              setEventosRecuperacion((prev) => [eventoCreado, ...prev]);
              setRecuperacionRefreshSignal((prev) => prev + 1);
              if (vistaActiva !== 'recuperacion') {
                cambiarVistaActiva('mapa');
              }
              handleRefrescoCompleto();
            }}
          />

          <ModalSolicitarApoyoRecurso
            isOpen={modalSolicitarApoyoAbierto}
            onClose={() => setModalSolicitarApoyoAbierto(false)}
            incidentesActivos={todosLosIncidentes}
            onSuccess={() => {
              setSolicitudesApoyoRefreshSignal((prev) => prev + 1);
              setModalSolicitarApoyoAbierto(false);
            }}
          />

          {/* Drawer de Detalle y Composición de Cuadrilla (HU-22) */}
          <CuadrillaDetalleDrawer
            cuadrillaId={cuadrillaSeleccionadaId}
            isOpen={Boolean(cuadrillaSeleccionadaId)}
            onCerrar={() => setCuadrillaSeleccionadaId(null)}
            onSelectIncidente={(incId) => {
              setCuadrillaSeleccionadaId(null);
              setIncidenteSeleccionadoId(incId);
            }}
            puedeEditar={false}
            puedeEliminar={false}
          />
        </>
      )}
    </div>
  );
};
