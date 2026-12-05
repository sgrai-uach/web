'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import type { IncidenteResumen } from '@/services/incidentesService';
import type {
  EventoPrevencionDTO,
  EventoPrevencionListItemDTO,
  DetalleEventoPrevencionResponse,
} from '@/types/evento-prevencion';
import type { EventoRecuperacionResponse, DetalleEventoRecuperacionResponse } from '@/types/recuperacion';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import type { RecursoTerrenoMapaFeature } from '@/types/mapa';
import { geoJsonCoordsToLatLng } from '@/types/mapa';
import type { CatalogoItem } from '@/types/catalogos';
import {
  usePuedeLeerTelemetria,
  usePuedeVerMapaEncargado,
} from '@/hooks/usePermisosMando';
import { useMapaTelemetria } from '@/hooks/useMapaTelemetria';
import { useMapaEncargado } from '@/hooks/useMapaEncargado';
import { enriquecerUnidadesTelemetria } from './mapaTelemetriaHelpers';
import type { SolicitudCentrarCoords } from './MapaOperativoMandoInner';
import { UnidadTerrenoDrawer } from './drawer/UnidadTerrenoDrawer';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import {
  ShieldAlert,
  Truck,
  Layers,
  MapPin,
  HeartHandshake,
  RefreshCw,
  AlertTriangle,
  Shield,
  HardHat,
  UserCheck,
  PackageCheck,
} from 'lucide-react';
import styles from './MapaOperativoMando.module.css';

export interface PuntoEnfocadoMapa {
  latitud: number;
  longitud: number;
  etiqueta?: string;
}

export interface MapaOperativoMandoProps {
  incidentes?: IncidenteResumen[];
  eventosRecuperacion?: (EventoRecuperacionResponse | DetalleEventoRecuperacionResponse)[];
  eventosPrevencion?: (EventoPrevencionDTO | EventoPrevencionListItemDTO | DetalleEventoPrevencionResponse)[];
  cuadrillas?: CuadrillaItem[];
  patrullas?: PatrullaVerificadoraDTO[];
  delegaciones?: CatalogoItem[];
  delegacionId?: string;
  onDelegacionChange?: (delegacionId: string) => void;
  puntoEnfocado?: PuntoEnfocadoMapa | null;
  /** Permite sobrescribir el permiso RBAC de telemetría (por defecto evalúa misiones:leer / ADMIN) */
  telemetriaHabilitada?: boolean;
  /** Permite sobrescribir el permiso RBAC del mapa H19 (incidentes:kanban) */
  mapaEncargadoHabilitado?: boolean;
  puedeAsignarPatrulla?: boolean;
  onSelectIncidente?: (id: string) => void;
  onAsignarPatrullaIncidente?: (incidenteId: string) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  onCrearRecuperacion?: () => void;
  onCrearPrevencion?: () => void;
  height?: string;
}

const DynamicMapaOperativoInner = dynamic(() => import('./MapaOperativoMandoInner'), {
  ssr: false,
  loading: () => (
    <div className={styles.loadingState}>
      <div className={styles.loadingTitle}>
        Cargando Mapa Operativo de Valdivia...
      </div>
      <div className={styles.loadingSubtitle}>
        Capas cartográficas, incidentes y telemetría de unidades en tiempo real
      </div>
    </div>
  ),
});

