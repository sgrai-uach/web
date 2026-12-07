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
import type { FiltroTipoUnidadMapa } from '@/types/telemetria';
import { usePuedeLeerTelemetria } from '@/hooks/usePermisosMando';
import { useMapaTelemetria } from '@/hooks/useMapaTelemetria';
import { enriquecerUnidadesTelemetria } from './mapaTelemetriaHelpers';
import type {
  SolicitudCentrarCoordenada,
  SolicitudCentrarUnidad,
} from './MapaOperativoMandoInner';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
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
} from 'lucide-react';
import telemetryStyles from './MapaTelemetriaPanel.module.css';

export interface MapaOperativoMandoProps {
  incidentes?: IncidenteResumen[];
  eventosRecuperacion?: (EventoRecuperacionResponse | DetalleEventoRecuperacionResponse)[];
  eventosPrevencion?: (EventoPrevencionDTO | EventoPrevencionListItemDTO | DetalleEventoPrevencionResponse)[];
  cuadrillas?: CuadrillaItem[];
  patrullas?: PatrullaVerificadoraDTO[];
  /** Permite sobrescribir el permiso RBAC de telemetría (por defecto evalúa misiones:leer / ADMIN) */
  telemetriaHabilitada?: boolean;
  coordenadaCentrarSolicitud?: SolicitudCentrarCoordenada | null;
  onLimpiarCoordenadaCentrada?: () => void;
  onSelectIncidente?: (id: string) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  onCrearRecuperacion?: () => void;
  onCrearPrevencion?: () => void;
  height?: string;
}

const DynamicMapaOperativoInner = dynamic(() => import('./MapaOperativoMandoInner'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100%',
        height: '480px',
        backgroundColor: 'var(--color-bg-light, #ECEFF3)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-charcoal, #3B3F45)',
        fontSize: '0.875rem',
        border: '1px solid var(--border-color-neutral, #DFE3E8)',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: '0.25rem', color: 'var(--color-primary-teal, #1B6F7D)' }}>
        Cargando Mapa Operativo de Valdivia...
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted, #5F676E)' }}>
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
  telemetriaHabilitada,
  coordenadaCentrarSolicitud = null,
  onLimpiarCoordenadaCentrada,
  onSelectIncidente,
  onSelectCuadrilla,
  onCrearRecuperacion,
  onCrearPrevencion,
  height = '520px',
}) => {
  const [mostrarIncidentes, setMostrarIncidentes] = useState(true);
  const [mostrarPrevenciones, setMostrarPrevenciones] = useState(true);
  const [mostrarRecuperaciones, setMostrarRecuperaciones] = useState(true);

  const [filtroUnidad, setFiltroUnidad] = useState<FiltroTipoUnidadMapa>('TODAS');
  const [mostrarPrecisionTodas, setMostrarPrecisionTodas] = useState(false);
  const [unidadSeleccionadaClave, setUnidadSeleccionadaClave] = useState<string | null>(null);
  const [unidadSelectManual, setUnidadSelectManual] = useState<string>('');
  const [unidadCentrarSolicitud, setUnidadCentrarSolicitud] =
    useState<SolicitudCentrarUnidad | null>(null);
  const [ahoraTickMs, setAhoraTickMs] = useState<number>(() => Date.now());

  const puedeLeerTelemetriaContexto = usePuedeLeerTelemetria();
  const puedeLeerTelemetria =
    telemetriaHabilitada !== undefined ? telemetriaHabilitada : puedeLeerTelemetriaContexto;

  const {
    posiciones,
    cargandoInicial,
    estadoConexion,
    sinPermiso,
    errorNoBloqueante,
  } = useMapaTelemetria({ enabled: puedeLeerTelemetria });

  // Actualizar marcas relativas ("Hace 15 s") periódicamente solo mientras haya unidades activas
  useEffect(() => {
    if (posiciones.length === 0) return;
    const interval = setInterval(() => {
      setAhoraTickMs(Date.now());
    }, 5_000);
    return () => clearInterval(interval);
  }, [posiciones.length]);

  const unidadesEnriquecidas = useMemo(
    () => enriquecerUnidadesTelemetria(posiciones, patrullas, cuadrillas),
    [posiciones, patrullas, cuadrillas]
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

  const mostrarControlesTelemetria = puedeLeerTelemetria && !sinPermiso;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid var(--border-color-neutral, #DFE3E8)',
        backgroundColor: '#FFFFFF',
        width: '100%',
      }}
    >
      {/* Barra de herramientas de capas cartográficas */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '10px 16px',
          backgroundColor: 'var(--color-bg-light, #ECEFF3)',
          borderBottom: '1px solid var(--border-color-neutral, #DFE3E8)',
          fontSize: '13px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
            <Layers size={16} color="var(--color-primary-teal, #1B6F7D)" />
            <span>Capas Cartográficas:</span>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={mostrarIncidentes}
              onChange={(e) => setMostrarIncidentes(e.target.checked)}
            />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  backgroundColor: '#1B6F7D',
                  display: 'inline-block',
                }}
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
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  backgroundColor: '#D97706',
                  display: 'inline-block',
                }}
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
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '9999px',
                    backgroundColor: '#0D9488',
                    display: 'inline-block',
                  }}
                />
                Eventos de Recuperación ({eventosRecuperacion.length})
              </span>
            </label>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onCrearPrevencion && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onCrearPrevencion}
              title="Crear un nuevo evento de prevención territorial"
              style={{
                backgroundColor: '#B45309',
                color: '#FFFFFF',
                border: 'none',
              }}
            >
              <ShieldAlert size={14} style={{ marginRight: '6px' }} />
              <span>Crear Prevención</span>
            </Button>
          )}

          {onCrearRecuperacion && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onCrearRecuperacion}
              title="Crear un nuevo evento de recuperación territorial"
            >
              <Truck size={14} style={{ marginRight: '6px' }} />
              <span>Crear Recuperación</span>
            </Button>
          )}
        </div>
      </div>

      {/* Barra discreta de Telemetría GPS en Tiempo Real (HU-70) */}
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

            {cargandoInicial ? (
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
              {unidadesEnriquecidas.length === 1 ? 'unidad transmitiendo' : 'unidades transmitiendo'}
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
                >
                  <Crosshair size={13} style={{ marginRight: '5px' }} />
                  <span>Centrar</span>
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

      {/* Contenedor del mapa Leaflet */}
      <div style={{ width: '100%', height, position: 'relative' }}>
        <DynamicMapaOperativoInner
          incidentes={incidentes}
          eventosPrevencion={eventosPrevencion}
          eventosRecuperacion={eventosRecuperacion}
          cuadrillas={cuadrillas}
          unidadesTelemetria={mostrarControlesTelemetria ? unidadesFiltradas : []}
          onSelectIncidente={onSelectIncidente}
          onSelectCuadrilla={onSelectCuadrilla}
          onSelectUnidadTelemetria={handleSelectUnidadDesdeMapa}
          mostrarIncidentes={mostrarIncidentes}
          mostrarPrevenciones={mostrarPrevenciones}
          mostrarRecuperaciones={mostrarRecuperaciones}
          mostrarPrecisionTodas={mostrarPrecisionTodas}
          unidadSeleccionadaClave={unidadSeleccionadaActiva}
          unidadCentrarSolicitud={unidadCentrarSolicitud}
          coordenadaCentrarSolicitud={coordenadaCentrarSolicitud}
          ahoraTickMs={ahoraTickMs}
        />
      </div>
    </div>
  );
};

export default MapaOperativoMando;
