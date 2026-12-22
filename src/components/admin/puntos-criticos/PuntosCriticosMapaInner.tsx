'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PuntoCriticoItem, PrioridadPuntoCritico } from '@/types/puntoCritico';
import { useCuadrantesMapa } from '@/hooks/useCuadrantesMapa';
import { renderizarCapaCuadrantesLeaflet } from '@/lib/maps/renderCuadrantesLayer';
import CuadrantesMapOverlayControl from '@/components/maps/CuadrantesMapOverlayControl';

interface PuntosCriticosMapaInnerProps {
  puntos: PuntoCriticoItem[];
  onEliminarPunto?: (punto: PuntoCriticoItem) => void;
  onSeleccionarPunto?: (punto: PuntoCriticoItem) => void;
  puedeEliminar?: boolean;
}

const COLOR_PRIORIDAD: Record<PrioridadPuntoCritico, string> = {
  CRITICA: '#D32F2F',
  ALTA: '#E65100',
  MEDIA: '#B45309',
  BAJA: '#2E7D32',
};

export default function PuntosCriticosMapaInner({
  puntos,
  onEliminarPunto,
  onSeleccionarPunto,
  puedeEliminar = true,
}: PuntosCriticosMapaInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const cuadrantesLayerRef = useRef<L.LayerGroup | null>(null);

  const {
    cuadrantes,
    mostrarCuadrantes,
    setMostrarCuadrantes,
    modoDaltonismo,
    setModoDaltonismo,
  } = useCuadrantesMapa({ incluirConteoIncidentes: false });

  // Inicialización del mapa (solo una vez)
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [-39.8195, -73.2458], // Centro urbano de Valdivia
        zoom: 13,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contribuyentes',
      }).addTo(map);

      const cuadrantesLayer = L.layerGroup().addTo(map);
      cuadrantesLayerRef.current = cuadrantesLayer;

      const markersLayer = L.layerGroup().addTo(map);
      markersLayerRef.current = markersLayer;
      mapInstanceRef.current = map;
    }

    const resizeTimer = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(resizeTimer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markersLayerRef.current = null;
      cuadrantesLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = cuadrantesLayerRef.current;
    if (!map || !layer) return;

    renderizarCapaCuadrantesLeaflet(map, layer, cuadrantes, {
      mostrarCuadrantes,
      modoDaltonismo,
      mostrarConteoIncidentes: false,
      permitirClickEnMapa: false,
      paneName: 'cuadrantesPane',
    });
  }, [cuadrantes, mostrarCuadrantes, modoDaltonismo]);

  // Actualización reactiva de marcadores en el mapa cuando la lista cambia
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    // Limpiar marcadores anteriores
    markersLayer.clearLayers();

    // Solo graficar puntos activos o con coordenadas válidas
    const puntosValidos = puntos.filter(
      (p) => typeof p.latitud === 'number' && typeof p.longitud === 'number' && p.activo !== false
    );

    puntosValidos.forEach((punto) => {
      const colorPin = COLOR_PRIORIDAD[punto.prioridad] || '#1B6F7D';

      const customPinSvg = `
        <svg width="32" height="42" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 0C7.61116 0 0 7.61116 0 17C0 29.75 17 46 17 46C17 46 34 29.75 34 17C34 7.61116 26.3888 0 17 0Z" fill="${colorPin}"/>
          <circle cx="17" cy="17" r="7" fill="#FFFFFF"/>
          <circle cx="17" cy="17" r="4" fill="${colorPin}"/>
        </svg>
      `;

      const pinIcon = L.divIcon({
        html: `<div style="display: flex; justify-content: center; align-items: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.35));">${customPinSvg}</div>`,
        className: 'custom-leaflet-marker-pc',
        iconSize: [32, 42],
        iconAnchor: [16, 42],
        popupAnchor: [0, -38],
      });

      const marker = L.marker([punto.latitud, punto.longitud], { icon: pinIcon });

      // Construcción del popup con nodos DOM nativos y textContent para prevenir XSS almacenado
      const popupDiv = document.createElement('div');
      popupDiv.style.fontFamily = 'var(--font-noto-sans, sans-serif)';
      popupDiv.style.fontSize = '12px';
      popupDiv.style.color = '#2B2B2B';
      popupDiv.style.minWidth = '230px';
      popupDiv.style.padding = '4px 2px';

      const headerRow = document.createElement('div');
      headerRow.style.display = 'flex';
      headerRow.style.alignItems = 'center';
      headerRow.style.justifyContent = 'space-between';
      headerRow.style.gap = '8px';
      headerRow.style.marginBottom = '6px';

      const codigoSpan = document.createElement('span');
      codigoSpan.style.fontFamily = 'monospace';
      codigoSpan.style.fontSize = '11px';
      codigoSpan.style.fontWeight = '700';
      codigoSpan.style.color = '#1B6F7D';
      codigoSpan.style.backgroundColor = '#E0F2F1';
      codigoSpan.style.padding = '2px 6px';
      codigoSpan.style.border = '1px solid #B2DFDB';
      codigoSpan.textContent = punto.codigo || '';

      const prioridadSpan = document.createElement('span');
      prioridadSpan.style.fontSize = '10px';
      prioridadSpan.style.fontWeight = '700';
      prioridadSpan.style.textTransform = 'uppercase';
      prioridadSpan.style.color = colorPin;
      prioridadSpan.style.padding = '1px 6px';
      prioridadSpan.style.border = `1px solid ${colorPin}`;
      prioridadSpan.textContent = punto.prioridad || '';

      headerRow.appendChild(codigoSpan);
      headerRow.appendChild(prioridadSpan);
      popupDiv.appendChild(headerRow);

      const nombreEl = document.createElement('strong');
      nombreEl.style.color = '#14505A';
      nombreEl.style.display = 'block';
      nombreEl.style.fontSize = '13px';
      nombreEl.style.lineHeight = '1.3';
      nombreEl.style.marginBottom = '4px';
      nombreEl.textContent = punto.nombre || '';
      popupDiv.appendChild(nombreEl);

      if (punto.tipoRiesgo) {
        const riesgoDiv = document.createElement('div');
        riesgoDiv.style.marginBottom = '4px';
        riesgoDiv.style.color = '#3B3F45';
        riesgoDiv.style.fontSize = '11px';
        const riesgoLabel = document.createElement('strong');
        riesgoLabel.textContent = 'Riesgo: ';
        riesgoDiv.appendChild(riesgoLabel);
        riesgoDiv.appendChild(document.createTextNode(punto.tipoRiesgo));
        popupDiv.appendChild(riesgoDiv);
      }

      const cuadranteDiv = document.createElement('div');
      cuadranteDiv.style.fontSize = '11px';
      cuadranteDiv.style.color = '#5F676E';
      cuadranteDiv.style.marginBottom = '8px';
      cuadranteDiv.textContent = `Cuadrante: ${punto.cuadrante?.nombre || 'Central Comunal'}`;
      popupDiv.appendChild(cuadranteDiv);

      const actionsDiv = document.createElement('div');
      actionsDiv.style.display = 'flex';
      actionsDiv.style.gap = '6px';
      actionsDiv.style.marginTop = '8px';
      actionsDiv.style.borderTop = '1px solid #DFE3E8';
      actionsDiv.style.paddingTop = '8px';

      const btnVer = document.createElement('button');
      btnVer.type = 'button';
      btnVer.dataset.action = 'ver';
      btnVer.style.flex = '1';
      btnVer.style.background = '#ECEFF3';
      btnVer.style.border = '1px solid #DFE3E8';
      btnVer.style.padding = '5px 8px';
      btnVer.style.fontSize = '11px';
      btnVer.style.fontWeight = '600';
      btnVer.style.cursor = 'pointer';
      btnVer.style.color = '#14505A';
      btnVer.textContent = 'Ver Ficha';
      btnVer.addEventListener('click', () => {
        marker.closePopup();
        onSeleccionarPunto?.(punto);
      });

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.dataset.action = 'eliminar';
      btnDel.disabled = !puedeEliminar;
      btnDel.style.flex = '1';
      btnDel.style.background = '#D32F2F';
      btnDel.style.border = 'none';
      btnDel.style.padding = '5px 8px';
      btnDel.style.fontSize = '11px';
      btnDel.style.fontWeight = '600';
      btnDel.style.cursor = puedeEliminar ? 'pointer' : 'not-allowed';
      btnDel.style.color = '#FFFFFF';
      btnDel.style.opacity = puedeEliminar ? '1' : '0.5';
      btnDel.textContent = 'Eliminar';
      if (puedeEliminar) {
        btnDel.addEventListener('click', () => {
          marker.closePopup();
          onEliminarPunto?.(punto);
        });
      }

      actionsDiv.appendChild(btnVer);
      actionsDiv.appendChild(btnDel);
      popupDiv.appendChild(actionsDiv);

      marker.bindPopup(popupDiv);
      markersLayer.addLayer(marker);
    });
  }, [puntos, onEliminarPunto, onSeleccionarPunto, puedeEliminar]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '480px' }}>
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: '100%',
          minHeight: '480px',
          backgroundColor: '#ECEFF3',
        }}
      />
      <CuadrantesMapOverlayControl
        mostrarCuadrantes={mostrarCuadrantes}
        onToggleCuadrantes={() => setMostrarCuadrantes((prev) => !prev)}
        modoDaltonismo={modoDaltonismo}
        onToggleDaltonismo={() => setModoDaltonismo((prev) => !prev)}
      />
    </div>
  );
}
