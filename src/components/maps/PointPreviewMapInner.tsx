'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Map as MapIcon } from 'lucide-react';
import { useCuadrantesMapa } from '@/hooks/useCuadrantesMapa';
import { renderizarCapaCuadrantesLeaflet } from '@/lib/maps/renderCuadrantesLayer';
import CuadrantesMapOverlayControl from '@/components/maps/CuadrantesMapOverlayControl';

export interface PointPreviewMapInnerProps {
  latitud: number;
  longitud: number;
  titulo?: string;
  direccion?: string;
  prioridad?: string;
  height?: string;
  minHeight?: string;
  compactOverlay?: boolean;
  internalMapLink?: {
    href: string;
    label?: string;
  } | null;
  testId?: string;
  /** Por defecto false para no obstruir el pin ni el control de cuadrantes al montar */
  openPopupOnMount?: boolean;
  zoom?: number;
  cuadranteResaltadoId?: string | null;
  onCuadranteClick?: (cuadranteId: string) => void;
}

function getPinColors(prioridad?: string): { outer: string; inner: string } {
  switch (prioridad) {
    case 'CRITICA':
      return { outer: '#D32F2F', inner: '#D32F2F' };
    case 'ALTA':
      return { outer: '#E65100', inner: '#E65100' };
    case 'MEDIA':
      return { outer: '#2D5E6E', inner: '#2D5E6E' };
    case 'BAJA':
      return { outer: '#5F676E', inner: '#5F676E' };
    default:
      return { outer: '#2D5E6E', inner: '#2E7D6B' };
  }
}

function createPinSvg(prioridad?: string): string {
  const { outer, inner } = getPinColors(prioridad);
  return `
    <svg width="30" height="40" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17 0C7.61116 0 0 7.61116 0 17C0 29.75 17 46 17 46C17 46 34 29.75 34 17C34 7.61116 26.3888 0 17 0Z" fill="${outer}"/>
      <circle cx="17" cy="17" r="7" fill="#FFFFFF"/>
      <circle cx="17" cy="17" r="4" fill="${inner}"/>
    </svg>
  `;
}

/**
 * Núcleo reutilizable de mapa de punto único en solo lectura con capa de cuadrantes
 * y controles de accesibilidad. Reutilizado por AvisoMapInner e IncidenteMiniMapa.
 */
export default function PointPreviewMapInner({
  latitud,
  longitud,
  titulo,
  direccion,
  prioridad,
  height = '100%',
  minHeight = '240px',
  compactOverlay = true,
  internalMapLink = null,
  testId,
  openPopupOnMount = false,
  zoom = 16,
  cuadranteResaltadoId = null,
  onCuadranteClick,
}: PointPreviewMapInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const cuadrantesLayerRef = useRef<L.LayerGroup | null>(null);

  const {
    cuadrantes,
    mostrarCuadrantes,
    setMostrarCuadrantes,
    modoDaltonismo,
    setModoDaltonismo,
  } = useCuadrantesMapa({ incluirConteoIncidentes: false });

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const lat = Number(latitud);
    const lng = Number(longitud);

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom,
      zoomControl: true,
      attributionControl: true,
    });
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    if (typeof L.layerGroup === 'function') {
      const cuadrantesLayer = L.layerGroup().addTo(map);
      cuadrantesLayerRef.current = cuadrantesLayer;
    }

    const pinIcon = L.divIcon({
      html: `<div style="display: flex; justify-content: center; align-items: center;">${createPinSvg(prioridad)}</div>`,
      className: 'custom-leaflet-marker',
      iconSize: [30, 40],
      iconAnchor: [15, 40],
      popupAnchor: [0, -36],
    });

    const popupContent = document.createElement('div');
    popupContent.style.fontFamily = 'inherit';
    popupContent.style.fontSize = '13px';
    popupContent.style.color = '#2B2B2B';
    popupContent.style.padding = '2px';

    const tituloEl = document.createElement('strong');
    tituloEl.style.color = '#2D5E6E';
    tituloEl.style.display = 'block';
    tituloEl.style.marginBottom = '4px';
    tituloEl.textContent = titulo || 'Ubicación georreferenciada';
    popupContent.appendChild(tituloEl);

    if (direccion) {
      const direccionEl = document.createElement('div');
      direccionEl.style.marginBottom = '4px';
      direccionEl.style.fontWeight = '500';
      direccionEl.textContent = direccion;
      popupContent.appendChild(direccionEl);
    }

    const coordsEl = document.createElement('div');
    coordsEl.style.fontSize = '11px';
    coordsEl.style.color = '#5F676E';
    coordsEl.textContent = `Coordenadas: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    popupContent.appendChild(coordsEl);

    const marker = L.marker([lat, lng], { icon: pinIcon, draggable: false }).addTo(map);
    marker.bindPopup(popupContent);
    if (openPopupOnMount) {
      marker.openPopup();
    }

    const resizeTimeout = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(resizeTimeout);
      map.remove();
      mapInstanceRef.current = null;
      cuadrantesLayerRef.current = null;
    };
  }, [latitud, longitud, titulo, direccion, prioridad, openPopupOnMount, zoom]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = cuadrantesLayerRef.current;
    if (!map || !layer) return;

    renderizarCapaCuadrantesLeaflet(map, layer, cuadrantes, {
      mostrarCuadrantes,
      modoDaltonismo,
      mostrarConteoIncidentes: false,
      cuadranteResaltadoId,
      onCuadranteClick,
    });
  }, [cuadrantes, mostrarCuadrantes, modoDaltonismo, cuadranteResaltadoId, onCuadranteClick]);

  return (
    <div style={{ position: 'relative', width: '100%', height: height === '100%' ? '100%' : undefined }}>
      <CuadrantesMapOverlayControl
        compact={compactOverlay}
        mostrarCuadrantes={mostrarCuadrantes}
        onToggleCuadrantes={() => setMostrarCuadrantes((prev) => !prev)}
        modoDaltonismo={modoDaltonismo}
        onToggleDaltonismo={() => setModoDaltonismo((prev) => !prev)}
      />
      <div
        ref={mapContainerRef}
        data-testid={testId}
        style={{
          width: '100%',
          height,
          minHeight,
          backgroundColor: 'var(--color-bg-light, #ECEFF3)',
          border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
          borderRadius: 'var(--radius-none, 0px)',
          overflow: 'hidden',
        }}
      />
      {internalMapLink?.href && (
        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            zIndex: 400,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            padding: '2px 8px',
            fontSize: '11px',
            border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
            borderRadius: 'var(--radius-none, 0px)',
          }}
        >
          <Link
            href={internalMapLink.href}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              color: 'var(--color-primary-teal, #2D5E6E)',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <MapIcon size={12} aria-hidden="true" />
            <span>{internalMapLink.label || 'Ver en mapa'}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
