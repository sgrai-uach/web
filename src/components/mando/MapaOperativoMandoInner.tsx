'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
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
import type { PuntoEnfocadoMapa } from './MapaOperativoMando';
import type { UnidadTelemetriaEnriquecida } from '@/types/telemetria';
import type { CoordenadaHitoMapa } from '@/types/misiones';
import {
  VALDIVIA_CENTER,
  VALDIVIA_DEFAULT_ZOOM,
  type CuadranteLimiteItem,
  type IncidenteMapaItem,
  type PuntoCriticoMapaItem,
  type RecursoMapaItem,
} from '@/types/mapaIntegral';
import {
  geoJsonCoordsToLatLng,
  type IncidenteMapaFeature,
  type RecursoTerrenoMapaFeature,
} from '@/types/mapa';
import {
  createIncidenteMapaIconHtml,
  createIncidenteMapaPopupHtml,
  createRecursoTerrenoPopupHtml,
  createUnidadTerrenoIconHtml,
} from './mapaIconHelpers';
import {
  escapeHtml,
  createUnidadTelemetriaIconHtml,
  createUnidadTelemetriaPopupHtml,
  obtenerEstiloCirculoPrecision,
} from './mapaTelemetriaHelpers';
import {
  createHitoMisionPinSvg,
  createIncidentePinSvg,
  createIncidentePopupHtml,
  createPrevencionPinSvg,
  createPrevencionPopupHtml,
  createPuntoCriticoPinSvg,
  createPuntoCriticoPopupHtml,
  createRecuperacionPinSvg,
  createRecuperacionPopupHtml,
  createRecursoPinSvg,
  createRecursoPopupHtml,
} from './mapaCapasHelpers';
import { renderizarCapaCuadrantesLeaflet } from '@/lib/maps/renderCuadrantesLayer';
import styles from './MapaOperativoMando.module.css';

export interface SolicitudCentrarUnidad {
  clave: string;
  seq: number;
}

export interface SolicitudCentrarCoordenada extends CoordenadaHitoMapa {
  seq: number;
}

export interface SolicitudCentrarCoords {
  lat: number;
  lng: number;
  seq: number;
}

export interface MapaOperativoMandoInnerProps {
  /** Cuando es true, bloquea en UI cualquier botón de acción táctica, edición o despacho. */
  readOnly?: boolean;
  incidentes?: (IncidenteResumen | IncidenteMapaItem)[];
  incidentesMapa?: IncidenteMapaFeature[];
  recursosTerrenoMapa?: RecursoTerrenoMapaFeature[];
  puntosCriticos?: PuntoCriticoMapaItem[];
  recursos?: RecursoMapaItem[];
  limitesCuadrantes?: CuadranteLimiteItem[];
  eventosPrevencion?: (
    | EventoPrevencionDTO
    | EventoPrevencionListItemDTO
    | DetalleEventoPrevencionResponse
  )[];
  eventosRecuperacion?: (EventoRecuperacionResponse | DetalleEventoRecuperacionResponse)[];
  cuadrillas?: CuadrillaItem[];
  puntoEnfocado?: PuntoEnfocadoMapa | null;
  unidadesTelemetria?: UnidadTelemetriaEnriquecida[];

  onSelectIncidente?: (id: string) => void;
  onAsignarPatrullaIncidente?: (id: string, feature?: IncidenteMapaFeature) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  onSelectUnidadTelemetria?: (clave: string | null) => void;
  onSelectUnidadTerreno?: (unidad: RecursoTerrenoMapaFeature) => void;
  mostrarIncidentes?: boolean;
  soloFibe?: boolean;
  mostrarPatrullas?: boolean;
  mostrarCuadrillas?: boolean;
  mostrarAsistentesSociales?: boolean;
  mostrarPuntosCriticos?: boolean;
  mostrarRecursos?: boolean;
  mostrarTelemetria?: boolean;
  mostrarCuadrantes?: boolean;
  modoDaltonismo?: boolean;
  mostrarPrevenciones?: boolean;
  mostrarRecuperaciones?: boolean;
  mostrarPrecisionTodas?: boolean;
  puedeAsignarPatrulla?: boolean;
  unidadSeleccionadaClave?: string | null;
  unidadTerrenoSeleccionadaId?: string | null;
  unidadCentrarSolicitud?: SolicitudCentrarUnidad | null;
  coordenadaCentrarSolicitud?: SolicitudCentrarCoordenada | null;
  centrarValdiviaSeq?: number;
  centrarCoordsSolicitud?: SolicitudCentrarCoords | null;
  ahoraTickMs?: number;
}

