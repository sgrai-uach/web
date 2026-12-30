'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Select } from '@/components/ui/Select';
import type { IncidenteResumen } from '@/services/incidentesService';
import type {
  EventoPrevencionDTO,
  EventoPrevencionListItemDTO,
  DetalleEventoPrevencionResponse,
} from '@/types/evento-prevencion';
import type {
  EventoRecuperacionResponse,
  DetalleEventoRecuperacionResponse,
} from '@/types/recuperacion';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import type {
  EstadoConexionTelemetria,
  FiltroTipoUnidadMapa,
  PosicionUnidadActivaDTO,
} from '@/types/telemetria';
import type { CuadranteOpcion } from '@/types/incidentesKpis';
import {
  CAPAS_MAPA_INTEGRAL_DEFAULT,
  type CapaMapaIntegralId,
  type CapasVisiblesMapaIntegral,
  type CuadranteLimiteItem,
  type ErroresPorCapa,
  type IncidenteMapaItem,
  type PuntoCriticoMapaItem,
  type RecursoMapaItem,
  type TruncamientoPorCapa,
} from '@/types/mapaIntegral';
import type { CatalogoItem } from '@/types/catalogos';
import type { IncidenteMapaFeature, RecursoTerrenoMapaFeature } from '@/types/mapa';
import { geoJsonCoordsToLatLng } from '@/types/mapa';
import {
  usePuedeLeerTelemetria,
  usePuedeVerMapaEncargado,
} from '@/hooks/usePermisosMando';
import { useMapaTelemetria } from '@/hooks/useMapaTelemetria';
import { useMapaEncargado } from '@/hooks/useMapaEncargado';
import { useCuadrantesMapa } from '@/hooks/useCuadrantesMapa';
import { enriquecerUnidadesTelemetria } from './mapaTelemetriaHelpers';
import { esGeometriaPoligonoValida } from './mapaCapasHelpers';
import type {
  SolicitudCentrarCoordenada,
  SolicitudCentrarCoords,
  SolicitudCentrarUnidad,
} from './MapaOperativoMandoInner';
import { UnidadTerrenoDrawer } from './drawer/UnidadTerrenoDrawer';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import {
  ShieldAlert,
  Layers,
  Radio,
  WifiOff,
  Crosshair,
  Navigation,
  MapPin,
  X,
  LocateFixed,
  RefreshCw,
  Loader2,
  Filter,
  AlertTriangle,
  Boxes,
  Map as MapIcon,
  Shield,
  Eye,
  HardHat,
  UserCheck,
  HeartHandshake,
  PackageCheck,
} from 'lucide-react';
import styles from './MapaOperativoMando.module.css';
import telemetryStyles from './MapaTelemetriaPanel.module.css';

export interface PuntoEnfocadoMapa {
  latitud: number;
  longitud: number;
  etiqueta?: string;
}

const ETIQUETAS_CAPAS_TRUNCADAS: Record<CapaMapaIntegralId, string> = {
  incidentes: 'Incidentes activos',
  puntosCriticos: 'Puntos críticos',
  recursos: 'Recursos individuales',
  unidadesTerreno: 'Unidades en terreno',
  cuadrantes: 'Límites de cuadrantes',
};

export interface MapaOperativoMandoProps {
  /** Modo solo lectura para Supervisor (HU-49): oculta y bloquea acciones de despacho y edición. */
  readOnly?: boolean;
  /** Activa el modo integral de 5 capas (Incidentes, Puntos Críticos, Recursos, Unidades, Cuadrantes). */
  modoIntegral?: boolean;
  incidentes?: (IncidenteResumen | IncidenteMapaItem)[];
  puntosCriticos?: PuntoCriticoMapaItem[];
  recursos?: RecursoMapaItem[];
  limitesCuadrantes?: CuadranteLimiteItem[];
  eventosRecuperacion?: (EventoRecuperacionResponse | DetalleEventoRecuperacionResponse)[];
  eventosPrevencion?: (EventoPrevencionDTO | EventoPrevencionListItemDTO | DetalleEventoPrevencionResponse)[];
  cuadrillas?: CuadrillaItem[];
  puntoEnfocado?: PuntoEnfocadoMapa | null;
  patrullas?: PatrullaVerificadoraDTO[];
  /** Permite sobrescribir el permiso RBAC de telemetría (por defecto evalúa geolocalizacion:mapa:leer / misiones:leer / ADMIN) */
  telemetriaHabilitada?: boolean;
  coordenadaCentrarSolicitud?: SolicitudCentrarCoordenada | null;
  onLimpiarCoordenadaCentrada?: () => void;
  onLimpiarPuntoEnfocado?: () => void;
  /** Datos de unidades provistos externamente por un orquestador (ej. useMapaIntegralSupervisor) */
  unidadesTerrenoExternas?: PosicionUnidadActivaDTO[];
  estadoConexionExterna?: EstadoConexionTelemetria;
  cargandoCapas?: boolean;
  recargandoCapas?: boolean;
  truncadoPorCapa?: TruncamientoPorCapa;
  erroresPorCapa?: ErroresPorCapa;
  cuadrantesCatalogo?: CuadranteOpcion[];
  cuadranteIdFiltro?: string;
  onCambiarCuadranteFiltro?: (cuadranteId: string) => void;
  /** Props H19 (Centro de Mando) */
  cuadrantes?: CatalogoItem[];
  cuadranteId?: string;
  onCuadranteChange?: (cuadranteId: string) => void;
  mapaEncargadoHabilitado?: boolean;
  puedeAsignarPatrulla?: boolean;
  onAsignarPatrullaIncidente?: (incidenteId: string, feature?: IncidenteMapaFeature) => void;
  onRefrescar?: () => void;
  onSelectIncidente?: (id: string) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  onCrearRecuperacion?: () => void;
  onCrearPrevencion?: () => void;
  height?: string;
  esRestringidoACuadrante?: boolean;
}

