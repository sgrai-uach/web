'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { IncidenteResumen } from '@/services/incidentesService';
import type { EventoPrevencionDTO } from '@/types/evento-prevencion';
import type { EventoRecuperacionResponse } from '@/types/recuperacion';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { PuntoEnfocadoMapa } from './MapaOperativoMando';

interface MapaOperativoMandoInnerProps {
  incidentes?: IncidenteResumen[];
  eventosPrevencion?: EventoPrevencionDTO[];
  eventosRecuperacion?: EventoRecuperacionResponse[];
  cuadrillas?: CuadrillaItem[];
  puntoEnfocado?: PuntoEnfocadoMapa | null;

  onSelectIncidente?: (id: string) => void;
  onSelectCuadrilla?: (cuadrillaId: string) => void;
  mostrarIncidentes?: boolean;
  mostrarPrevenciones?: boolean;
  mostrarRecuperaciones?: boolean;
}

// Función utilitaria para escapar entidades HTML y prevenir inyección en popups
function escapeHtml(str?: string | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

export default function MapaOperativoMandoInner({
  incidentes = [],
  eventosPrevencion = [],
  eventosRecuperacion = [],
  cuadrillas = [],
  puntoEnfocado = null,
  onSelectIncidente,
  onSelectCuadrilla,
  mostrarIncidentes = true,
  mostrarPrevenciones = true,
  mostrarRecuperaciones = true,
}: MapaOperativoMandoInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const focusLayerRef = useRef<L.LayerGroup | null>(null);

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

    const focusLayer = L.layerGroup().addTo(map);
    focusLayerRef.current = focusLayer;

    const resizeTimeout = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(resizeTimeout);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      focusLayerRef.current = null;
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
                  `<li style="margin-bottom: 2px;"><strong>${r.nombre || 'Recurso'}:</strong> ${r.cantidadAsignada || 0} un.</li>`
              )
              .join('')
          : '<li>Equipamiento táctico estándar</li>';

        const popupHtml = `
          <div style="font-family: inherit; font-size: 13px; color: #2B2B2B; min-width: 250px; max-width: 280px; padding: 2px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; border-bottom: 2px solid #D97706; padding-bottom: 4px;">
              <strong style="color: #B45309; font-size: 14px;">${prev.codigo}</strong>
              <span style="background-color: #FEF3C7; color: #92400E; padding: 2px 6px; font-size: 10px; font-weight: 700; border: 1px solid #FCD34D;">
                ${prev.prioridad}
              </span>
            </div>

            <div style="font-weight: 700; color: #14505A; margin-bottom: 4px;">${prev.nombre}</div>
            <div style="font-size: 12px; color: #3B3F45; margin-bottom: 4px;">
              <strong>Sector:</strong> ${prev.sector || 'Valdivia'}
              ${prev.direccionTexto ? `<br><strong>Dirección:</strong> ${prev.direccionTexto}` : ''}
              ${prev.puntoCritico ? `<br><strong style="color: #B45309;">Punto Crítico:</strong> ${prev.puntoCritico.codigo}` : ''}
            </div>

            <div style="background-color: #FFFBEB; border: 1px solid #FDE68A; padding: 6px; margin-bottom: 6px; font-size: 11px;">
              <div style="color: #92400E; font-weight: 700; margin-bottom: 2px;">
                Patrulla Asignada:
              </div>
              <div>${prev.patrulla.nombre} (<strong>${prev.patrulla.estado}</strong>)</div>
              ${prev.mision ? `<div style="margin-top: 2px; color: #555;">Misión: <strong>${prev.mision.codigo}</strong> (${prev.mision.estado})</div>` : ''}
            </div>

            <div style="font-size: 11px; margin-bottom: 4px;">
              <strong>Instrucciones:</strong>
              <p style="margin: 2px 0 0 0; color: #555;">${prev.descripcion}</p>
            </div>

            <div style="font-size: 11px;">
              <strong>Insumos Despachados:</strong>
              <ul style="margin: 4px 0 0 16px; padding: 0;">
                ${recursosList}
              </ul>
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
                  `<li style="margin-bottom: 2px;"><strong>${r.nombre || 'Recurso'}:</strong> ${r.cantidadAsignada || 0} un.</li>`
              )
              .join('')
          : '<li>Sin recursos registrados</li>';

        const popupHtml = `
          <div style="font-family: inherit; font-size: 13px; color: #2B2B2B; min-width: 250px; max-width: 280px; padding: 2px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; border-bottom: 2px solid #0D9488; padding-bottom: 4px;">
              <strong style="color: #0F766E; font-size: 14px;">${rec.codigo}</strong>
              <span style="background-color: #CCFBF1; color: #0F766E; padding: 2px 6px; font-size: 10px; font-weight: 700; border: 1px solid #99F6E4;">
                ${rec.prioridad}
              </span>
            </div>

            <div style="font-weight: 700; color: #14505A; margin-bottom: 4px;">${rec.nombre}</div>
            <div style="font-size: 12px; color: #3B3F45; margin-bottom: 4px;">
              <strong>Sector:</strong> ${rec.sector || 'Valdivia'}
              ${rec.direccionTexto ? `<br><strong>Dirección:</strong> ${rec.direccionTexto}` : ''}
            </div>

            <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; padding: 6px; margin-bottom: 6px; font-size: 11px;">
              <div style="color: #166534; font-weight: 700; margin-bottom: 2px;">
                Patrulla Asignada:
              </div>
              <div>${rec.patrulla?.nombre || 'Patrulla'} (${rec.patrulla?.estado || 'EN_RECUPERACION'})</div>
              ${rec.mision ? `<div style="margin-top: 2px; color: #555;">Misión: <strong>${rec.mision.codigo}</strong> (${rec.mision.estado})</div>` : ''}
            </div>

            ${rec.familiasAfectadas ? `
            <div style="font-size: 11px; margin-bottom: 6px;">
              <strong>Familias Beneficiadas:</strong> ${rec.familiasAfectadas}
            </div>` : ''}

            <div style="font-size: 11px;">
              <strong>Insumos Despachados:</strong>
              <ul style="margin: 4px 0 0 16px; padding: 0;">
                ${recursosList}
              </ul>
            </div>
          </div>
        `;

        const marker = L.marker([rec.latitud, rec.longitud], { icon }).addTo(layer);
        marker.bindPopup(popupHtml);
      });
    }
  }, [incidentes, eventosPrevencion, eventosRecuperacion, cuadrillas, mostrarIncidentes, mostrarPrevenciones, mostrarRecuperaciones, onSelectIncidente, onSelectCuadrilla]);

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
