'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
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
import type { DelegacionOpcion } from '@/types/incidentesKpis';
import {
  CAPAS_MAPA_INTEGRAL_DEFAULT,
  type CapaMapaIntegralId,
  type CapasVisiblesMapaIntegral,
  type DelegacionLimiteItem,
  type ErroresPorCapa,
  type IncidenteMapaItem,
  type PuntoCriticoMapaItem,
  type RecursoMapaItem,
  type TruncamientoPorCapa,
} from '@/types/mapaIntegral';
import { usePuedeLeerTelemetria } from '@/hooks/usePermisosMando';
import { useMapaTelemetria } from '@/hooks/useMapaTelemetria';
import { enriquecerUnidadesTelemetria } from './mapaTelemetriaHelpers';
import { esGeometriaPoligonoValida } from './mapaCapasHelpers';
import type {
  SolicitudCentrarCoordenada,
  SolicitudCentrarUnidad,
} from './MapaOperativoMandoInner';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import {
  ShieldAlert,
  Truck,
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
  delegaciones: 'Límites de delegaciones',
};

export interface MapaOperativoMandoProps {
  /** Modo solo lectura para Supervisor (HU-49): oculta y bloquea acciones de despacho y edición. */
  readOnly?: boolean;
  /** Activa el modo integral de 5 capas (Incidentes, Puntos Críticos, Recursos, Unidades, Delegaciones). */
  modoIntegral?: boolean;
  incidentes?: (IncidenteResumen | IncidenteMapaItem)[];
  puntosCriticos?: PuntoCriticoMapaItem[];
  recursos?: RecursoMapaItem[];
  limitesDelegaciones?: DelegacionLimiteItem[];
  eventosRecuperacion?: (EventoRecuperacionResponse | DetalleEventoRecuperacionResponse)[];
  eventosPrevencion?: (EventoPrevencionDTO | EventoPrevencionListItemDTO | DetalleEventoPrevencionResponse)[];
  cuadrillas?: CuadrillaItem[];
  puntoEnfocado?: PuntoEnfocadoMapa | null;
  patrullas?: PatrullaVerificadoraDTO[];
  /** Permite sobrescribir el permiso RBAC de telemetría (por defecto evalúa geolocalizacion:mapa:leer / misiones:leer / ADMIN) */
  telemetriaHabilitada?: boolean;
  coordenadaCentrarSolicitud?: SolicitudCentrarCoordenada | null;
  onLimpiarCoordenadaCentrada?: () => void;
  /** Datos de unidades provistos externamente por un orquestador (ej. useMapaIntegralSupervisor) */
  unidadesTerrenoExternas?: PosicionUnidadActivaDTO[];
  estadoConexionExterna?: EstadoConexionTelemetria;
  cargandoCapas?: boolean;
  recargandoCapas?: boolean;
  truncadoPorCapa?: TruncamientoPorCapa;
  erroresPorCapa?: ErroresPorCapa;
  delegacionesCatalogo?: DelegacionOpcion[];
  delegacionIdFiltro?: string;
  onCambiarDelegacionFiltro?: (delegacionId: string) => void;
  onRefrescar?: () => void;
  onSelectIncidente?: (id: string) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  onCrearRecuperacion?: () => void;
  onCrearPrevencion?: () => void;
  height?: string;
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
  limitesDelegaciones = [],
  eventosRecuperacion = [],
  eventosPrevencion = [],
  cuadrillas = [],
  puntoEnfocado = null,
  patrullas = [],
  telemetriaHabilitada,
  coordenadaCentrarSolicitud = null,
  onLimpiarCoordenadaCentrada,
  unidadesTerrenoExternas,
  estadoConexionExterna,
  cargandoCapas = false,
  recargandoCapas = false,
  truncadoPorCapa,
  erroresPorCapa,
  delegacionesCatalogo = [],
  delegacionIdFiltro = '',
  onCambiarDelegacionFiltro,
  onRefrescar,
  onSelectIncidente,
  onSelectCuadrilla,
  onCrearRecuperacion,
  onCrearPrevencion,
  height = '520px',
}) => {
  // Capas en modo H19 (Centro de Mando)
  const [mostrarIncidentes, setMostrarIncidentes] = useState(true);
  const [mostrarPrevenciones, setMostrarPrevenciones] = useState(true);
  const [mostrarRecuperaciones, setMostrarRecuperaciones] = useState(true);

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

  const unidadesEnriquecidas = useMemo(
    () => enriquecerUnidadesTelemetria(posicionesActivas, patrullas, cuadrillas),
    [posicionesActivas, patrullas, cuadrillas]
  );

  const totalPatrullas = useMemo(
    () => unidadesEnriquecidas.filter((u) => u.tipoUnidad === 'PATRULLA').length,
    [unidadesEnriquecidas]
  );

  const totalCuadrillas = useMemo(
    () => unidadesEnriquecidas.filter((u) => u.tipoUnidad === 'CUADRILLA').length,
    [unidadesEnriquecidas]
  );

  const unidadesFiltradas = useMemo(() => {
    if (filtroUnidad === 'TODAS') return unidadesEnriquecidas;
    return unidadesEnriquecidas.filter((u) => u.tipoUnidad === filtroUnidad);
  }, [unidadesEnriquecidas, filtroUnidad]);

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

  const delegacionesConGeometria = useMemo(
    () => limitesDelegaciones.filter((d) => esGeometriaPoligonoValida(d.geometry)),
    [limitesDelegaciones]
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
    capasIntegrales.delegaciones &&
    limitesDelegaciones.length > 0 &&
    delegacionesConGeometria.length === 0;

  return (
    <div className={styles.wrapper} data-readonly={readOnly ? 'true' : 'false'}>
      {/* Barra de herramientas de capas cartográficas */}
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

          {modoIntegral ? (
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
                <span
                  className={`${styles.layerSwatch} ${styles.swatchIncidentes}`}
                  aria-hidden="true"
                />
                <AlertTriangle size={13} aria-hidden="true" />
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
                <span
                  className={`${styles.legendDiamond} ${styles.diamondAlta}`}
                  aria-hidden="true"
                />
                <ShieldAlert size={13} aria-hidden="true" />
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
                <span
                  className={`${styles.legendSquare} ${styles.squareRecurso}`}
                  aria-hidden="true"
                />
                <Boxes size={13} aria-hidden="true" />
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
                <span
                  className={`${styles.layerSwatch} ${styles.swatchUnidades}`}
                  aria-hidden="true"
                />
                <Shield size={13} aria-hidden="true" />
                <span>Patrullas y cuadrillas ({unidadesEnriquecidas.length})</span>
              </label>

              <label
                className={`${styles.layerToggle} ${
                  capasIntegrales.delegaciones ? styles.layerToggleActive : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={capasIntegrales.delegaciones}
                  onChange={() => toggleCapaIntegral('delegaciones')}
                />
                <span className={styles.layerSwatchPolygon} aria-hidden="true" />
                <MapIcon size={13} aria-hidden="true" />
                <span>Límites delegaciones ({delegacionesConGeometria.length}/{limitesDelegaciones.length})</span>
              </label>
            </div>
          ) : (
            <>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={mostrarIncidentes}
                  onChange={(e) => setMostrarIncidentes(e.target.checked)}
                />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <span
                    className={styles.layerSwatch}
                    style={{ backgroundColor: '#1B6F7D' }}
                  />
                  Incidentes Activos ({incidentes.length})
                </span>
              </label>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={mostrarPrevenciones}
                  onChange={(e) => setMostrarPrevenciones(e.target.checked)}
                />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <span
                    className={styles.layerSwatch}
                    style={{ backgroundColor: '#D97706' }}
                  />
                  Eventos de Prevención ({eventosPrevencion.length})
                </span>
              </label>

              {eventosRecuperacion && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={mostrarRecuperaciones}
                    onChange={(e) => setMostrarRecuperaciones(e.target.checked)}
                  />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <span
                      className={styles.layerSwatch}
                      style={{ backgroundColor: '#0D9488' }}
                    />
                    Eventos de Recuperación ({eventosRecuperacion.length})
                  </span>
                </label>
              )}
            </>
          )}
        </div>

        <div className={styles.actionsGroup}>
          {modoIntegral && onCambiarDelegacionFiltro && (
            <div className={styles.delegacionFilterGroup}>
              <label htmlFor="filtro-delegacion-mapa" className={styles.delegacionFilterLabel}>
                <Filter size={13} aria-hidden="true" />
                <span>Delegación:</span>
              </label>
              <select
                id="filtro-delegacion-mapa"
                aria-label="Filtrar capas del mapa por Delegación Municipal"
                className={styles.delegacionSelect}
                value={delegacionIdFiltro}
                onChange={(e) => onCambiarDelegacionFiltro(e.target.value)}
              >
                <option value="">Todas las delegaciones</option>
                {delegacionesCatalogo.map((del) => (
                  <option key={del.id} value={del.id}>
                    {del.nombre}
                  </option>
                ))}
              </select>
            </div>
          )}

          {modoIntegral && (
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
          )}

          {modoIntegral && onRefrescar && (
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

          {!readOnly && onCrearPrevencion && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onCrearPrevencion}
              title="Crear un nuevo evento de prevención territorial"
              className={styles.btnPrevencion}
            >
              <ShieldAlert size={14} className={styles.btnIcon} />
              <span>Crear Prevención</span>
            </Button>
          )}

          {!readOnly && onCrearRecuperacion && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onCrearRecuperacion}
              title="Crear un nuevo evento de recuperación territorial"
            >
              <Truck size={14} className={styles.btnIcon} />
              <span>Crear Recuperación</span>
            </Button>
          )}
        </div>
      </div>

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

            <Chip variant="neutral" size="sm" data-testid="telemetria-contador-chip">
              {unidadesEnriquecidas.length}{' '}
              {modoIntegral
                ? unidadesEnriquecidas.length === 1
                  ? 'unidad en terreno'
                  : 'unidades en terreno'
                : unidadesEnriquecidas.length === 1
                  ? 'unidad transmitiendo'
                  : 'unidades transmitiendo'}
            </Chip>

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
                <span
                  className={`${telemetryStyles.unitDot} ${telemetryStyles.dotPatrulla}`}
                  aria-hidden="true"
                />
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
                <span
                  className={`${telemetryStyles.unitDot} ${telemetryStyles.dotCuadrilla}`}
                  aria-hidden="true"
                />
                <span>Cuadrillas ({totalCuadrillas})</span>
              </Button>
            </div>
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
                <select
                  aria-label="Seleccionar unidad activa para centrar en el mapa"
                  className={telemetryStyles.unitSelect}
                  value={unidadObjetivoCentrar}
                  onChange={(e) => setUnidadSelectManual(e.target.value)}
                >
                  {unidadesFiltradas.map((u) => (
                    <option key={u.clave} value={u.clave}>
                      {u.nombreUnidad} ({u.tipoUnidad === 'PATRULLA' ? 'Patrulla' : 'Cuadrilla'})
                    </option>
                  ))}
                </select>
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
              . Puede acotar la vista seleccionando una Delegación Municipal.
            </InlineNotice>
          )}

          {sinCartografiaLimites && (
            <InlineNotice variant="info">
              {delegacionIdFiltro
                ? 'La Delegación Municipal seleccionada aún no cuenta con un polígono territorial oficial cargado en este entorno; se omite el trazado sin afectar las demás capas.'
                : 'Las 4 Delegaciones Municipales aún no cuentan con polígonos territoriales oficiales cargados en este entorno; se omiten los trazados sin afectar las demás capas.'}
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
          puntosCriticos={modoIntegral ? puntosCriticos : []}
          recursos={modoIntegral ? recursos : []}
          limitesDelegaciones={modoIntegral ? limitesDelegaciones : []}
          eventosPrevencion={modoIntegral ? [] : eventosPrevencion}
          eventosRecuperacion={modoIntegral ? [] : eventosRecuperacion}
          cuadrillas={cuadrillas}
          puntoEnfocado={puntoEnfocado}
          unidadesTelemetria={mostrarControlesTelemetria ? unidadesFiltradas : []}
          onSelectIncidente={readOnly ? undefined : onSelectIncidente}
          onSelectCuadrilla={readOnly ? undefined : onSelectCuadrilla}
          onSelectUnidadTelemetria={handleSelectUnidadDesdeMapa}
          mostrarIncidentes={modoIntegral ? capasIntegrales.incidentes : mostrarIncidentes}
          mostrarPuntosCriticos={modoIntegral ? capasIntegrales.puntosCriticos : false}
          mostrarRecursos={modoIntegral ? capasIntegrales.recursos : false}
          mostrarTelemetria={modoIntegral ? capasIntegrales.unidadesTerreno : true}
          mostrarDelegaciones={modoIntegral ? capasIntegrales.delegaciones : false}
          mostrarPrevenciones={modoIntegral ? false : mostrarPrevenciones}
          mostrarRecuperaciones={modoIntegral ? false : mostrarRecuperaciones}
          mostrarPrecisionTodas={mostrarPrecisionTodas}
          unidadSeleccionadaClave={unidadSeleccionadaActiva}
          unidadCentrarSolicitud={unidadCentrarSolicitud}
          coordenadaCentrarSolicitud={coordenadaCentrarSolicitud}
          centrarValdiviaSeq={centrarValdiviaSeq}
          ahoraTickMs={ahoraTickMs}
        />
      </div>
    </div>
  );
};

export const MapaCentroMando = MapaOperativoMando;

export default MapaOperativoMando;