const DynamicMapaOperativoInner = dynamic(() => import('./MapaOperativoMandoInner'), {
  ssr: false,
  loading: () => (
    <div className={styles.loadingSkeleton}>
      <div className={styles.loadingTitle}>Cargando Mapa Operativo de Valdivia...</div>
      <div className={styles.loadingSubtitle}>
        Capas cartográficas, incidentes y telemetría de unidades en tiempo real
      </div>
    </div>
  ),
});

export const MapaOperativoMando: React.FC<MapaOperativoMandoProps> = ({
  readOnly = false,
  modoIntegral = false,
  incidentes = [],
  puntosCriticos = [],
  recursos = [],
  limitesCuadrantes = [],
  eventosRecuperacion = [],
  eventosPrevencion = [],
  cuadrillas = [],
  puntoEnfocado = null,
  patrullas = [],
  telemetriaHabilitada,
  coordenadaCentrarSolicitud = null,
  onLimpiarCoordenadaCentrada,
  onLimpiarPuntoEnfocado,
  unidadesTerrenoExternas,
  estadoConexionExterna,
  cargandoCapas = false,
  recargandoCapas = false,
  truncadoPorCapa,
  erroresPorCapa,
  cuadrantesCatalogo = [],
  cuadranteIdFiltro = '',
  onCambiarCuadranteFiltro,
  cuadrantes = [],
  cuadranteId: cuadranteIdProp,
  onCuadranteChange,
  mapaEncargadoHabilitado,
  puedeAsignarPatrulla = true,
  onAsignarPatrullaIncidente,
  onRefrescar,
  onSelectIncidente,
  onSelectCuadrilla,
  height = '520px',
  esRestringidoACuadrante = false,
}) => {
  // Capas en modo H19 (Centro de Mando)
  const [mostrarIncidentes, setMostrarIncidentes] = useState(true);
  const [soloFibe, setSoloFibe] = useState(false);
  const [mostrarPatrullas, setMostrarPatrullas] = useState(true);
  const [mostrarCuadrillas, setMostrarCuadrillas] = useState(true);
  const [mostrarAsistentesSociales, setMostrarAsistentesSociales] = useState(true);
  const [mostrarPrevenciones, setMostrarPrevenciones] = useState(true);
  const [mostrarRecuperaciones, setMostrarRecuperaciones] = useState(true);
  const [mostrarCuadrantesH19, setMostrarCuadrantesH19] = useState(true);
  const [modoDaltonismo, setModoDaltonismo] = useState(false);

  const [cuadranteLocal, setCuadranteLocal] = useState<string>(cuadranteIdProp ?? '');
  const cuadranteActiva =
    cuadranteIdProp !== undefined ? cuadranteIdProp : cuadranteLocal;
  const [centrarCoordsSolicitud, setCentrarCoordsSolicitud] =
    useState<SolicitudCentrarCoords | null>(null);
  const [unidadTerrenoSeleccionada, setUnidadTerrenoSeleccionada] =
    useState<RecursoTerrenoMapaFeature | null>(null);

  // Capas conmutables en modo H49 (Vista Integral Supervisor)
  const [capasIntegrales, setCapasIntegrales] = useState<CapasVisiblesMapaIntegral>(
    CAPAS_MAPA_INTEGRAL_DEFAULT
  );

  const [filtroUnidad, setFiltroUnidad] = useState<FiltroTipoUnidadMapa>('TODAS');
  const [mostrarPrecisionTodas, setMostrarPrecisionTodas] = useState(false);
  const [unidadSeleccionadaClave, setUnidadSeleccionadaClave] = useState<string | null>(null);
  const [unidadSelectManual, setUnidadSelectManual] = useState<string>('');
  const [unidadCentrarSolicitud, setUnidadCentrarSolicitud] =
    useState<SolicitudCentrarUnidad | null>(null);
  const [centrarValdiviaSeq, setCentrarValdiviaSeq] = useState<number>(0);
  const [ahoraTickMs, setAhoraTickMs] = useState<number>(() => Date.now());

  const puedeVerMapaCtx = usePuedeVerMapaEncargado();
  const puedeVerMapaEncargado =
    mapaEncargadoHabilitado !== undefined ? mapaEncargadoHabilitado : puedeVerMapaCtx;

  const {
    incidentes: incidentesGeoJson,
    recursosTerreno: recursosTerrenoGeoJson,
    cargando: cargandoMapaEncargado,
    estadoConexion: estadoConexionMapaEncargado,
    refrescar: refrescarMapaEncargado,
  } = useMapaEncargado({
    enabled: !modoIntegral && puedeVerMapaEncargado,
    cuadranteId: cuadranteActiva || undefined,
  });

  const { cuadrantes: cuadrantesH19 } = useCuadrantesMapa({
    enabled: !modoIntegral,
    cuadranteId: cuadranteActiva || undefined,
    incluirConteoIncidentes: true,
  });

  const usaTelemetriaExterna = unidadesTerrenoExternas !== undefined;
  const puedeLeerTelemetriaContexto = usePuedeLeerTelemetria();
  const puedeLeerTelemetria =
    telemetriaHabilitada !== undefined ? telemetriaHabilitada : puedeLeerTelemetriaContexto;

  const telemetriaInterna = useMapaTelemetria({
    enabled: !usaTelemetriaExterna && puedeLeerTelemetria,
  });

  const posicionesActivas = usaTelemetriaExterna
    ? unidadesTerrenoExternas
    : telemetriaInterna.posiciones;
  const cargandoTelemetria = usaTelemetriaExterna
    ? cargandoCapas
    : telemetriaInterna.cargandoInicial;
  const estadoConexion = usaTelemetriaExterna
    ? (estadoConexionExterna ?? 'en_vivo')
    : telemetriaInterna.estadoConexion;
  const sinPermisoTelemetria = usaTelemetriaExterna
    ? estadoConexion === 'sin_permiso'
    : telemetriaInterna.sinPermiso;
  const errorNoBloqueante = usaTelemetriaExterna
    ? null
    : telemetriaInterna.errorNoBloqueante;

  // Actualizar marcas relativas ("Hace 15 s") periódicamente solo mientras haya unidades en terreno
  useEffect(() => {
    if (posicionesActivas.length === 0) return;
    const interval = setInterval(() => {
      setAhoraTickMs(Date.now());
    }, 5_000);
    return () => clearInterval(interval);
  }, [posicionesActivas.length]);

  const unidadesEnriquecidasBase = useMemo(
    () => enriquecerUnidadesTelemetria(posicionesActivas, patrullas, cuadrillas),
    [posicionesActivas, patrullas, cuadrillas]
  );

  // Filtrar unidades de telemetría por cuadrante activa cuando corresponde (BUG-H19-WEB-05)
  const unidadesEnriquecidas = useMemo(() => {
    if (!cuadranteActiva || modoIntegral) return unidadesEnriquecidasBase;
    const cuadranteSel = cuadrantes.find((d) => d.id === cuadranteActiva);
    return unidadesEnriquecidasBase.filter((u) => {
      if (u.tipoUnidad === 'PATRULLA') {
        const pat = patrullas.find((p) => p.id === u.unidadId);
        if (pat?.cuadrante?.id) return pat.cuadrante.id === cuadranteActiva;
      } else if (u.tipoUnidad === 'CUADRILLA') {
        const cuad = cuadrillas.find((c) => c.id === u.unidadId);
        if (cuad?.cuadrante?.id) return cuad.cuadrante.id === cuadranteActiva;
      }
      if (cuadranteSel && u.cuadranteNombre) {
        return u.cuadranteNombre === cuadranteSel.nombre;
      }
      return true;
    });
  }, [unidadesEnriquecidasBase, cuadranteActiva, modoIntegral, cuadrantes, patrullas, cuadrillas]);

  const eventosPrevencionFiltrados = useMemo(() => {
    if (!cuadranteActiva || modoIntegral) return eventosPrevencion;
    return eventosPrevencion.filter(
      (p) => !p.cuadrante?.id || p.cuadrante.id === cuadranteActiva
    );
  }, [eventosPrevencion, cuadranteActiva, modoIntegral]);

  const eventosRecuperacionFiltrados = useMemo(() => {
    if (!cuadranteActiva || modoIntegral) return eventosRecuperacion;
    return eventosRecuperacion.filter(
      (r) => !r.cuadrante?.id || r.cuadrante.id === cuadranteActiva
    );
  }, [eventosRecuperacion, cuadranteActiva, modoIntegral]);

  const eventosPrevencionGeorrefCount = useMemo(
    () =>
      eventosPrevencionFiltrados.filter(
        (p) =>
          typeof p.latitud === 'number' &&
          typeof p.longitud === 'number' &&
          p.latitud !== 0 &&
          p.longitud !== 0
      ).length,
    [eventosPrevencionFiltrados]
  );

  const eventosRecuperacionGeorrefCount = useMemo(
    () =>
      eventosRecuperacionFiltrados.filter(
        (r) =>
          typeof r.latitud === 'number' &&
          typeof r.longitud === 'number' &&
          r.latitud !== 0 &&
          r.longitud !== 0
      ).length,
    [eventosRecuperacionFiltrados]
  );

  const contadoresGeoJson = useMemo(() => {
    const patrullasIds = new Set(
      recursosTerrenoGeoJson
        .filter((f) => f.properties.tipoUnidad === 'PATRULLA')
        .map((f) => f.properties.id)
    );
    const cuadrillasIds = new Set(
      recursosTerrenoGeoJson
        .filter((f) => f.properties.tipoUnidad === 'CUADRILLA')
        .map((f) => f.properties.id)
    );
    for (const u of unidadesEnriquecidas) {
      if (u.tipoUnidad === 'PATRULLA') patrullasIds.add(u.unidadId);
      if (u.tipoUnidad === 'CUADRILLA') cuadrillasIds.add(u.unidadId);
    }

    const asistentesCount = recursosTerrenoGeoJson.filter(
      (f) => f.properties.tipoUnidad === 'ASISTENTE_SOCIAL'
    ).length;
    const fibeCount = incidentesGeoJson.filter(
      (f) => f.properties.requiereAsistenciaSocial
    ).length;

    return {
      incidentes: incidentesGeoJson.length,
      fibe: fibeCount,
      patrullas: patrullasIds.size,
      cuadrillas: cuadrillasIds.size,
      asistentes: asistentesCount,
    };
  }, [incidentesGeoJson, recursosTerrenoGeoJson, unidadesEnriquecidas]);

  const usarIncidentesGeoJson =
    !modoIntegral &&
    puedeVerMapaEncargado &&
    (incidentesGeoJson.length > 0 || !cargandoMapaEncargado);

  const incidentesMostradosCount = usarIncidentesGeoJson
    ? soloFibe
      ? contadoresGeoJson.fibe
      : contadoresGeoJson.incidentes
    : incidentes.length;

  const handleCambioCuadranteH19 = useCallback(
    (valor: string) => {
      if (onCuadranteChange) {
        onCuadranteChange(valor);
      } else {
        setCuadranteLocal(valor);
      }
    },
    [onCuadranteChange]
  );

  const handleCentrarUnidadTerreno = useCallback((unidad: RecursoTerrenoMapaFeature) => {
    const coords = geoJsonCoordsToLatLng(unidad.geometry?.coordinates);
    if (!coords) return;
    setCentrarCoordsSolicitud((prev) => ({
      lat: coords[0],
      lng: coords[1],
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, []);

  const totalPatrullas = useMemo(
    () => unidadesEnriquecidas.filter((u) => u.tipoUnidad === 'PATRULLA').length,
    [unidadesEnriquecidas]
  );

  const totalCuadrillas = useMemo(
    () => unidadesEnriquecidas.filter((u) => u.tipoUnidad === 'CUADRILLA').length,
    [unidadesEnriquecidas]
  );

  const unidadesFiltradas = useMemo(() => {
    if (modoIntegral) {
      if (filtroUnidad === 'TODAS') return unidadesEnriquecidas;
      return unidadesEnriquecidas.filter((u) => u.tipoUnidad === filtroUnidad);
    }
    return unidadesEnriquecidas.filter((u) => {
      if (u.tipoUnidad === 'PATRULLA' && !mostrarPatrullas) return false;
      if (u.tipoUnidad === 'CUADRILLA' && !mostrarCuadrillas) return false;
      return true;
    });
  }, [unidadesEnriquecidas, filtroUnidad, modoIntegral, mostrarPatrullas, mostrarCuadrillas]);

  const unidadSeleccionadaActiva = useMemo(() => {
    if (!unidadSeleccionadaClave) return null;
    return unidadesFiltradas.some((u) => u.clave === unidadSeleccionadaClave)
      ? unidadSeleccionadaClave
      : null;
  }, [unidadesFiltradas, unidadSeleccionadaClave]);

  const unidadObjetivoCentrar = useMemo(() => {
    if (unidadesFiltradas.length === 0) return '';
    if (
      unidadSelectManual &&
      unidadesFiltradas.some((u) => u.clave === unidadSelectManual)
    ) {
      return unidadSelectManual;
    }
    return unidadesFiltradas[0].clave;
  }, [unidadesFiltradas, unidadSelectManual]);

  const handleSelectUnidadDesdeMapa = useCallback((clave: string | null) => {
    setUnidadSeleccionadaClave(clave);
    if (clave) {
      setUnidadSelectManual(clave);
    }
  }, []);

  const handleCentrarUnidad = useCallback(() => {
    if (!unidadObjetivoCentrar) return;
    setUnidadSeleccionadaClave(unidadObjetivoCentrar);
    setUnidadCentrarSolicitud((prev) => ({
      clave: unidadObjetivoCentrar,
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, [unidadObjetivoCentrar]);

  const handleCentrarValdivia = useCallback(() => {
    setUnidadSeleccionadaClave(null);
    setCentrarValdiviaSeq((prev) => prev + 1);
  }, []);

  const toggleCapaIntegral = useCallback((capa: CapaMapaIntegralId) => {
    setCapasIntegrales((prev) => ({ ...prev, [capa]: !prev[capa] }));
  }, []);

  const mostrarControlesTelemetria =
    puedeLeerTelemetria &&
    !sinPermisoTelemetria &&
    (!modoIntegral || capasIntegrales.unidadesTerreno);

  const cuadrantesConGeometria = useMemo(
    () => limitesCuadrantes.filter((d) => esGeometriaPoligonoValida(d.geometry)),
    [limitesCuadrantes]
  );

  const capasTruncadas = useMemo(() => {
    if (!truncadoPorCapa) return [];
    return (Object.entries(truncadoPorCapa) as Array<[CapaMapaIntegralId, NonNullable<TruncamientoPorCapa[CapaMapaIntegralId]>]>)
      .filter(([, meta]) => Boolean(meta?.truncado));
  }, [truncadoPorCapa]);

  const mensajesErroresCapas = useMemo(() => {
    if (!erroresPorCapa) return [];
    return (Object.entries(erroresPorCapa) as Array<[CapaMapaIntegralId, string]>).filter(
      ([, msg]) => Boolean(msg)
    );
  }, [erroresPorCapa]);

  const sinCartografiaLimites =
    modoIntegral &&
    !cargandoCapas &&
    capasIntegrales.cuadrantes &&
    limitesCuadrantes.length > 0 &&
    cuadrantesConGeometria.length === 0;

  return (
    <div className={styles.wrapper} data-readonly={readOnly ? 'true' : 'false'}>
      {/* Barra de herramientas de capas cartográficas (arriba solo en modoIntegral HU-49) */}
      {modoIntegral && (
        <div className={styles.toolbar}>
          <div className={styles.layersRow}>
            <div className={styles.layersTitle}>
              <Layers size={16} aria-hidden="true" />
              <span>Capas Cartográficas:</span>
              {readOnly && (
                <Chip
                  variant="info"
                  size="sm"
                  icon={<Eye size={11} />}
                  data-testid="badge-mapa-solo-lectura"
                >
                  Solo lectura
                </Chip>
              )}
            </div>

            <div
              role="group"
              aria-label="Selector de capas cartográficas integrales"
              className={styles.layersRow}
            >
              <label
                className={`${styles.layerToggle} ${
                  capasIntegrales.incidentes ? styles.layerToggleActive : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={capasIntegrales.incidentes}
                  onChange={() => toggleCapaIntegral('incidentes')}
                />
                <AlertTriangle size={14} color="#D32F2F" aria-hidden="true" />
                <span>Incidentes activos ({incidentes.length})</span>
              </label>

              <label
                className={`${styles.layerToggle} ${
                  capasIntegrales.puntosCriticos ? styles.layerToggleActive : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={capasIntegrales.puntosCriticos}
                  onChange={() => toggleCapaIntegral('puntosCriticos')}
                />
                <ShieldAlert size={14} color="#E65100" aria-hidden="true" />
                <span>Puntos críticos ({puntosCriticos.length})</span>
              </label>

              <label
                className={`${styles.layerToggle} ${
                  capasIntegrales.recursos ? styles.layerToggleActive : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={capasIntegrales.recursos}
                  onChange={() => toggleCapaIntegral('recursos')}
                />
                <Boxes size={14} color="#2E7D6B" aria-hidden="true" />
                <span>Recursos logísticos ({recursos.length})</span>
              </label>

              <label
                className={`${styles.layerToggle} ${
                  capasIntegrales.unidadesTerreno ? styles.layerToggleActive : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={capasIntegrales.unidadesTerreno}
                  onChange={() => toggleCapaIntegral('unidadesTerreno')}
                />
                <Shield size={14} color="#14505A" aria-hidden="true" />
                <HardHat size={14} color="#3B3F45" aria-hidden="true" />
                <span>Patrullas y cuadrillas ({unidadesEnriquecidas.length})</span>
              </label>

              <label
                className={`${styles.layerToggle} ${
                  capasIntegrales.cuadrantes ? styles.layerToggleActive : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={capasIntegrales.cuadrantes}
                  onChange={() => toggleCapaIntegral('cuadrantes')}
                />
                <MapIcon size={14} color="#1B6F7D" aria-hidden="true" />
                <span>Límites cuadrantes ({cuadrantesConGeometria.length}/{limitesCuadrantes.length})</span>
              </label>

              {capasIntegrales.cuadrantes && (
                <label
                  title="Activar texturas y etiquetas de alto contraste"
                  className={`${styles.layerToggle} ${
                    modoDaltonismo ? styles.layerToggleActive : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={modoDaltonismo}
                    onChange={(e) => setModoDaltonismo(e.target.checked)}
                  />
                  <span>Texturas</span>
                </label>
              )}
            </div>
          </div>

          <div className={styles.actionsGroup}>
            {onCambiarCuadranteFiltro && !esRestringidoACuadrante && (
              <div className={styles.cuadranteFilterGroup}>
                <label htmlFor="filtro-cuadrante-mapa" className={styles.cuadranteFilterLabel}>
                  <Filter size={13} aria-hidden="true" />
                  <span>Cuadrante:</span>
                </label>
                <div style={{ minWidth: '190px' }}>
                  <Select
                    id="filtro-cuadrante-mapa"
                    aria-label="Filtrar capas del mapa por Cuadrante"
                    searchable
                    clearable
                    searchPlaceholder="Buscar cuadrante..."
                    value={cuadranteIdFiltro}
                    onChange={(e) => onCambiarCuadranteFiltro(e.target.value)}
                    options={[
                      { value: '', label: 'Todos los cuadrantes' },
                      ...cuadrantesCatalogo.map((del) => ({ value: del.id, label: del.nombre })),
                    ]}
                  />
                </div>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCentrarValdivia}
              title="Centrar el mapa en la comuna de Valdivia (-39.8142, -73.2459)"
              aria-label="Centrar mapa en Valdivia"
              data-testid="btn-centrar-valdivia"
              icon={<LocateFixed size={14} />}
            >
              Centrar en Valdivia
            </Button>

            {onRefrescar && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onRefrescar}
                loading={recargandoCapas}
                title="Actualizar manualmente las 5 capas cartográficas"
                aria-label="Actualizar capas del mapa"
                icon={<RefreshCw size={14} />}
              >
                Actualizar
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Leyenda de simbología diferenciada (H49) */}
      {modoIntegral && (
        <div className={styles.legendBar} aria-label="Leyenda cartográfica de simbología">
          <div className={styles.legendGroup}>
            <strong>Puntos críticos (prioridad):</strong>
            <span className={styles.legendItem}>
              <span className={`${styles.legendDiamond} ${styles.diamondBaja}`} />
              Baja
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.legendDiamond} ${styles.diamondMedia}`} />
              Media
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.legendDiamond} ${styles.diamondAlta}`} />
              Alta
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.legendDiamond} ${styles.diamondCritica}`} />
              Crítica
            </span>
          </div>

          <div className={styles.legendGroup}>
            <strong>Incidentes:</strong>
            <span className={styles.legendItem}><strong>CRÍT</strong> (Crítica)</span>
            <span className={styles.legendItem}><strong>ALTA</strong></span>
            <span className={styles.legendItem}><strong>MED</strong> (Media)</span>
            <span className={styles.legendItem}><strong>BAJA</strong></span>
          </div>

          <div className={styles.legendGroup}>
            <strong>Unidades:</strong>
            <span className={styles.legendItem}>
              <span className={styles.legendLiveRing} />
              Señal en vivo
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendPersistedRing} />
              Última posición persistida
            </span>
          </div>
        </div>
      )}

      {/* Barra de controles territoriales y estado en vivo (H19) */}
      {!modoIntegral && (
        <div className={styles.controlsBar} aria-label="Controles territoriales del mapa">
          <div className={styles.controlsLeft}>
            <label className={styles.filterField}>
              <span>Cuadrante:</span>
              <div style={{ minWidth: '190px' }}>
                <Select
                  aria-label="Filtrar mapa por cuadrante territorial"
                  searchable
                  clearable
                  searchPlaceholder="Buscar cuadrante..."
                  value={cuadranteActiva}
                  onChange={(e) => handleCambioCuadranteH19(e.target.value)}
                  options={[
                    { value: '', label: 'Todos los cuadrantes' },
                    ...cuadrantes.map((del) => ({ value: del.id, label: del.nombre })),
                  ]}
                />
              </div>
            </label>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCentrarValdivia}
              icon={<LocateFixed size={13} />}
              aria-label="Enfocar mapa en comuna de Valdivia"
              data-testid="btn-centrar-valdivia"
              title="Centrar mapa en coordenadas base de la comuna de Valdivia (DGRD)"
            >
              Centrar en Valdivia
            </Button>

            {puedeVerMapaEncargado && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void refrescarMapaEncargado()}
                icon={<RefreshCw size={13} />}
                disabled={cargandoMapaEncargado}
              >
                Actualizar
              </Button>
            )}
          </div>

          <div className={styles.controlsRight}>
            {estadoConexionMapaEncargado === 'en_vivo' ? (
              <Chip variant="success" size="sm" data-testid="mapa-socket-chip">
                Sala mapa en vivo
              </Chip>
            ) : estadoConexionMapaEncargado === 'conectando' ? (
              <Chip variant="info" size="sm" data-testid="mapa-socket-chip">
                Conectando mapa...
              </Chip>
            ) : (
              <Chip variant="warning" size="sm" data-testid="mapa-socket-chip">
                Mapa sin conexión en vivo
              </Chip>
            )}
          </div>
        </div>
      )}

      {/* Barra discreta de Telemetría GPS / Unidades en Terreno */}
      {mostrarControlesTelemetria && (
        <div
          className={telemetryStyles.telemetryBar}
          aria-label="Controles de telemetría GPS en tiempo real"
          data-testid="barra-telemetria-mapa"
        >
          <div className={telemetryStyles.leftGroup}>
            <div className={telemetryStyles.sectionLabel}>
              <Navigation size={14} aria-hidden="true" />
              <span>Unidades en Terreno:</span>
            </div>

            {cargandoTelemetria ? (
              <Chip
                variant="info"
                size="sm"
                icon={<Radio size={12} />}
                data-testid="telemetria-estado-chip"
              >
                Sincronizando...
              </Chip>
            ) : estadoConexion === 'en_vivo' ? (
              <Chip
                variant="success"
                size="sm"
                icon={<span className={telemetryStyles.liveDot} />}
                data-testid="telemetria-estado-chip"
              >
                En vivo
              </Chip>
            ) : estadoConexion === 'reconectando' || estadoConexion === 'error' ? (
              <Chip
                variant="warning"
                size="sm"
                icon={<WifiOff size={12} />}
                title={errorNoBloqueante || 'Reintentando conexión con telemetría en vivo'}
                data-testid="telemetria-estado-chip"
              >
                Reconectando...
              </Chip>
            ) : (
              <Chip
                variant="info"
                size="sm"
                icon={<Radio size={12} />}
                data-testid="telemetria-estado-chip"
              >
                Conectando...
              </Chip>
            )}

            {modoIntegral ? (
              <Chip variant="neutral" size="sm" data-testid="telemetria-contador-chip">
                {unidadesEnriquecidas.length}{' '}
                {unidadesEnriquecidas.length === 1
                  ? 'unidad en terreno'
                  : 'unidades en terreno'}
              </Chip>
            ) : (
              <>
                <Chip variant="neutral" size="sm" data-testid="telemetria-patrullas-chip">
                  {totalPatrullas}{' '}
                  {totalPatrullas === 1 ? 'patrulla transmitiendo' : 'patrullas transmitiendo'}
                </Chip>
                <Chip variant="neutral" size="sm" data-testid="telemetria-cuadrillas-chip">
                  {totalCuadrillas}{' '}
                  {totalCuadrillas === 1 ? 'cuadrilla transmitiendo' : 'cuadrillas transmitiendo'}
                </Chip>
              </>
            )}

            {modoIntegral && (
              <div
                role="group"
                aria-label="Filtrar unidades en terreno por tipo"
                className={telemetryStyles.filterGroup}
              >
                <Button
                  type="button"
                  variant={filtroUnidad === 'TODAS' ? 'secondary' : 'ghost'}
                  size="sm"
                  aria-pressed={filtroUnidad === 'TODAS'}
                  onClick={() => setFiltroUnidad('TODAS')}
                  className={`${telemetryStyles.filterBtn} ${
                    filtroUnidad === 'TODAS' ? telemetryStyles.filterBtnActive : ''
                  }`}
                >
                  <span>Todas ({unidadesEnriquecidas.length})</span>
                </Button>
                <Button
                  type="button"
                  variant={filtroUnidad === 'PATRULLA' ? 'secondary' : 'ghost'}
                  size="sm"
                  aria-pressed={filtroUnidad === 'PATRULLA'}
                  onClick={() => setFiltroUnidad('PATRULLA')}
                  className={`${telemetryStyles.filterBtn} ${
                    filtroUnidad === 'PATRULLA' ? telemetryStyles.filterBtnActive : ''
                  }`}
                >
                  <Shield size={13} aria-hidden="true" />
                  <span>Patrullas ({totalPatrullas})</span>
                </Button>
                <Button
                  type="button"
                  variant={filtroUnidad === 'CUADRILLA' ? 'secondary' : 'ghost'}
                  size="sm"
                  aria-pressed={filtroUnidad === 'CUADRILLA'}
                  onClick={() => setFiltroUnidad('CUADRILLA')}
                  className={`${telemetryStyles.filterBtn} ${
                    filtroUnidad === 'CUADRILLA' ? telemetryStyles.filterBtnActive : ''
                  }`}
                >
                  <HardHat size={13} aria-hidden="true" />
                  <span>Cuadrillas ({totalCuadrillas})</span>
                </Button>
              </div>
            )}
          </div>

          <div className={telemetryStyles.rightGroup}>
            <label className={telemetryStyles.precisionToggle}>
              <input
                type="checkbox"
                checked={mostrarPrecisionTodas}
                onChange={(e) => setMostrarPrecisionTodas(e.target.checked)}
              />
              <span>Radio de precisión</span>
            </label>

            {unidadesFiltradas.length > 0 && (
              <div className={telemetryStyles.centerControls}>
                <div style={{ minWidth: '220px' }}>
                  <Select
                    aria-label="Seleccionar unidad activa para centrar en el mapa"
                    searchable
                    searchPlaceholder="Buscar patrulla o cuadrilla..."
                    value={unidadObjetivoCentrar}
                    onChange={(e) => setUnidadSelectManual(e.target.value)}
                    options={unidadesFiltradas.map((u) => ({
                      value: u.clave,
                      label: u.nombreUnidad,
                      description: u.tipoUnidad === 'PATRULLA' ? 'Patrulla' : 'Cuadrilla',
                    }))}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCentrarUnidad}
                  title="Centrar el mapa sobre la unidad seleccionada"
                  icon={<Crosshair size={13} />}
                >
                  <span>{modoIntegral ? 'Ubicar unidad' : 'Centrar'}</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Barra de Capas Cartográficas abajo (H19) */}
      {!modoIntegral && (
        <div className={styles.toolbar} aria-label="Control de capas cartográficas">
          <div className={styles.layersRow}>
            <div className={styles.layersTitle}>
              <Layers size={16} aria-hidden="true" />
              <span>Capas Cartográficas:</span>
            </div>

            <label className={styles.layerToggle}>
              <input
                type="checkbox"
                checked={mostrarIncidentes}
                onChange={(e) => setMostrarIncidentes(e.target.checked)}
              />
              <AlertTriangle size={14} color="#D32F2F" aria-hidden="true" />
              <span>Incidentes activos ({incidentesMostradosCount})</span>
            </label>

            <label className={styles.layerToggle}>
              <input
                type="checkbox"
                checked={mostrarPatrullas}
                onChange={(e) => setMostrarPatrullas(e.target.checked)}
              />
              <Shield size={14} color="#14505A" aria-hidden="true" />
              <span>Patrullas ({contadoresGeoJson.patrullas})</span>
            </label>

            <label className={styles.layerToggle}>
              <input
                type="checkbox"
                checked={mostrarCuadrillas}
                onChange={(e) => setMostrarCuadrillas(e.target.checked)}
              />
              <HardHat size={14} color="#3B3F45" aria-hidden="true" />
              <span>Cuadrillas ({contadoresGeoJson.cuadrillas})</span>
            </label>

            <label className={styles.layerToggle}>
              <input
                type="checkbox"
                checked={mostrarAsistentesSociales}
                onChange={(e) => setMostrarAsistentesSociales(e.target.checked)}
              />
              <UserCheck size={14} color="#1B6F7D" aria-hidden="true" />
              <span>Asistentes Sociales ({contadoresGeoJson.asistentes})</span>
            </label>

            <label className={styles.layerToggleFibe}>
              <input
                type="checkbox"
                checked={soloFibe}
                onChange={(e) => setSoloFibe(e.target.checked)}
              />
              <HeartHandshake size={14} aria-hidden="true" />
              <span>Solo Ficha FIBE ({contadoresGeoJson.fibe})</span>
            </label>

            <label className={styles.layerToggle}>
              <input
                type="checkbox"
                checked={mostrarPrevenciones}
                onChange={(e) => setMostrarPrevenciones(e.target.checked)}
              />
              <ShieldAlert size={14} color="#D97706" aria-hidden="true" />
              <span>Eventos de Prevención ({eventosPrevencionGeorrefCount})</span>
            </label>

            {eventosRecuperacion && (
              <label
                className={styles.layerToggle}
                title={
                  eventosRecuperacionGeorrefCount === 0
                    ? 'El listado de recuperación actual no incluye coordenadas geográficas'
                    : undefined
                }
              >
                <input
                  type="checkbox"
                  checked={mostrarRecuperaciones}
                  onChange={(e) => setMostrarRecuperaciones(e.target.checked)}
                />
                <PackageCheck size={14} color="#0D9488" aria-hidden="true" />
                <span>Eventos de Recuperación ({eventosRecuperacionGeorrefCount})</span>
              </label>
            )}

            <label className={styles.layerToggle}>
              <input
                type="checkbox"
                checked={mostrarCuadrantesH19}
                onChange={(e) => setMostrarCuadrantesH19(e.target.checked)}
              />
              <MapIcon size={14} color="#1B6F7D" aria-hidden="true" />
              <span>Cuadrantes ({cuadrantesH19.length})</span>
            </label>

            {mostrarCuadrantesH19 && (
              <label
                className={styles.layerToggle}
                title="Activar texturas y etiquetas de alto contraste"
              >
                <input
                  type="checkbox"
                  checked={modoDaltonismo}
                  onChange={(e) => setModoDaltonismo(e.target.checked)}
                />
                <span>Texturas</span>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Barra de Hito de Misión Georreferenciado (HU-23) */}
      {coordenadaCentrarSolicitud && (
        <div
          data-testid="banner-hito-centrado-mapa"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '8px 16px',
            backgroundColor: 'var(--color-info-bg, #E0F2F1)',
            borderBottom: '1px solid var(--color-info-border, #B2DFDB)',
            fontSize: '12px',
            color: 'var(--color-primary-teal-dark, #14505A)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <MapPin size={14} aria-hidden="true" />
            <span>
              <strong>Hito de misión ubicado:</strong> {coordenadaCentrarSolicitud.etiqueta} (
              {coordenadaCentrarSolicitud.latitud.toFixed(5)},{' '}
              {coordenadaCentrarSolicitud.longitud.toFixed(5)})
            </span>
          </div>
          {onLimpiarCoordenadaCentrada && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onLimpiarCoordenadaCentrada}
              icon={<X size={13} />}
              aria-label="Ocultar marcador de hito en el mapa"
            >
              Ocultar marcador
            </Button>
          )}
        </div>
      )}

      {/* Barra de Ubicación Enfocada por Deep-Link / Bitácora */}
      {!coordenadaCentrarSolicitud && puntoEnfocado && (
        <div
          data-testid="banner-punto-enfocado-mapa"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '8px 16px',
            backgroundColor: 'var(--color-info-bg, #E0F2F1)',
            borderBottom: '1px solid var(--color-info-border, #B2DFDB)',
            fontSize: '12px',
            color: 'var(--color-primary-teal-dark, #14505A)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <MapPin size={14} aria-hidden="true" />
            <span>
              <strong>Ubicación enfocada:</strong>{' '}
              {puntoEnfocado.etiqueta ? `${puntoEnfocado.etiqueta} ` : ''}(
              {puntoEnfocado.latitud.toFixed(5)}, {puntoEnfocado.longitud.toFixed(5)})
            </span>
          </div>
          {onLimpiarPuntoEnfocado && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onLimpiarPuntoEnfocado}
              icon={<X size={13} />}
              aria-label="Ocultar marcador de ubicación enfocada en el mapa"
            >
              Ocultar marcador
            </Button>
          )}
        </div>
      )}

      {/* Avisos no intrusivos: truncamiento por tope 2000, errores parciales o ausencia de GeoJSON oficial */}
      {(capasTruncadas.length > 0 || mensajesErroresCapas.length > 0 || sinCartografiaLimites) && (
        <div className={styles.noticesArea} data-testid="avisos-mapa-integral">
          {capasTruncadas.length > 0 && (
            <InlineNotice variant="warning" title="Resultados acotados al tope máximo por capa">
              {capasTruncadas
                .map(
                  ([capa, meta]) =>
                    `${ETIQUETAS_CAPAS_TRUNCADAS[capa]}: mostrando ${meta.devueltos} de ${meta.total} registros (límite ${meta.limite})`
                )
                .join(' · ')}
              . Puede acotar la vista seleccionando un Cuadrante.
            </InlineNotice>
          )}

          {sinCartografiaLimites && (
            <InlineNotice variant="info">
              {cuadranteIdFiltro
                ? 'El Cuadrante seleccionado aún no cuenta con un cuadrante territorial oficial cargado en este entorno; se omite el trazado sin afectar las demás capas.'
                : 'Los Cuadrantes aún no cuentan con cuadrantes territoriales oficiales cargados en este entorno; se omiten los trazados sin afectar las demás capas.'}
            </InlineNotice>
          )}

          {mensajesErroresCapas.length > 0 && (
            <InlineNotice variant="error" title="Error parcial al cargar capas cartográficas">
              {mensajesErroresCapas
                .map(([capa, msg]) => `${ETIQUETAS_CAPAS_TRUNCADAS[capa]}: ${msg}`)
                .join(' · ')}
            </InlineNotice>
          )}
        </div>
      )}

      {/* Contenedor del mapa Leaflet */}
      <div className={styles.mapContainer} style={{ height }}>
        {cargandoCapas && (
          <div
            className={styles.loadingOverlay}
            role="status"
            aria-live="polite"
            data-testid="mapa-cargando-capas"
          >
            <div className={styles.loadingOverlayCard}>
              <Loader2 size={24} className={styles.spinIcon} aria-hidden="true" />
              <div className={styles.loadingTitle}>Cargando capas geoespaciales...</div>
              <div className={styles.loadingSubtitle}>
                Sincronizando incidentes, puntos críticos, recursos, unidades y límites comunales
              </div>
            </div>
          </div>
        )}

        <DynamicMapaOperativoInner
          readOnly={readOnly}
          incidentes={incidentes}
          incidentesMapa={usarIncidentesGeoJson ? incidentesGeoJson : undefined}
          recursosTerrenoMapa={!modoIntegral ? recursosTerrenoGeoJson : undefined}
          puntosCriticos={modoIntegral ? puntosCriticos : []}
          recursos={modoIntegral ? recursos : []}
          limitesCuadrantes={modoIntegral ? limitesCuadrantes : cuadrantesH19}
          eventosPrevencion={modoIntegral ? [] : eventosPrevencionFiltrados}
          eventosRecuperacion={modoIntegral ? [] : eventosRecuperacionFiltrados}
          cuadrillas={cuadrillas}
          puntoEnfocado={puntoEnfocado}
          unidadesTelemetria={mostrarControlesTelemetria ? unidadesFiltradas : []}
          onSelectIncidente={readOnly ? undefined : onSelectIncidente}
          onAsignarPatrullaIncidente={readOnly ? undefined : onAsignarPatrullaIncidente}
          onSelectCuadrilla={readOnly ? undefined : onSelectCuadrilla}
          onSelectUnidadTelemetria={handleSelectUnidadDesdeMapa}
          onSelectUnidadTerreno={readOnly ? undefined : (u) => setUnidadTerrenoSeleccionada(u)}
          mostrarIncidentes={modoIntegral ? capasIntegrales.incidentes : mostrarIncidentes}
          soloFibe={!modoIntegral && soloFibe}
          mostrarPatrullas={modoIntegral ? true : mostrarPatrullas}
          mostrarCuadrillas={modoIntegral ? true : mostrarCuadrillas}
          mostrarAsistentesSociales={modoIntegral ? true : mostrarAsistentesSociales}
          mostrarPuntosCriticos={modoIntegral ? capasIntegrales.puntosCriticos : false}
          mostrarRecursos={modoIntegral ? capasIntegrales.recursos : false}
          mostrarTelemetria={modoIntegral ? capasIntegrales.unidadesTerreno : true}
          mostrarCuadrantes={modoIntegral ? capasIntegrales.cuadrantes : mostrarCuadrantesH19}
          modoDaltonismo={modoDaltonismo}
          mostrarPrevenciones={modoIntegral ? false : mostrarPrevenciones}
          mostrarRecuperaciones={modoIntegral ? false : mostrarRecuperaciones}
          mostrarPrecisionTodas={mostrarPrecisionTodas}
          puedeAsignarPatrulla={!readOnly && puedeAsignarPatrulla}
          unidadSeleccionadaClave={unidadSeleccionadaActiva}
          unidadTerrenoSeleccionadaId={unidadTerrenoSeleccionada?.properties.id ?? null}
          unidadCentrarSolicitud={unidadCentrarSolicitud}
          coordenadaCentrarSolicitud={coordenadaCentrarSolicitud}
          centrarValdiviaSeq={centrarValdiviaSeq}
          centrarCoordsSolicitud={centrarCoordsSolicitud}
          ahoraTickMs={ahoraTickMs}
        />
      </div>

      {/* Leyenda accesible de prioridades y unidades (H19) */}
      {!modoIntegral && (
        <div className={styles.legendBar} aria-label="Leyenda de prioridades y señales del mapa">
          <div className={styles.legendGroup}>
            <strong>Prioridad (etiqueta en pin):</strong>
            <span className={styles.legendItem}><strong>CRÍT</strong> (Crítica)</span>
            <span className={styles.legendItem}><strong>ALTA</strong></span>
            <span className={styles.legendItem}><strong>MED</strong> (Media)</span>
            <span className={styles.legendItem}><strong>BAJA</strong></span>
          </div>
          <div className={styles.legendGroup}>
            <span>Unidades atenuadas (borde punteado): señal &gt; 30 min</span>
          </div>
        </div>
      )}

      {/* Drawer lateral de detalle de unidad en terreno (H19) */}
      {!readOnly && (
        <UnidadTerrenoDrawer
          key={unidadTerrenoSeleccionada?.properties.id ?? 'unidad-none'}
          unidad={unidadTerrenoSeleccionada}
          onCerrar={() => setUnidadTerrenoSeleccionada(null)}
          onCentrarEnMapa={handleCentrarUnidadTerreno}
          onSelectCuadrilla={onSelectCuadrilla}
        />
      )}
    </div>
  );
};

export const MapaCentroMando = MapaOperativoMando;

export default MapaOperativoMando;
