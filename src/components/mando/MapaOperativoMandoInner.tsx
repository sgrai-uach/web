'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { IncidenteResumen } from '@/services/incidentesService';
import type {
  EventoPrevencionDTO,
  EventoPrevencionListItemDTO,
  DetalleEventoPrevencionResponse,
} from '@/types/evento-prevencion';
import type { EventoRecuperacionResponse, DetalleEventoRecuperacionResponse } from '@/types/recuperacion';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { UnidadTelemetriaEnriquecida } from '@/types/telemetria';
import type { CoordenadaHitoMapa } from '@/types/misiones';
import {
  escapeHtml,
  createUnidadTelemetriaIconHtml,
  createUnidadTelemetriaPopupHtml,
  obtenerEstiloCirculoPrecision,
} from './mapaTelemetriaHelpers';

export interface SolicitudCentrarUnidad {
  clave: string;
  seq: number;
}

export interface SolicitudCentrarCoordenada extends CoordenadaHitoMapa {
  seq: number;
}

export interface MapaOperativoMandoInnerProps {
  incidentes?: IncidenteResumen[];
  eventosPrevencion?: (EventoPrevencionDTO | EventoPrevencionListItemDTO | DetalleEventoPrevencionResponse)[];
  eventosRecuperacion?: (EventoRecuperacionResponse | DetalleEventoRecuperacionResponse)[];
  cuadrillas?: CuadrillaItem[];
  unidadesTelemetria?: UnidadTelemetriaEnriquecida[];

  onSelectIncidente?: (id: string) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  onSelectUnidadTelemetria?: (clave: string | null) => void;
  mostrarIncidentes?: boolean;
  mostrarPrevenciones?: boolean;
  mostrarRecuperaciones?: boolean;
  mostrarPrecisionTodas?: boolean;
  unidadSeleccionadaClave?: string | null;
  unidadCentrarSolicitud?: SolicitudCentrarUnidad | null;
  coordenadaCentrarSolicitud?: SolicitudCentrarCoordenada | null;
  ahoraTickMs?: number;
}

// SVG de marcador para Incidentes
function createIncidentePinSvg(prioridad: string): string {
  const color =
    prioridad === 'CRITICA'
      ? '#D32F2F'
      : prioridad === 'ALTA'
      ? '#E65100'
      : prioridad === 'MEDIA'
      ? '#1B6F7D'
      : '#5F676E';

  return `
    <svg width="32" height="42" viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.16344 0 0 7.16344 0 16C0 28 16 42 16 42C16 42 32 28 32 16C32 7.16344 24.8366 0 16 0Z" fill="${color}"/>
      <circle cx="16" cy="16" r="6" fill="#FFFFFF"/>
      <circle cx="16" cy="16" r="3" fill="${color}"/>
    </svg>
  `;
}

// SVG de marcador exclusivo para Eventos de Prevención (Ámbar táctico con ícono de Escudo / Prevención)
function createPrevencionPinSvg(): string {
  return `
    <svg width="36" height="46" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 0C8.05888 0 0 8.05888 0 18C0 31.5 18 46 18 46C18 46 36 31.5 36 18C36 8.05888 27.9411 0 18 0Z" fill="#D97706"/>
      <circle cx="18" cy="18" r="10" fill="#FFFFFF"/>
      <path d="M18 11L13 13.5V18C13 21.5 15.2 24.5 18 25.5C20.8 24.5 23 21.5 23 18V13.5L18 11Z" fill="#B45309"/>
    </svg>
  `;
}

// SVG de marcador exclusivo para Eventos de Recuperación (Verde Esmeralda con ícono distintivo)
function createRecuperacionPinSvg(): string {
  return `
    <svg width="36" height="46" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 0C8.05888 0 0 8.05888 0 18C0 31.5 18 46 18 46C18 46 36 31.5 36 18C36 8.05888 27.9411 0 18 0Z" fill="#0D9488"/>
      <circle cx="18" cy="18" r="10" fill="#FFFFFF"/>
      <path d="M13 15H23V21H13V15ZM11 21H25V24H11V21ZM14 13H22V15H14V13Z" fill="#0F766E"/>
    </svg>
  `;
}