export const MapaOperativoMando: React.FC<MapaOperativoMandoProps> = ({
  incidentes = [],
  eventosRecuperacion = [],
  eventosPrevencion = [],
  cuadrillas = [],
  patrullas = [],
  delegaciones = [],
  delegacionId: delegacionIdProp,
  onDelegacionChange,
  puntoEnfocado = null,
  telemetriaHabilitada,
  mapaEncargadoHabilitado,
  puedeAsignarPatrulla = true,
  onSelectIncidente,
  onAsignarPatrullaIncidente,
  onSelectCuadrilla,
  onCrearRecuperacion,
  onCrearPrevencion,
  height = '540px',
}) => {
  // 5 capas principales H19 + capas operativas existentes
  const [mostrarIncidentes, setMostrarIncidentes] = useState(true);
  const [soloFibe, setSoloFibe] = useState(false);
  const [mostrarPatrullas, setMostrarPatrullas] = useState(true);
  const [mostrarCuadrillas, setMostrarCuadrillas] = useState(true);
  const [mostrarAsistentesSociales, setMostrarAsistentesSociales] = useState(true);
  const [mostrarPrevenciones, setMostrarPrevenciones] = useState(true);
  const [mostrarRecuperaciones, setMostrarRecuperaciones] = useState(true);

  const [delegacionLocal, setDelegacionLocal] = useState<string>(delegacionIdProp ?? '');
  const delegacionActiva =
    delegacionIdProp !== undefined ? delegacionIdProp : delegacionLocal;

  const [centrarValdiviaSeq, setCentrarValdiviaSeq] = useState(0);
  const [centrarCoordsSolicitud, setCentrarCoordsSolicitud] =
    useState<SolicitudCentrarCoords | null>(null);
  const [unidadTerrenoSeleccionada, setUnidadTerrenoSeleccionada] =
    useState<RecursoTerrenoMapaFeature | null>(null);

  // Estado telemetría HU-70
  const [mostrarPrecisionTodas, setMostrarPrecisionTodas] = useState(false);
  const [unidadSeleccionadaClave, setUnidadSeleccionadaClave] = useState<string | null>(null);
  const [ahoraTickMs, setAhoraTickMs] = useState<number>(() => Date.now());

  const puedeVerMapaCtx = usePuedeVerMapaEncargado();
  const puedeVerMapaEncargado =
    mapaEncargadoHabilitado !== undefined ? mapaEncargadoHabilitado : puedeVerMapaCtx;

  const puedeLeerTelemetriaContexto = usePuedeLeerTelemetria();
  const puedeLeerTelemetria =
    telemetriaHabilitada !== undefined ? telemetriaHabilitada : puedeLeerTelemetriaContexto;

  const {
    incidentes: incidentesGeoJson,
    recursosTerreno: recursosTerrenoGeoJson,
    cargando: cargandoMapa,
    estadoConexion: estadoConexionMapa,
    refrescar: refrescarMapa,
  } = useMapaEncargado({
    enabled: puedeVerMapaEncargado,
    delegacionId: delegacionActiva || undefined,
  });

  const {
    posiciones,
    sinPermiso,
  } = useMapaTelemetria({ enabled: puedeLeerTelemetria });

  // Actualizar marcas relativas periódicamente
  useEffect(() => {
    if (posiciones.length === 0 && recursosTerrenoGeoJson.length === 0) return;
    const interval = setInterval(() => {
      setAhoraTickMs(Date.now());
    }, 5_000);
    return () => clearInterval(interval);
  }, [posiciones.length, recursosTerrenoGeoJson.length]);

  const unidadesEnriquecidas = useMemo(
    () => enriquecerUnidadesTelemetria(posiciones, patrullas, cuadrillas),
    [posiciones, patrullas, cuadrillas]
  );

  const eventosPrevencionGeorrefCount = useMemo(
    () =>
      eventosPrevencion.filter(
        (p) => typeof p.latitud === 'number' && typeof p.longitud === 'number' && p.latitud !== 0 && p.longitud !== 0
      ).length,
    [eventosPrevencion]
  );

  const eventosRecuperacionGeorrefCount = useMemo(
    () =>
      eventosRecuperacion.filter(
        (r) => typeof r.latitud === 'number' && typeof r.longitud === 'number' && r.latitud !== 0 && r.longitud !== 0
      ).length,
    [eventosRecuperacion]
  );

  const contadoresGeoJson = useMemo(() => {
    const patrullasCount = recursosTerrenoGeoJson.filter(
      (f) => f.properties.tipoUnidad === 'PATRULLA'
    ).length;
    const cuadrillasCount = recursosTerrenoGeoJson.filter(
      (f) => f.properties.tipoUnidad === 'CUADRILLA'
    ).length;
    const asistentesCount = recursosTerrenoGeoJson.filter(
      (f) => f.properties.tipoUnidad === 'ASISTENTE_SOCIAL'
    ).length;
    const fibeCount = incidentesGeoJson.filter(
      (f) => f.properties.requiereAsistenciaSocial
    ).length;

    return {
      incidentes: incidentesGeoJson.length,
      fibe: fibeCount,
      patrullas: patrullasCount,
      cuadrillas: cuadrillasCount,
      asistentes: asistentesCount,
    };
  }, [incidentesGeoJson, recursosTerrenoGeoJson]);

  // Si GeoJSON aún no retorna datos (ej. tests legacy sin mock de mapaService), fallback a props
  const usarIncidentesGeoJson =
    puedeVerMapaEncargado && (incidentesGeoJson.length > 0 || !cargandoMapa);

  const incidentesMostradosCount = usarIncidentesGeoJson
    ? soloFibe
      ? contadoresGeoJson.fibe
      : contadoresGeoJson.incidentes
    : incidentes.length;

  const unidadesFiltradas = useMemo(() => {
    return unidadesEnriquecidas.filter((u) => {
      if (u.tipoUnidad === 'PATRULLA' && !mostrarPatrullas) return false;
      if (u.tipoUnidad === 'CUADRILLA' && !mostrarCuadrillas) return false;
      return true;
    });
  }, [unidadesEnriquecidas, mostrarPatrullas, mostrarCuadrillas]);

  const unidadSeleccionadaActiva = useMemo(() => {
    if (!unidadSeleccionadaClave) return null;
    return unidadesFiltradas.some((u) => u.clave === unidadSeleccionadaClave)
      ? unidadSeleccionadaClave
      : null;
  }, [unidadesFiltradas, unidadSeleccionadaClave]);

  const handleSelectUnidadDesdeMapa = useCallback((clave: string | null) => {
    setUnidadSeleccionadaClave(clave);
  }, []);

  const handleCambioDelegacion = useCallback(
    (valor: string) => {
      if (onDelegacionChange) {
        onDelegacionChange(valor);
      } else {
        setDelegacionLocal(valor);
      }
    },
    [onDelegacionChange]
  );

  const handleCentrarValdivia = useCallback(() => {
    setCentrarValdiviaSeq((prev) => prev + 1);
  }, []);

  const handleCentrarUnidadTerreno = useCallback((unidad: RecursoTerrenoMapaFeature) => {
    const coords = geoJsonCoordsToLatLng(unidad.geometry?.coordinates);
    if (!coords) return;
    setCentrarCoordsSolicitud((prev) => ({
      lat: coords[0],
      lng: coords[1],
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, []);

  const centrarCoordsEfectivo = useMemo<SolicitudCentrarCoords | null>(() => {
    if (centrarCoordsSolicitud) return centrarCoordsSolicitud;
    if (puntoEnfocado) {
      return {
        lat: puntoEnfocado.latitud,
        lng: puntoEnfocado.longitud,
        seq: 1,
      };
    }
    return null;
  }, [centrarCoordsSolicitud, puntoEnfocado]);

  const mostrarControlesTelemetria = puedeLeerTelemetria && !sinPermiso;

  return (
    <div className={styles.container}>
      {/* Barra de capas cartográficas (5 capas H19 + Prevención / Recuperación) */}
      <div className={styles.toolbar} aria-label="Control de capas cartográficas">
        <div className={styles.layersGroup}>
          <div className={styles.layersTitle}>
            <Layers size={16} color="var(--color-primary-teal, #1B6F7D)" />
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
        </div>

        <div className={styles.controlsRight}>
          {onCrearPrevencion && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onCrearPrevencion}
              title="Crear un nuevo evento de prevención territorial"
              icon={<ShieldAlert size={14} />}
            >
              Crear Prevención
            </Button>
          )}

          {onCrearRecuperacion && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onCrearRecuperacion}
              title="Crear un nuevo evento de recuperación territorial"
              icon={<Truck size={14} />}
            >
              Crear Recuperación
            </Button>
          )}
        </div>
      </div>

      {/* Barra de controles territoriales y estado en vivo (H19) */}
      <div className={styles.controlsBar} aria-label="Controles territoriales del mapa">
        <div className={styles.controlsLeft}>
          <label className={styles.filterField}>
            <span>Delegación:</span>
            <select
              aria-label="Filtrar mapa por delegación territorial"
              className={styles.selectInput}
              value={delegacionActiva}
              onChange={(e) => handleCambioDelegacion(e.target.value)}
            >
              <option value="">Todas las delegaciones</option>
              {delegaciones.map((del) => (
                <option key={del.id} value={del.id}>
                  {del.nombre}
                </option>
              ))}
            </select>
          </label>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCentrarValdivia}
            icon={<MapPin size={13} />}
            title="Centrar mapa en coordenadas base de la comuna de Valdivia (DGRD)"
          >
            Centrar en Valdivia
          </Button>

          {puedeVerMapaEncargado && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void refrescarMapa()}
              icon={<RefreshCw size={13} />}
              disabled={cargandoMapa}
            >
              Actualizar
            </Button>
          )}

          {mostrarControlesTelemetria && (
            <label className={styles.layerToggle}>
              <input
                type="checkbox"
                checked={mostrarPrecisionTodas}
                onChange={(e) => setMostrarPrecisionTodas(e.target.checked)}
              />
              <span>Radio de precisión GPS</span>
            </label>
          )}
        </div>

        <div className={styles.controlsRight}>
          {estadoConexionMapa === 'en_vivo' ? (
            <Chip variant="success" size="sm" data-testid="mapa-socket-chip">
              Sala mapa en vivo
            </Chip>
          ) : estadoConexionMapa === 'conectando' ? (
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

      {/* Contenedor del mapa Leaflet */}
      <div className={styles.mapCanvasWrapper} style={{ height }}>
        <DynamicMapaOperativoInner
          incidentes={incidentes}
          incidentesMapa={usarIncidentesGeoJson ? incidentesGeoJson : undefined}
          recursosTerrenoMapa={recursosTerrenoGeoJson}
          eventosPrevencion={eventosPrevencion}
          eventosRecuperacion={eventosRecuperacion}
          cuadrillas={cuadrillas}
          unidadesTelemetria={mostrarControlesTelemetria ? unidadesFiltradas : []}
          onSelectIncidente={onSelectIncidente}
          onAsignarPatrullaIncidente={onAsignarPatrullaIncidente}
          onSelectCuadrilla={onSelectCuadrilla}
          onSelectUnidadTelemetria={handleSelectUnidadDesdeMapa}
          onSelectUnidadTerreno={(unidad) => setUnidadTerrenoSeleccionada(unidad)}
          mostrarIncidentes={mostrarIncidentes}
          soloFibe={soloFibe}
          mostrarPatrullas={mostrarPatrullas}
          mostrarCuadrillas={mostrarCuadrillas}
          mostrarAsistentesSociales={mostrarAsistentesSociales}
          mostrarPrevenciones={mostrarPrevenciones}
          mostrarRecuperaciones={mostrarRecuperaciones}
          mostrarPrecisionTodas={mostrarPrecisionTodas}
          puedeAsignarPatrulla={puedeAsignarPatrulla}
          unidadSeleccionadaClave={unidadSeleccionadaActiva}
          unidadTerrenoSeleccionadaId={unidadTerrenoSeleccionada?.properties.id ?? null}
          centrarValdiviaSeq={centrarValdiviaSeq}
          centrarCoordsSolicitud={centrarCoordsEfectivo}
          ahoraTickMs={ahoraTickMs}
        />
      </div>

      {/* Leyenda accesible (cada capa con su ícono + color único; prioridad por etiqueta) */}
      <div className={styles.legendBar} aria-label="Leyenda de prioridades y señales del mapa">
        <div className={styles.legendItems}>
          <strong>Prioridad (etiqueta en pin):</strong>
          <span className={styles.legendItem}>
            <strong>CRÍT</strong> (Crítica)
          </span>
          <span className={styles.legendItem}>
            <strong>ALTA</strong>
          </span>
          <span className={styles.legendItem}>
            <strong>MED</strong> (Media)
          </span>
          <span className={styles.legendItem}>
            <strong>BAJA</strong>
          </span>
        </div>
        <div className={styles.legendItems}>
          <span>Haz clic en un marcador para ver su detalle y acciones rápidas</span>
        </div>
      </div>

      {/* Drawer lateral de detalle de unidad en terreno (H19) */}
      <UnidadTerrenoDrawer
        key={unidadTerrenoSeleccionada?.properties.id ?? 'unidad-none'}
        unidad={unidadTerrenoSeleccionada}
        onCerrar={() => setUnidadTerrenoSeleccionada(null)}
        onCentrarEnMapa={handleCentrarUnidadTerreno}
        onSelectCuadrilla={onSelectCuadrilla}
      />
    </div>
  );
};

export default MapaOperativoMando;
