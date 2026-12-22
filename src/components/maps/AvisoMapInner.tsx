'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCuadrantesMapa } from '@/hooks/useCuadrantesMapa';
import { renderizarCapaCuadrantesLeaflet } from '@/lib/maps/renderCuadrantesLayer';
import CuadrantesMapOverlayControl from './CuadrantesMapOverlayControl';

interface AvisoMapInnerProps {
  latitud: number;
  longitud: number;
  titulo?: string;
  direccion?: string;
}

export default function AvisoMapInner({
  latitud,
  longitud,
  titulo,
  direccion,
}: AvisoMapInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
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
      zoom: 16,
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

    const customPinSvg = `
      <svg width="34" height="46" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M17 0C7.61116 0 0 7.61116 0 17C0 29.75 17 46 17 46C17 46 34 29.75 34 17C34 7.61116 26.3888 0 17 0Z" fill="#1B6F7D"/>
        <circle cx="17" cy="17" r="7" fill="#FFFFFF"/>
        <circle cx="17" cy="17" r="4" fill="#4FAE9B"/>
      </svg>
    `;

    const pinIcon = L.divIcon({
      html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">${customPinSvg}</div>`,
      className: 'custom-leaflet-marker',
      iconSize: [34, 46],
      iconAnchor: [17, 46],
      popupAnchor: [0, -42],
    });

    const popupContent = document.createElement('div');
    popupContent.style.fontFamily = 'inherit';
    popupContent.style.fontSize = '13px';
    popupContent.style.color = '#2B2B2B';
    popupContent.style.padding = '2px';

    const tituloEl = document.createElement('strong');
    tituloEl.style.color = '#1B6F7D';
    tituloEl.style.display = 'block';
    tituloEl.style.marginBottom = '4px';
    tituloEl.textContent = titulo || 'Ubicación del Aviso';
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
    coordsEl.style.color = '#555';
    coordsEl.textContent = `Coordenadas: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    popupContent.appendChild(coordsEl);

    const marker = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
    marker.bindPopup(popupContent).openPopup();

    const resizeTimeout = setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      clearTimeout(resizeTimeout);
      map.remove();
      mapInstanceRef.current = null;
      cuadrantesLayerRef.current = null;
    };
  }, [latitud, longitud, titulo, direccion]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = cuadrantesLayerRef.current;
    if (!map || !layer) return;

    renderizarCapaCuadrantesLeaflet(map, layer, cuadrantes, {
      mostrarCuadrantes,
      modoDaltonismo,
      mostrarConteoIncidentes: false,
    });
  }, [cuadrantes, mostrarCuadrantes, modoDaltonismo]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <CuadrantesMapOverlayControl
        mostrarCuadrantes={mostrarCuadrantes}
        onToggleCuadrantes={() => setMostrarCuadrantes((prev) => !prev)}
        modoDaltonismo={modoDaltonismo}
        onToggleDaltonismo={() => setModoDaltonismo((prev) => !prev)}
      />
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: '100%',
          minHeight: '260px',
          backgroundColor: '#ECEFF3',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '8px',
          right: '8px',
          zIndex: 400,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          padding: '2px 8px',
          fontSize: '11px',
          border: '1px solid #DFE3E8',
        }}
      >
        <a
          href={`https://www.openstreetmap.org/?mlat=${encodeURIComponent(String(Number(latitud)))}&mlon=${encodeURIComponent(String(Number(longitud)))}#map=16/${encodeURIComponent(String(Number(latitud)))}/${encodeURIComponent(String(Number(longitud)))}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: 'var(--color-primary-teal, #1B6F7D)',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Ver en OpenStreetMap &rarr;
        </a>
      </div>
    </div>
  );
}