// SVG de marcador exclusivo para Hito Cronológico de Misión (HU-23)
function createHitoMisionPinSvg(): string {
  return `
    <svg width="34" height="44" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 0C8.05888 0 0 8.05888 0 18C0 31.5 18 46 18 46C18 46 36 31.5 36 18C36 8.05888 27.9411 0 18 0Z" fill="#14505A"/>
      <circle cx="18" cy="18" r="9" fill="#FFFFFF"/>
      <circle cx="18" cy="18" r="5" fill="#4FAE9B"/>
    </svg>
  `;
}

export default function MapaOperativoMandoInner({
  incidentes = [],
  eventosPrevencion = [],
  eventosRecuperacion = [],
  cuadrillas = [],
  unidadesTelemetria = [],
  onSelectIncidente,
  onSelectCuadrilla,
  onSelectUnidadTelemetria,
  mostrarIncidentes = true,
  mostrarPrevenciones = true,
  mostrarRecuperaciones = true,
  mostrarPrecisionTodas = false,
  unidadSeleccionadaClave = null,
  unidadCentrarSolicitud = null,
  coordenadaCentrarSolicitud = null,
  ahoraTickMs,
}: MapaOperativoMandoInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const precisionLayerRef = useRef<L.LayerGroup | null>(null);
  const telemetriaLayerRef = useRef<L.LayerGroup | null>(null);
  const hitoPinLayerRef = useRef<L.LayerGroup | null>(null);
  const telemetriaMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const precisionCirclesRef = useRef<Map<string, L.Circle>>(new Map());
  const unidadesPorClaveRef = useRef<Map<string, UnidadTelemetriaEnriquecida>>(new Map());
  const onSelectUnidadRef = useRef(onSelectUnidadTelemetria);
  const onSelectCuadrillaRef = useRef(onSelectCuadrilla);

  useEffect(() => {
    onSelectUnidadRef.current = onSelectUnidadTelemetria;
  }, [onSelectUnidadTelemetria]);

  useEffect(() => {
    onSelectCuadrillaRef.current = onSelectCuadrilla;
  }, [onSelectCuadrilla]);

  // Inicialización del mapa de Valdivia
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [-39.8142, -73.2459],
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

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
      markersLayerRef.current = null;
      precisionLayerRef.current = null;
      telemetriaLayerRef.current = null;
      hitoPinLayerRef.current = null;
    };
  }, []);

  // Actualización de marcadores cuando cambian los datos o filtros
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    // 1. Dibujar incidentes tácticos
    if (mostrarIncidentes) {
      incidentes.forEach((inc) => {
        if (!inc.latitud || !inc.longitud) return;

        const pinSvg = createIncidentePinSvg(inc.prioridad);
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); cursor: pointer;">${pinSvg}</div>`,
          className: 'marcador-incidente',
          iconSize: [32, 42],
          iconAnchor: [16, 42],
          popupAnchor: [0, -38],
        });

        const cuadrillaAsignada =
          cuadrillas.find(
            (c) =>
              c.misionActiva?.incidente?.id === inc.id ||
              c.misionActiva?.incidente?.codigo === inc.codigo
          ) ||
          (inc as unknown as { cuadrilla?: { id: string; nombre: string } }).cuadrilla;

        const cuadrillaHtml = cuadrillaAsignada
          ? `
            <div style="background-color: #E0F2F1; border: 1px solid #B2DFDB; padding: 4px 6px; margin-bottom: 6px; font-size: 11px;">
              <strong style="color: #14505A;">Cuadrilla en Terreno:</strong>
              <div style="color: #1B6F7D; font-weight: 600;">${escapeHtml(cuadrillaAsignada.nombre)}</div>
            </div>
            <button
              id="btn-ver-cuadrilla-${inc.id}"
              style="width: 100%; margin-top: 4px; background-color: #14505A; color: #FFFFFF; border: none; padding: 5px 8px; font-size: 12px; font-weight: 600; cursor: pointer; text-align: center;"
            >
              Ficha de Cuadrilla Desplegada
            </button>
          `
          : '';

        const popupHtml = `
          <div style="font-family: inherit; font-size: 13px; color: #2B2B2B; min-width: 200px; padding: 2px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <strong style="color: #14505A; font-size: 14px;">${escapeHtml(inc.codigo)}</strong>
              <span style="background-color: #ECEFF3; padding: 2px 6px; font-size: 10px; font-weight: 700; border: 1px solid #DFE3E8;">
                ${escapeHtml(inc.prioridad)}
              </span>
            </div>
            <div style="font-weight: 600; margin-bottom: 4px; color: #1B6F7D;">${escapeHtml(inc.tipoAfectacion)}</div>
            <div style="font-size: 12px; margin-bottom: 6px; color: #555;">${escapeHtml(inc.direccion)}</div>
            <div style="font-size: 11px; color: #666; margin-bottom: 8px;">Estado: <strong>${escapeHtml(inc.estado)}</strong></div>
            ${cuadrillaHtml}
            <button
              id="btn-ver-incidente-${inc.id}"
              style="width: 100%; margin-top: 4px; background-color: #1B6F7D; color: #FFFFFF; border: none; padding: 5px 8px; font-size: 12px; font-weight: 600; cursor: pointer; text-align: center;"
            >
              Ver Detalle del Incidente
            </button>
          </div>
        `;

        const marker = L.marker([inc.latitud, inc.longitud], { icon }).addTo(layer);
        marker.bindPopup(popupHtml);

        marker.on('popupopen', () => {
          const btn = document.getElementById(`btn-ver-incidente-${inc.id}`);
          if (btn) {
            btn.onclick = () => {
              if (onSelectIncidente) {
                onSelectIncidente(inc.id);
              }
            };
          }

          const btnCuadrilla = document.getElementById(`btn-ver-cuadrilla-${inc.id}`);
          if (btnCuadrilla && cuadrillaAsignada?.id) {
            btnCuadrilla.onclick = () => {
              if (onSelectCuadrilla) {
                onSelectCuadrilla(cuadrillaAsignada.id);
              }
            };
          }
        });
      });
    }

    // 2. Dibujar eventos de prevención (HU-30) con ícono distintivo y popup táctico
    if (mostrarPrevenciones) {
      eventosPrevencion.forEach((prev) => {
        if (!prev.latitud || !prev.longitud) return;

        const pinSvg = createPrevencionPinSvg();
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 6px rgba(217,119,6,0.5)); cursor: pointer;">${pinSvg}</div>`,
          className: 'marcador-prevencion',
          iconSize: [36, 46],
          iconAnchor: [18, 46],
          popupAnchor: [0, -42],
        });

        const recursosList = prev.recursos && prev.recursos.length > 0
          ? prev.recursos
              .map(
                (r: { nombre?: string; cantidadAsignada?: number }) =>
                  `<li style="margin-bottom: 2px;"><strong>${escapeHtml(r.nombre) || 'Recurso'}:</strong> ${Number(r.cantidadAsignada) || 0} un.</li>`
              )
              .join('')
          : '<li>Equipamiento táctico estándar</li>';

        const unidadPrevencionHtml = prev.patrulla
          ? `${escapeHtml(prev.patrulla.nombre)} (<strong>${escapeHtml(prev.patrulla.estado)}</strong>)`
          : 'Sin patrulla asignada';

        const popupHtml = `
          <div style="font-family: inherit; font-size: 13px; color: #2B2B2B; min-width: 250px; max-width: 280px; padding: 2px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; border-bottom: 2px solid #D97706; padding-bottom: 4px;">
              <strong style="color: #B45309; font-size: 14px;">${escapeHtml(prev.codigo)}</strong>
              <span style="background-color: #FEF3C7; color: #92400E; padding: 2px 6px; font-size: 10px; font-weight: 700; border: 1px solid #FCD34D;">
                ${escapeHtml(prev.prioridad)}
              </span>
            </div>

            <div style="font-weight: 700; color: #14505A; margin-bottom: 4px;">${escapeHtml(prev.nombre)}</div>
            <div style="font-size: 12px; color: #3B3F45; margin-bottom: 4px;">
              <strong>Sector:</strong> ${escapeHtml(prev.sector) || 'Valdivia'}
              ${prev.direccionTexto ? `<br><strong>Dirección:</strong> ${escapeHtml(prev.direccionTexto)}` : ''}
              ${prev.puntoCritico ? `<br><strong style="color: #B45309;">Punto Crítico:</strong> ${escapeHtml(prev.puntoCritico.codigo)}` : ''}
            </div>

            <div style="background-color: #FFFBEB; border: 1px solid #FDE68A; padding: 6px; margin-bottom: 6px; font-size: 11px;">
              <div style="color: #92400E; font-weight: 700; margin-bottom: 2px;">
                Patrulla Asignada:
              </div>
              <div>${unidadPrevencionHtml}</div>
              ${prev.mision ? `<div style="margin-top: 2px; color: #555;">Misión: <strong>${escapeHtml(prev.mision.codigo)}</strong> (${escapeHtml(prev.mision.estado)})</div>` : ''}
            </div>

            <div style="font-size: 11px; margin-bottom: 4px;">
              <strong>Instrucciones:</strong>
              <p style="margin: 2px 0 0 0; color: #555;">${escapeHtml(prev.descripcion) || 'Sin instrucciones registradas'}</p>
            </div>

            <div style="font-size: 11px;">
              <strong>Insumos Despachados:</strong>
              <ul style="margin: 4px 0 0 16px; padding: 0;">
                ${recursosList}
              </ul>
            </div>

            <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid #DFE3E8; text-align: center;">
              <a href="/eventos-atp/prevencion/${encodeURIComponent(prev.id)}" style="display: block; background-color: #1B6F7D; color: #FFFFFF; padding: 5px 8px; text-decoration: none; font-weight: 700; font-size: 11px;">
                Ver Detalle y Asignar Recursos &rarr;
              </a>
            </div>
          </div>
        `;

        const marker = L.marker([prev.latitud, prev.longitud], { icon }).addTo(layer);
        marker.bindPopup(popupHtml);
      });
    }

    // 3. Dibujar eventos de recuperación (HU-29) con ícono distintivo y popup táctico
    if (mostrarRecuperaciones && eventosRecuperacion && eventosRecuperacion.length > 0) {
      eventosRecuperacion.forEach((rec) => {
        if (!rec.latitud || !rec.longitud) return;

        const pinSvg = createRecuperacionPinSvg();
        const icon = L.divIcon({
          html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 6px rgba(13,148,136,0.5)); cursor: pointer;">${pinSvg}</div>`,
          className: 'marcador-recuperacion',
          iconSize: [36, 46],
          iconAnchor: [18, 46],
          popupAnchor: [0, -42],
        });

        const recursosList = rec.recursos && rec.recursos.length > 0
          ? rec.recursos
              .map(
                (r: { nombre?: string; cantidadAsignada?: number }) =>
                  `<li style="margin-bottom: 2px;"><strong>${escapeHtml(r.nombre) || 'Recurso'}:</strong> ${Number(r.cantidadAsignada) || 0} un.</li>`
              )
              .join('')
          : '<li>Sin recursos registrados</li>';

        const popupHtml = `
          <div style="font-family: inherit; font-size: 13px; color: #2B2B2B; min-width: 250px; max-width: 280px; padding: 2px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; border-bottom: 2px solid #0D9488; padding-bottom: 4px;">
              <strong style="color: #0F766E; font-size: 14px;">${escapeHtml(rec.codigo)}</strong>
              <span style="background-color: #CCFBF1; color: #0F766E; padding: 2px 6px; font-size: 10px; font-weight: 700; border: 1px solid #99F6E4;">
                ${escapeHtml(rec.prioridad)}
              </span>
            </div>

            <div style="font-weight: 700; color: #14505A; margin-bottom: 4px;">${escapeHtml(rec.nombre)}</div>
            <div style="font-size: 12px; color: #3B3F45; margin-bottom: 4px;">
              <strong>Sector:</strong> ${escapeHtml(rec.sector) || 'Valdivia'}
              ${rec.direccionTexto ? `<br><strong>Dirección:</strong> ${escapeHtml(rec.direccionTexto)}` : ''}
            </div>

            <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; padding: 6px; margin-bottom: 6px; font-size: 11px;">
              <div style="color: #166534; font-weight: 700; margin-bottom: 2px;">
                Patrulla Asignada:
              </div>
              <div>${escapeHtml(rec.patrulla?.nombre) || 'Patrulla'} (${escapeHtml(rec.patrulla?.estado) || 'EN_RECUPERACION'})</div>
              ${rec.mision ? `<div style="margin-top: 2px; color: #555;">Misión: <strong>${escapeHtml(rec.mision.codigo)}</strong> (${escapeHtml(rec.mision.estado)})</div>` : ''}
            </div>

            ${rec.familiasAfectadas ? `
            <div style="font-size: 11px; margin-bottom: 6px;">
              <strong>Familias Beneficiadas:</strong> ${Number(rec.familiasAfectadas) || 0}
            </div>` : ''}

            <div style="font-size: 11px;">
              <strong>Insumos Despachados:</strong>
              <ul style="margin: 4px 0 0 16px; padding: 0;">
                ${recursosList}
              </ul>
            </div>

            <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid #DFE3E8; text-align: center;">
              <a href="/eventos-atp/recuperacion/${encodeURIComponent(rec.id)}" style="display: block; background-color: #1B6F7D; color: #FFFFFF; padding: 5px 8px; text-decoration: none; font-weight: 700; font-size: 11px;">
                Ver Detalle y Asignar Recursos &rarr;
              </a>
            </div>
          </div>
        `;

        const marker = L.marker([rec.latitud, rec.longitud], { icon }).addTo(layer);
        marker.bindPopup(popupHtml);
      });
    }
  }, [incidentes, eventosPrevencion, eventosRecuperacion, cuadrillas, mostrarIncidentes, mostrarPrevenciones, mostrarRecuperaciones, onSelectIncidente, onSelectCuadrilla]);

  // Reconciliación incremental de unidades en tiempo real (HU-70) y sus círculos de precisión
  useEffect(() => {
    const telemetriaLayer = telemetriaLayerRef.current;
    const precisionLayer = precisionLayerRef.current;
    if (!telemetriaLayer || !precisionLayer) return;

    const markersMap = telemetriaMarkersRef.current;
    const circlesMap = precisionCirclesRef.current;
    const clavesActivas = new Set<string>();
    const nuevoMapaUnidades = new Map<string, UnidadTelemetriaEnriquecida>();

    for (const unidad of unidadesTelemetria) {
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
    const puedeVerFichaCuadrilla = Boolean(onSelectCuadrillaRef.current);

    const vincularBotonFichaCuadrilla = (unidadId: string, popupEl?: HTMLElement | null) => {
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

    // 2. Crear o actualizar cada unidad activa
    for (const unidad of unidadesTelemetria) {
      const esSeleccionada = unidadSeleccionadaClave === unidad.clave;
      const iconHtml = createUnidadTelemetriaIconHtml(unidad, esSeleccionada);
      const icon = L.divIcon({
        html: iconHtml,
        className: `marcador-telemetria marcador-telemetria-${unidad.tipoUnidad.toLowerCase()}`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -22],
      });

      const popupHtml = createUnidadTelemetriaPopupHtml(unidad, {
        ahoraMs: ahoraRef,
        puedeVerFichaCuadrilla,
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
        // Re-vincular botón de ficha si el popup está abierto (setPopupContent reemplaza su DOM sin re-emitir popupopen)
        if (unidad.tipoUnidad === 'CUADRILLA' && puedeVerFichaCuadrilla) {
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
        }).addTo(telemetriaLayer);
        marker.bindPopup(popupHtml);

        marker.on('click', () => {
          onSelectUnidadRef.current?.(unidad.clave);
        });

        marker.on('popupopen', (e: L.PopupEvent) => {
          onSelectUnidadRef.current?.(unidad.clave);
          if (unidad.tipoUnidad === 'CUADRILLA') {
            vincularBotonFichaCuadrilla(unidad.unidadId, e?.popup?.getElement?.());
          }
        });

        marker.on('popupclose', () => {
          onSelectUnidadRef.current?.(null);
        });

        markersMap.set(unidad.clave, marker);
      }

      // 3. Dibujar o actualizar círculo de precisión GPS si está activo
      const precisionValida =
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
    unidadesTelemetria,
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

  return (
    <div
      ref={mapContainerRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '480px',
        backgroundColor: '#ECEFF3',
        zIndex: 1,
      }}
      aria-label="Mapa cartográfico táctico de incidentes, prevención y recuperación"
    />
  );
}