function aplicarDesplazamientoSuperposicion(
  coords: [number, number],
  vistos: Map<string, number>
): [number, number] {
  const key = `${coords[0].toFixed(4)},${coords[1].toFixed(4)}`;
  const count = vistos.get(key) ?? 0;
  vistos.set(key, count + 1);
  if (count === 0) return coords;

  const angle = count * 2.399963;
  const radius = 0.00028 * (1 + Math.floor((count - 1) / 6) * 0.65);
  return [
    coords[0] + Math.sin(angle) * radius,
    coords[1] + Math.cos(angle) * radius,
  ];
}

export default function MapaOperativoMandoInner({
  readOnly = false,
  incidentes = [],
  incidentesMapa,
  recursosTerrenoMapa,
  puntosCriticos = [],
  recursos = [],
  limitesCuadrantes = [],
  eventosPrevencion = [],
  eventosRecuperacion = [],
  cuadrillas = [],
  puntoEnfocado = null,
  unidadesTelemetria = [],
  onSelectIncidente,
  onAsignarPatrullaIncidente,
  onSelectCuadrilla,
  onSelectUnidadTelemetria,
  onSelectUnidadTerreno,
  mostrarIncidentes = true,
  soloFibe = false,
  mostrarPatrullas = true,
  mostrarCuadrillas = true,
  mostrarAsistentesSociales = true,
  mostrarPuntosCriticos = true,
  mostrarRecursos = true,
  mostrarTelemetria = true,
  mostrarCuadrantes = true,
  modoDaltonismo = false,
  mostrarPrevenciones = true,
  mostrarRecuperaciones = true,
  mostrarPrecisionTodas = false,
  puedeAsignarPatrulla = true,
  unidadSeleccionadaClave = null,
  unidadTerrenoSeleccionadaId = null,
  unidadCentrarSolicitud = null,
  coordenadaCentrarSolicitud = null,
  centrarValdiviaSeq = 0,
  centrarCoordsSolicitud = null,
  ahoraTickMs,
}: MapaOperativoMandoInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const cuadrantesLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const recursosTerrenoLayerRef = useRef<L.LayerGroup | null>(null);
  const focusLayerRef = useRef<L.LayerGroup | null>(null);
  const precisionLayerRef = useRef<L.LayerGroup | null>(null);
  const telemetriaLayerRef = useRef<L.LayerGroup | null>(null);
  const hitoPinLayerRef = useRef<L.LayerGroup | null>(null);
  const telemetriaMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const precisionCirclesRef = useRef<Map<string, L.Circle>>(new Map());
  const unidadesPorClaveRef = useRef<Map<string, UnidadTelemetriaEnriquecida>>(new Map());
  const onSelectUnidadRef = useRef(onSelectUnidadTelemetria);
  const onSelectCuadrillaRef = useRef(onSelectCuadrilla);
  const onSelectIncidenteRef = useRef(onSelectIncidente);

  useEffect(() => {
    onSelectUnidadRef.current = onSelectUnidadTelemetria;
  }, [onSelectUnidadTelemetria]);

  useEffect(() => {
    onSelectCuadrillaRef.current = onSelectCuadrilla;
  }, [onSelectCuadrilla]);

  useEffect(() => {
    onSelectIncidenteRef.current = onSelectIncidente;
  }, [onSelectIncidente]);

  // Inicialización del mapa de Valdivia
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: VALDIVIA_CENTER,
      zoom: VALDIVIA_DEFAULT_ZOOM,
      zoomControl: true,
      attributionControl: true,
    });
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    if (typeof map.createPane === 'function') {
      const paneCuadrantes = map.createPane('cuadrantesPane');
      if (paneCuadrantes) {
        paneCuadrantes.style.zIndex = '350';
      }
    }

    const cuadrantesLayer = L.layerGroup().addTo(map);
    cuadrantesLayerRef.current = cuadrantesLayer;

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    const recursosTerrenoLayer = L.layerGroup().addTo(map);
    recursosTerrenoLayerRef.current = recursosTerrenoLayer;

    const focusLayer = L.layerGroup().addTo(map);
    focusLayerRef.current = focusLayer;

    // Capa inferior para círculos de precisión GPS (no bloquea clics sobre marcadores)
    const precisionLayer = L.layerGroup().addTo(map);
    precisionLayerRef.current = precisionLayer;

    // Capa dedicada para unidades GPS en tiempo real (evita parpadeo al actualizar incidentes)
    const telemetriaLayer = L.layerGroup().addTo(map);
    telemetriaLayerRef.current = telemetriaLayer;

    // Capa dedicada para marcador de hito georreferenciado desde línea de tiempo (HU-23)
    const hitoPinLayer = L.layerGroup().addTo(map);
    hitoPinLayerRef.current = hitoPinLayer;

    const resizeTimeout = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    const markersMap = telemetriaMarkersRef.current;
    const circlesMap = precisionCirclesRef.current;

    return () => {
      clearTimeout(resizeTimeout);
      markersMap.clear();
      circlesMap.clear();
      map.remove();
      mapInstanceRef.current = null;
      cuadrantesLayerRef.current = null;
      markersLayerRef.current = null;
      recursosTerrenoLayerRef.current = null;
      focusLayerRef.current = null;
      precisionLayerRef.current = null;
      telemetriaLayerRef.current = null;
      hitoPinLayerRef.current = null;
    };
  }, []);

  const conteoIncidentesPorCuadrante = useMemo(() => {
    if (limitesCuadrantes.length === 0) return undefined;
    if (incidentesMapa === undefined && incidentes.length === 0) return undefined;

    const conteo: Record<string, number> = {};
    const porNombre = new Map<string, string>();
    for (const c of limitesCuadrantes) {
      conteo[c.id] = 0;
      porNombre.set(c.nombre.trim().toLowerCase(), c.id);
    }

    if (incidentesMapa !== undefined) {
      for (const feat of incidentesMapa) {
        if (soloFibe && !feat.properties.requiereAsistenciaSocial) continue;
        const props = feat.properties as unknown as {
          cuadranteId?: string | null;
          cuadranteNombre?: string | null;
        };
        const cid =
          (props.cuadranteId && conteo[props.cuadranteId] !== undefined
            ? props.cuadranteId
            : undefined) ??
          (props.cuadranteNombre
            ? porNombre.get(props.cuadranteNombre.trim().toLowerCase())
            : undefined);
        if (cid) {
          conteo[cid] = (conteo[cid] ?? 0) + 1;
        }
      }
      return conteo;
    }

    for (const inc of incidentes) {
      const item = inc as unknown as {
        cuadranteId?: string | null;
        cuadrante?: { id?: string; nombre?: string } | null;
        cuadranteNombre?: string | null;
      };
      const cid =
        (item.cuadrante?.id && conteo[item.cuadrante.id] !== undefined
          ? item.cuadrante.id
          : undefined) ??
        (item.cuadranteId && conteo[item.cuadranteId] !== undefined
          ? item.cuadranteId
          : undefined) ??
        (item.cuadrante?.nombre
          ? porNombre.get(item.cuadrante.nombre.trim().toLowerCase())
          : undefined) ??
        (item.cuadranteNombre
          ? porNombre.get(item.cuadranteNombre.trim().toLowerCase())
          : undefined);
      if (cid) {
        conteo[cid] = (conteo[cid] ?? 0) + 1;
      }
    }
    return conteo;
  }, [limitesCuadrantes, incidentesMapa, incidentes, soloFibe]);

  // Capa 5: Límites geográficos de los Cuadrantes (GeoJSON + patrones de daltonismo)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = cuadrantesLayerRef.current;
    if (!map || !layer) return;

    renderizarCapaCuadrantesLeaflet(map, layer, limitesCuadrantes, {
      mostrarCuadrantes,
      modoDaltonismo,
      mostrarConteoIncidentes: true,
      conteoIncidentesPorCuadrante,
      permitirClickEnMapa: false,
      paneName: 'cuadrantesPane',
      leafletInstance: L,
    });
  }, [limitesCuadrantes, mostrarCuadrantes, modoDaltonismo, conteoIncidentesPorCuadrante]);

  // Capas puntuales: Incidentes, Puntos Críticos, Recursos y Eventos operativos (H19)
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    // 1. Incidentes activos (priorizando GeoJSON H19 cuando está provisto)
    if (mostrarIncidentes) {
      if (incidentesMapa !== undefined) {
        const coordsVistasInc = new Map<string, number>();
        incidentesMapa
          .filter((f) => !soloFibe || f.properties.requiereAsistenciaSocial)
          .forEach((feature) => {
            const rawCoords = geoJsonCoordsToLatLng(feature.geometry?.coordinates);
            if (!rawCoords) return;
            const coords = aplicarDesplazamientoSuperposicion(rawCoords, coordsVistasInc);
            const props = feature.properties;

            const iconHtml = createIncidenteMapaIconHtml({
              prioridad: props.prioridad,
              requiereAsistenciaSocial: props.requiereAsistenciaSocial,
              fibeDestacado: soloFibe,
            });
            const icon = L.divIcon({
              html: iconHtml,
              className: 'marcador-incidente',
              iconSize: [36, 44],
              iconAnchor: [18, 22],
              popupAnchor: [0, -22],
            });

            const popupHtml = createIncidenteMapaPopupHtml(
              props,
              puedeAsignarPatrulla && !readOnly
            );
            const marker = L.marker(coords, { icon, draggable: false }).addTo(layer);
            marker.bindPopup(popupHtml);

            marker.on('popupopen', (e) => {
              const popupEl = e.popup?.getElement?.();
              if (!popupEl) return;
              const btnDetalle = popupEl.querySelector<HTMLButtonElement>('[data-action="ver-detalle"]');
              if (btnDetalle) {
                btnDetalle.onclick = () => onSelectIncidenteRef.current?.(props.id);
              }
              const btnAsignar = popupEl.querySelector<HTMLButtonElement>('[data-action="asignar-patrulla"]');
              if (btnAsignar) {
                btnAsignar.onclick = () => {
                  onAsignarPatrullaIncidente?.(props.id, feature);
                };
              }
            });
          });
      } else {
        incidentes.forEach((inc) => {
        if (
          typeof inc.latitud !== 'number' ||
          !Number.isFinite(inc.latitud) ||
          typeof inc.longitud !== 'number' ||
          !Number.isFinite(inc.longitud)
        ) {
          return;
        }

        const pinSvg = createIncidentePinSvg(inc.prioridad);
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">${pinSvg}</div>`,
          className: 'marcador-incidente',
          iconSize: [32, 42],
          iconAnchor: [16, 42],
          popupAnchor: [0, -38],
        });

        const cuadrillaAsignada = !readOnly
          ? cuadrillas.find(
              (c) =>
                c.misionActiva?.incidente?.id === inc.id ||
                c.misionActiva?.incidente?.codigo === inc.codigo
            ) ||
            (inc as unknown as { cuadrilla?: { id: string; nombre: string } }).cuadrilla ||
            null
          : null;

        const popupHtml = createIncidentePopupHtml(inc, {
          readOnly,
          cuadrillaAsignada,
        });

        const marker = L.marker([inc.latitud, inc.longitud], {
          icon,
          draggable: false,
        }).addTo(layer);
        marker.bindPopup(popupHtml);

        if (!readOnly) {
          marker.on('popupopen', () => {
            const btn = document.getElementById(`btn-ver-incidente-${inc.id}`);
            if (btn) {
              btn.onclick = () => {
                onSelectIncidenteRef.current?.(inc.id);
              };
            }

            const btnCuadrilla = document.getElementById(`btn-ver-cuadrilla-${inc.id}`);
            if (btnCuadrilla && cuadrillaAsignada?.id) {
              btnCuadrilla.onclick = () => {
                onSelectCuadrillaRef.current?.(cuadrillaAsignada.id);
              };
            }
          });
        }
      });
      }
    }

    // 2a. Puntos Críticos comunales catastrados (H49)
    if (mostrarPuntosCriticos && puntosCriticos.length > 0) {
      puntosCriticos.forEach((punto) => {
        if (typeof punto.latitud !== 'number' || typeof punto.longitud !== 'number') return;

        const prioridadClase = (punto.prioridad || 'media').trim().toLowerCase();
        const pinSvg = createPuntoCriticoPinSvg(punto.prioridad);
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.32)); cursor: pointer;">${pinSvg}</div>`,
          className: `marcador-punto-critico marcador-punto-critico-${prioridadClase}`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          popupAnchor: [0, -18],
        });

        const marker = L.marker([punto.latitud, punto.longitud], {
          icon,
          draggable: false,
        }).addTo(layer);
        marker.bindPopup(createPuntoCriticoPopupHtml(punto, { readOnly }));
      });
    }

    // 2b. Eventos de prevención (H30 en Centro de Mando)
    if (mostrarPrevenciones && eventosPrevencion.length > 0) {
      eventosPrevencion.forEach((prev) => {
        if (prev.estado === 'COMPLETADA' || prev.estado === 'CANCELADA') {
          return;
        }
        if (
          typeof prev.latitud !== 'number' ||
          !Number.isFinite(prev.latitud) ||
          typeof prev.longitud !== 'number' ||
          !Number.isFinite(prev.longitud)
        ) {
          return;
        }

        const pinSvg = createPrevencionPinSvg();
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 6px rgba(217,119,6,0.5)); cursor: pointer;">${pinSvg}</div>`,
          className: 'marcador-prevencion',
          iconSize: [36, 46],
          iconAnchor: [18, 46],
          popupAnchor: [0, -42],
        });

        const marker = L.marker([prev.latitud, prev.longitud], {
          icon,
          draggable: false,
        }).addTo(layer);
        marker.bindPopup(createPrevencionPopupHtml(prev, { readOnly }));
      });
    }

    // 3a. Recursos logísticos individuales disponibles/operativos (H49)
    if (mostrarRecursos && recursos.length > 0) {
      recursos.forEach((recurso) => {
        if (typeof recurso.latitud !== 'number' || typeof recurso.longitud !== 'number') return;

        const estadoClase = (recurso.estado || 'disponible').trim().toLowerCase();
        const pinSvg = createRecursoPinSvg(recurso.estado);
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.28)); cursor: pointer;">${pinSvg}</div>`,
          className: `marcador-recurso marcador-recurso-${estadoClase}`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -16],
        });

        const marker = L.marker([recurso.latitud, recurso.longitud], {
          icon,
          draggable: false,
        }).addTo(layer);
        marker.bindPopup(createRecursoPopupHtml(recurso, { readOnly }));
      });
    }

    // 3b. Eventos de recuperación (H29 en Centro de Mando)
    if (mostrarRecuperaciones && eventosRecuperacion && eventosRecuperacion.length > 0) {
      eventosRecuperacion.forEach((rec) => {
        if (
          typeof rec.latitud !== 'number' ||
          !Number.isFinite(rec.latitud) ||
          typeof rec.longitud !== 'number' ||
          !Number.isFinite(rec.longitud)
        ) {
          return;
        }

        const pinSvg = createRecuperacionPinSvg();
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 6px rgba(13,148,136,0.5)); cursor: pointer;">${pinSvg}</div>`,
          className: 'marcador-recuperacion',
          iconSize: [36, 46],
          iconAnchor: [18, 46],
          popupAnchor: [0, -42],
        });

        const marker = L.marker([rec.latitud, rec.longitud], {
          icon,
          draggable: false,
        }).addTo(layer);
        marker.bindPopup(createRecuperacionPopupHtml(rec, { readOnly }));
      });
    }
  }, [
    readOnly,
    incidentes,
    incidentesMapa,
    puntosCriticos,
    recursos,
    eventosPrevencion,
    eventosRecuperacion,
    cuadrillas,
    mostrarIncidentes,
    soloFibe,
    puedeAsignarPatrulla,
    mostrarPuntosCriticos,
    mostrarRecursos,
    mostrarPrevenciones,
    mostrarRecuperaciones,
    onAsignarPatrullaIncidente,
  ]);

  // Capa H19: Unidades en terreno desde personal.ultima_ubicacion + telemetría
  useEffect(() => {
    const layer = recursosTerrenoLayerRef.current;
    if (!layer) return;

    layer.clearLayers();
    if (!recursosTerrenoMapa || recursosTerrenoMapa.length === 0) return;

    const coordsVistas = new Map<string, number>();
    recursosTerrenoMapa.forEach((feature) => {
      const props = feature.properties;
      if (props.tipoUnidad === 'PATRULLA' && !mostrarPatrullas) return;
      if (props.tipoUnidad === 'CUADRILLA' && !mostrarCuadrillas) return;
      if (props.tipoUnidad === 'ASISTENTE_SOCIAL' && !mostrarAsistentesSociales) return;

      const rawCoords = geoJsonCoordsToLatLng(feature.geometry?.coordinates);
      if (!rawCoords) return;
      const coords = aplicarDesplazamientoSuperposicion(rawCoords, coordsVistas);

      const seleccionada = unidadTerrenoSeleccionadaId === props.id;
      const icon = L.divIcon({
        html: createUnidadTerrenoIconHtml(props, seleccionada),
        className: `marcador-unidad-terreno marcador-unidad-${props.tipoUnidad.toLowerCase()}`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });

      const marker = L.marker(coords, { icon, draggable: false }).addTo(layer);
      marker.bindPopup(createRecursoTerrenoPopupHtml(props, ahoraTickMs));

      marker.on('click', () => {
        onSelectUnidadTerreno?.(feature);
      });

      marker.on('popupopen', (e) => {
        const popupEl = e.popup?.getElement?.();
        if (!popupEl) return;
        const btnUnidad = popupEl.querySelector<HTMLButtonElement>('[data-action="ver-unidad"]');
        if (btnUnidad) {
          btnUnidad.onclick = () => onSelectUnidadTerreno?.(feature);
        }
      });
    });
  }, [
    recursosTerrenoMapa,
    mostrarPatrullas,
    mostrarCuadrillas,
    mostrarAsistentesSociales,
    unidadTerrenoSeleccionadaId,
    ahoraTickMs,
    onSelectUnidadTerreno,
  ]);

  // Centrado y marcador contextual cuando se enfoca una coordenada desde bitácora (HU-42)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const focusLayer = focusLayerRef.current;
    if (!map || !focusLayer) return;

    focusLayer.clearLayers();
    if (!puntoEnfocado) return;

    const { latitud, longitud, etiqueta } = puntoEnfocado;
    if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) return;

    map.setView([latitud, longitud], 16, { animate: true });

    const pinSvg = `
      <svg width="36" height="46" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 0C8.05888 0 0 8.05888 0 18C0 31.5 18 46 18 46C18 46 36 31.5 36 18C36 8.05888 27.9411 0 18 0Z" fill="#4FAE9B"/>
        <circle cx="18" cy="18" r="7" fill="#FFFFFF"/>
        <circle cx="18" cy="18" r="3.5" fill="#14505A"/>
      </svg>
    `;

    const icon = L.divIcon({
      html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 6px rgba(20,80,90,0.45));">${pinSvg}</div>`,
      className: 'marcador-ubicacion-enfocada',
      iconSize: [36, 46],
      iconAnchor: [18, 46],
      popupAnchor: [0, -42],
    });

    const marker = L.marker([latitud, longitud], { icon }).addTo(focusLayer);
    marker.bindPopup(
      `<div style="font-family: inherit; font-size: 12px; color: #2B2B2B;">
        <strong style="color: #14505A;">${escapeHtml(etiqueta || 'Ubicación en Terreno')}</strong><br/>
        <span>${latitud.toFixed(5)}, ${longitud.toFixed(5)}</span>
      </div>`
    );
    marker.openPopup();
  }, [puntoEnfocado]);

  // Capa 4: Reconciliación incremental de unidades en terreno (en vivo y última posición persistida)
  useEffect(() => {
    const telemetriaLayer = telemetriaLayerRef.current;
    const precisionLayer = precisionLayerRef.current;
    if (!telemetriaLayer || !precisionLayer) return;

    const markersMap = telemetriaMarkersRef.current;
    const circlesMap = precisionCirclesRef.current;
    const clavesPresentesEnGeoJson = new Set(
      (recursosTerrenoMapa ?? []).map(
        (f) => `${f.properties.tipoUnidad}:${f.properties.id}`
      )
    );
    const unidadesVisibles = mostrarTelemetria
      ? unidadesTelemetria.filter((u) => !clavesPresentesEnGeoJson.has(u.clave))
      : [];
    const clavesActivas = new Set<string>();
    const nuevoMapaUnidades = new Map<string, UnidadTelemetriaEnriquecida>();

    for (const unidad of unidadesVisibles) {
      clavesActivas.add(unidad.clave);
      nuevoMapaUnidades.set(unidad.clave, unidad);
    }
    unidadesPorClaveRef.current = nuevoMapaUnidades;

    // 1. Retirar inmediatamente marcadores y círculos que ya no están activos o filtrados
    for (const [clave, marker] of Array.from(markersMap.entries())) {
      if (!clavesActivas.has(clave)) {
        if (typeof telemetriaLayer.removeLayer === 'function') {
          telemetriaLayer.removeLayer(marker);
        } else if (typeof marker.remove === 'function') {
          marker.remove();
        }
        markersMap.delete(clave);
      }
    }

    for (const [clave, circle] of Array.from(circlesMap.entries())) {
      const unidad = nuevoMapaUnidades.get(clave);
      const debeMostrarCirculo =
        Boolean(unidad) &&
        unidad?.senalActiva !== false &&
        (mostrarPrecisionTodas || unidadSeleccionadaClave === clave) &&
        typeof unidad?.precision === 'number' &&
        Number.isFinite(unidad.precision) &&
        unidad.precision > 0;

      if (!debeMostrarCirculo) {
        if (typeof precisionLayer.removeLayer === 'function') {
          precisionLayer.removeLayer(circle);
        } else if (typeof circle.remove === 'function') {
          circle.remove();
        }
        circlesMap.delete(clave);
      }
    }

    const ahoraRef = ahoraTickMs ?? Date.now();
    const puedeVerFichaCuadrilla = !readOnly && Boolean(onSelectCuadrillaRef.current);

    const vincularBotonFichaCuadrilla = (unidadId: string, popupEl?: HTMLElement | null) => {
      if (readOnly) return;
      const btnPorPopup = popupEl?.querySelector(
        '[data-action="ver-cuadrilla"]'
      ) as HTMLButtonElement | null;
      const btnCuadrilla =
        btnPorPopup ||
        (document.getElementById(
          `btn-ver-telemetria-cuadrilla-${unidadId}`
        ) as HTMLButtonElement | null);
      if (btnCuadrilla) {
        btnCuadrilla.onclick = () => {
          onSelectCuadrillaRef.current?.(unidadId);
        };
      }
    };

    // 2. Crear o actualizar cada unidad activa o con última posición persistida
    for (const unidad of unidadesVisibles) {
      const esSeleccionada = unidadSeleccionadaClave === unidad.clave;
      const iconHtml = createUnidadTelemetriaIconHtml(unidad, esSeleccionada);
      const tipoUnidadClase = (unidad.tipoUnidad || 'patrulla').trim().toLowerCase();
      const icon = L.divIcon({
        html: iconHtml,
        className: `marcador-telemetria marcador-telemetria-${tipoUnidadClase}`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
      });

      const popupHtml = createUnidadTelemetriaPopupHtml(unidad, {
        ahoraMs: ahoraRef,
        puedeVerFichaCuadrilla,
        readOnly,
      });

      const existingMarker = markersMap.get(unidad.clave);
      if (existingMarker) {
        if (typeof existingMarker.setLatLng === 'function') {
          existingMarker.setLatLng([unidad.lat, unidad.lng]);
        }
        if (typeof existingMarker.setIcon === 'function') {
          existingMarker.setIcon(icon);
        }
        if (typeof existingMarker.setPopupContent === 'function') {
          existingMarker.setPopupContent(popupHtml);
        } else {
          existingMarker.bindPopup(popupHtml);
        }
        if (!readOnly && unidad.tipoUnidad === 'CUADRILLA' && puedeVerFichaCuadrilla) {
          const popupEl =
            typeof existingMarker.getPopup === 'function'
              ? existingMarker.getPopup()?.getElement()
              : null;
          vincularBotonFichaCuadrilla(unidad.unidadId, popupEl);
        }
      } else {
        const marker = L.marker([unidad.lat, unidad.lng], {
          icon,
          zIndexOffset: 600,
          draggable: false,
        }).addTo(telemetriaLayer);
        marker.bindPopup(popupHtml);

        marker.on('click', () => {
          onSelectUnidadRef.current?.(unidad.clave);
        });

        marker.on('popupopen', (e: L.PopupEvent) => {
          onSelectUnidadRef.current?.(unidad.clave);
          if (!readOnly && unidad.tipoUnidad === 'CUADRILLA') {
            vincularBotonFichaCuadrilla(unidad.unidadId, e?.popup?.getElement?.());
          }
        });

        marker.on('popupclose', () => {
          onSelectUnidadRef.current?.(null);
        });

        markersMap.set(unidad.clave, marker);
      }

      // 3. Dibujar o actualizar círculo de precisión GPS si está activo y con señal en vivo
      const precisionValida =
        unidad.senalActiva !== false &&
        typeof unidad.precision === 'number' &&
        Number.isFinite(unidad.precision) &&
        unidad.precision > 0;

      if (
        precisionValida &&
        (mostrarPrecisionTodas || esSeleccionada) &&
        typeof L.circle === 'function'
      ) {
        const existingCircle = circlesMap.get(unidad.clave);
        if (existingCircle) {
          if (typeof existingCircle.setLatLng === 'function') {
            existingCircle.setLatLng([unidad.lat, unidad.lng]);
          }
          if (typeof existingCircle.setRadius === 'function') {
            existingCircle.setRadius(unidad.precision as number);
          }
        } else {
          const estilo = obtenerEstiloCirculoPrecision(unidad.tipoUnidad);
          const circle = L.circle([unidad.lat, unidad.lng], {
            radius: unidad.precision as number,
            interactive: false,
            ...estilo,
          }).addTo(precisionLayer);
          circlesMap.set(unidad.clave, circle);
        }
      }
    }
  }, [
    readOnly,
    unidadesTelemetria,
    recursosTerrenoMapa,
    mostrarTelemetria,
    mostrarPrecisionTodas,
    unidadSeleccionadaClave,
    ahoraTickMs,
  ]);

  // Centrar mapa en la unidad solicitada desde los controles de telemetría
  useEffect(() => {
    if (!unidadCentrarSolicitud) return;
    const map = mapInstanceRef.current;
    const unidad = unidadesPorClaveRef.current.get(unidadCentrarSolicitud.clave);
    if (!map || !unidad) return;

    const zoomDestino = Math.max(
      typeof map.getZoom === 'function' ? map.getZoom() : 15,
      15
    );

    if (typeof map.flyTo === 'function') {
      map.flyTo([unidad.lat, unidad.lng], zoomDestino, { duration: 0.6 });
    } else if (typeof map.setView === 'function') {
      map.setView([unidad.lat, unidad.lng], zoomDestino);
    }

    const marker = telemetriaMarkersRef.current.get(unidad.clave);
    if (marker && typeof marker.openPopup === 'function') {
      marker.openPopup();
    }
  }, [unidadCentrarSolicitud]);

  // Centrar mapa y destacar marcador ante coordenadas enviadas desde Timeline de Misión (HU-23)
  useEffect(() => {
    const hitoLayer = hitoPinLayerRef.current;
    const map = mapInstanceRef.current;
    if (!hitoLayer || !map) return;

    hitoLayer.clearLayers();

    if (!coordenadaCentrarSolicitud) return;
    const { latitud, longitud, etiqueta, descripcion, fechaHoraChile } =
      coordenadaCentrarSolicitud;

    if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) return;

    const icon = L.divIcon({
      html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 6px rgba(20,80,90,0.55));">${createHitoMisionPinSvg()}</div>`,
      className: 'marcador-hito-mision',
      iconSize: [34, 44],
      iconAnchor: [17, 44],
      popupAnchor: [0, -40],
    });

    const popupHtml = `
      <div style="font-family: inherit; font-size: 13px; color: #2B2B2B; min-width: 210px; max-width: 270px; padding: 2px;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #1B6F7D; margin-bottom: 4px;">
          Hito de Misión
        </div>
        <div style="font-weight: 700; color: #14505A; margin-bottom: 4px;">
          ${escapeHtml(etiqueta)}
        </div>
        ${
          fechaHoraChile
            ? `<div style="font-size: 11px; color: #5F676E; margin-bottom: 4px;">${escapeHtml(fechaHoraChile)} (Chile)</div>`
            : ''
        }
        ${
          descripcion
            ? `<div style="font-size: 12px; color: #2B2B2B; margin-bottom: 6px;">${escapeHtml(descripcion)}</div>`
            : ''
        }
        <div style="font-size: 11px; color: #5F676E;">
          GPS: ${latitud.toFixed(5)}, ${longitud.toFixed(5)}
        </div>
      </div>
    `;

    const marker = L.marker([latitud, longitud], {
      icon,
      zIndexOffset: 750,
    }).addTo(hitoLayer);
    marker.bindPopup(popupHtml);

    const zoomDestino = Math.max(
      typeof map.getZoom === 'function' ? map.getZoom() : 16,
      16
    );

    if (typeof map.flyTo === 'function') {
      map.flyTo([latitud, longitud], zoomDestino, { duration: 0.6 });
    } else if (typeof map.setView === 'function') {
      map.setView([latitud, longitud], zoomDestino);
    }

    if (typeof marker.openPopup === 'function') {
      marker.openPopup();
    }
  }, [coordenadaCentrarSolicitud]);

  // Centrar mapa en coordenadas oficiales de Valdivia (-39.8142, -73.2459)
  useEffect(() => {
    if (!centrarValdiviaSeq) return;
    const map = mapInstanceRef.current;
    if (!map) return;

    if (typeof map.flyTo === 'function') {
      map.flyTo(VALDIVIA_CENTER, VALDIVIA_DEFAULT_ZOOM, { duration: 0.5 });
    } else if (typeof map.setView === 'function') {
      map.setView(VALDIVIA_CENTER, VALDIVIA_DEFAULT_ZOOM);
    }
  }, [centrarValdiviaSeq]);

  // Centrar mapa en coordenadas específicas (desde UnidadTerrenoDrawer)
  useEffect(() => {
    if (!centrarCoordsSolicitud) return;
    const map = mapInstanceRef.current;
    if (!map) return;
    const zoomDestino = Math.max(
      typeof map.getZoom === 'function' ? map.getZoom() : 15,
      15
    );
    if (typeof map.flyTo === 'function') {
      map.flyTo([centrarCoordsSolicitud.lat, centrarCoordsSolicitud.lng], zoomDestino, {
        duration: 0.6,
      });
    } else if (typeof map.setView === 'function') {
      map.setView([centrarCoordsSolicitud.lat, centrarCoordsSolicitud.lng], zoomDestino);
    }
  }, [centrarCoordsSolicitud]);

  return (
    <div
      ref={mapContainerRef}
      className={styles.mapCanvas}
      aria-label={
        readOnly
          ? 'Mapa cartográfico integral de solo lectura de la comuna de Valdivia'
          : 'Mapa cartográfico táctico de incidentes, prevención y recuperación'
      }
    />
  );
}
