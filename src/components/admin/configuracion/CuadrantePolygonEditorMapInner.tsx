'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { RotateCcw, Trash2, LocateFixed, Maximize2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { CoordenadaPinCuadrante } from '@/types/sistema';
import type { CuadranteLimiteItem } from '@/types/mapaIntegral';
import {
  inyectarPatronesSvgEnRenderer,
  obtenerPatternId,
  TEXTURAS_CUADRANTE_CONFIG,
  type TexturaCuadrante,
} from '@/lib/maps/cuadrantePatterns';
import { renderizarCapaCuadrantesLeaflet } from '@/lib/maps/renderCuadrantesLayer';

interface CuadrantePolygonEditorMapInnerProps {
  coordenadas: CoordenadaPinCuadrante[];
  onChangeCoordenadas: (nuevas: CoordenadaPinCuadrante[]) => void;
  color: string;
  textura: TexturaCuadrante;
  cuadrantesReferencia?: CuadranteLimiteItem[];
  mostrarReferencia?: boolean;
  onToggleReferencia?: () => void;
}

const VALDIVIA_CENTER: [number, number] = [-39.81422, -73.24589];

export default function CuadrantePolygonEditorMapInner({
  coordenadas,
  onChangeCoordenadas,
  color,
  textura,
  cuadrantesReferencia = [],
  mostrarReferencia = true,
  onToggleReferencia,
}: CuadrantePolygonEditorMapInnerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const refLayerRef = useRef<L.LayerGroup | null>(null);
  const editLayerRef = useRef<L.LayerGroup | null>(null);
  const coordsRef = useRef<CoordenadaPinCuadrante[]>(coordenadas);
  const onChangeRef = useRef(onChangeCoordenadas);

  useEffect(() => {
    coordsRef.current = coordenadas;
  }, [coordenadas]);

  useEffect(() => {
    onChangeRef.current = onChangeCoordenadas;
  }, [onChangeCoordenadas]);

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: VALDIVIA_CENTER,
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    if (typeof map.createPane === 'function') {
      const refPane = map.createPane('cuadrantesRefPane');
      if (refPane) refPane.style.zIndex = '340';
      const editPane = map.createPane('cuadranteEditPane');
      if (editPane) editPane.style.zIndex = '360';
    }

    const refLayer = L.layerGroup().addTo(map);
    refLayerRef.current = refLayer;

    const editLayer = L.layerGroup().addTo(map);
    editLayerRef.current = editLayer;

    map.on('click', (e: L.LeafletMouseEvent) => {
      const nueva: CoordenadaPinCuadrante = {
        latitud: Number(e.latlng.lat.toFixed(6)),
        longitud: Number(e.latlng.lng.toFixed(6)),
      };
      onChangeRef.current([...coordsRef.current, nueva]);
    });

    if (coordsRef.current.length >= 3) {
      const bounds = L.latLngBounds(
        coordsRef.current.map((c) => [c.latitud, c.longitud] as [number, number])
      );
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
      }
    }

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      refLayerRef.current = null;
      editLayerRef.current = null;
    };
  }, []);

  // Capa de referencia de otros cuadrantes existentes
  useEffect(() => {
    const map = mapRef.current;
    const layer = refLayerRef.current;
    if (!map || !layer) return;

    renderizarCapaCuadrantesLeaflet(map, layer, cuadrantesReferencia, {
      mostrarCuadrantes: mostrarReferencia,
      modoDaltonismo: false,
      mostrarConteoIncidentes: false,
      permitirClickEnMapa: true,
      paneName: 'cuadrantesRefPane',
    });
  }, [cuadrantesReferencia, mostrarReferencia]);

  // Capa editable: polígono en vivo + pins numerados arrastrables
  useEffect(() => {
    const map = mapRef.current;
    const layer = editLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const colorValido = /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#1B6F7D';
    const latLngs = coordenadas.map((c) => [c.latitud, c.longitud] as [number, number]);

    if (latLngs.length >= 3) {
      const renderer =
        typeof L.svg === 'function'
          ? L.svg({ pane: map.getPane?.('cuadranteEditPane') ? 'cuadranteEditPane' : undefined })
          : undefined;
      if (renderer && typeof renderer.addTo === 'function') {
        renderer.addTo(map);
      }
      const svgEl =
        (renderer as unknown as { _container?: SVGElement } | undefined)?._container ?? null;
      inyectarPatronesSvgEnRenderer(
        svgEl,
        [{ id: 'editor-preview', color: colorValido, textura }],
        true
      );
      const patId = obtenerPatternId('editor-preview', true);
      const texturaCfg = TEXTURAS_CUADRANTE_CONFIG[textura];

      L.polygon(latLngs, {
        pane: map.getPane?.('cuadranteEditPane') ? 'cuadranteEditPane' : undefined,
        renderer,
        color: colorValido,
        fillColor: svgEl ? `url(#${patId})` : colorValido,
        fillOpacity: 0.85,
        weight: 3,
        dashArray: texturaCfg.dashArray,
        interactive: false,
      }).addTo(layer);
    } else if (latLngs.length === 2) {
      L.polyline(latLngs, {
        color: colorValido,
        weight: 2.5,
        dashArray: '6 4',
        interactive: false,
      }).addTo(layer);
    }

    coordenadas.forEach((coord, idx) => {
      const pinIcon = L.divIcon({
        className: 'sgrai-editor-vertex-pin',
        html: `
          <div style="
            width: 24px;
            height: 24px;
            background: ${colorValido};
            border: 2px solid #FFFFFF;
            color: #FFFFFF;
            font-size: 11px;
            font-weight: 700;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.35);
            cursor: grab;
          ">${idx + 1}</div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([coord.latitud, coord.longitud], {
        icon: pinIcon,
        draggable: true,
      }).addTo(layer);

      marker.bindTooltip(`Punto #${idx + 1} (${coord.latitud.toFixed(5)}, ${coord.longitud.toFixed(5)})`);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        const actualizadas = coordsRef.current.map((item, i) =>
          i === idx
            ? {
                latitud: Number(pos.lat.toFixed(6)),
                longitud: Number(pos.lng.toFixed(6)),
              }
            : item
        );
        onChangeRef.current(actualizadas);
      });
    });
  }, [coordenadas, color, textura]);

  const handleAjustar = () => {
    const map = mapRef.current;
    if (!map || coordenadas.length === 0) return;
    const bounds = L.latLngBounds(
      coordenadas.map((c) => [c.latitud, c.longitud] as [number, number])
    );
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.4rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={coordenadas.length === 0}
            onClick={() => onChangeCoordenadas(coordenadas.slice(0, -1))}
            title="Eliminar el último punto agregado"
          >
            <RotateCcw size={13} aria-hidden="true" />
            Deshacer punto
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={coordenadas.length === 0}
            onClick={() => onChangeCoordenadas([])}
            title="Eliminar todos los puntos del mapa"
          >
            <Trash2 size={13} aria-hidden="true" />
            Limpiar
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => mapRef.current?.setView(VALDIVIA_CENTER, 13, { animate: true })}
          >
            <LocateFixed size={13} aria-hidden="true" />
            Valdivia
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={coordenadas.length === 0}
            onClick={handleAjustar}
          >
            <Maximize2 size={13} aria-hidden="true" />
            Ajustar
          </Button>
        </div>

        {onToggleReferencia && (
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#3B3F45',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={mostrarReferencia}
              onChange={onToggleReferencia}
            />
            <span>Otros cuadrantes de referencia</span>
          </label>
        )}
      </div>

      <div
        ref={containerRef}
        data-testid="cuadrante-polygon-editor-map"
        style={{
          width: '100%',
          height: '400px',
          border: '1px solid #3B3F45',
          backgroundColor: '#ECEFF3',
          cursor: 'crosshair',
        }}
        aria-label="Mapa interactivo para delimitar el cuadrante mediante pins"
      />

      <p style={{ margin: 0, fontSize: '0.75rem', color: '#5F676E' }}>
        Haz clic en el mapa para agregar pines en orden ({coordenadas.length} puntos marcados;
        mínimo 4, sin límite máximo). Arrastra cualquier pin numerado para ajustar el borde.
      </p>
    </div>
  );
}
