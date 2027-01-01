import { useEffect, useRef } from 'react';
import type { Map as LeafletMap, Marker as LeafletMarker, LayerGroup as LeafletLayerGroup, LeafletMouseEvent, DivIcon as LeafletDivIcon } from 'leaflet';
import { createValdiviaPinIcon } from '@/components/maps/valdiviaPinIcon';
import { renderizarCapaCuadrantesLeaflet } from '@/lib/maps/renderCuadrantesLayer';
import type { CuadranteLimiteItem } from '@/types/mapaIntegral';

export interface UseLocationPickerMapParams {
  latitud?: number | string | null;
  longitud?: number | string | null;
  onChange?: ((coords: { latitud: number; longitud: number }) => void) | ((coords: { latitud: number; longitud: number } | null) => void);
  onUserSelectLocation?: (coords: { latitud: number; longitud: number }) => void;
  readOnly?: boolean;
  cuadrantes?: CuadranteLimiteItem[];
  mostrarCuadrantes?: boolean;
  modoDaltonismo?: boolean;
  zoomInicial?: number;
}

function parseCoord(coord: number | string | null | undefined): number | null {
  if (coord === null || coord === undefined || coord === '') return null;
  const num = typeof coord === 'number' ? coord : parseFloat(String(coord));
  return Number.isFinite(num) ? num : null;
}

function bindMarkerDrag(marker: LeafletMarker, notify: (coords: { latitud: number; longitud: number }) => void) {
  marker.on('dragend', () => {
    const pos = marker.getLatLng();
    notify({ latitud: parseFloat(pos.lat.toFixed(6)), longitud: parseFloat(pos.lng.toFixed(6)) });
  });
}

export function useLocationPickerMap({
  latitud,
  longitud,
  onChange,
  onUserSelectLocation,
  readOnly = false,
  cuadrantes = [],
  mostrarCuadrantes = true,
  modoDaltonismo = false,
  zoomInicial = 14,
}: UseLocationPickerMapParams) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const cuadrantesLayerRef = useRef<LeafletLayerGroup | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const leafletModuleRef = useRef<typeof import('leaflet') | null>(null);
  const pinIconRef = useRef<LeafletDivIcon | null>(null);
  const callbacksRef = useRef({ onChange, onUserSelectLocation });

  useEffect(() => {
    callbacksRef.current = { onChange, onUserSelectLocation };
  }, [onChange, onUserSelectLocation]);

  const notifyChange = (coords: { latitud: number; longitud: number }) => {
    callbacksRef.current.onChange?.(coords);
    callbacksRef.current.onUserSelectLocation?.(coords);
  };

  const latestCoordsRef = useRef({ latitud, longitud });
  const zoomInicialRef = useRef(zoomInicial);

  useEffect(() => {
    latestCoordsRef.current = { latitud, longitud };
  }, [latitud, longitud]);

  useEffect(() => {
    zoomInicialRef.current = zoomInicial;
  }, [zoomInicial]);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;
    let isMounted = true;
    let invalidateTimer: ReturnType<typeof setTimeout> | null = null;

    import('leaflet').then((L) => {
      if (!isMounted || !mapContainerRef.current) return;
      leafletModuleRef.current = L;
      const pinIcon = createValdiviaPinIcon(L);
      pinIconRef.current = pinIcon;

      const numLat = parseCoord(latestCoordsRef.current.latitud);
      const numLng = parseCoord(latestCoordsRef.current.longitud);
      const hasCoords = numLat !== null && numLng !== null;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [hasCoords ? numLat : -39.81422, hasCoords ? numLng : -73.24589],
          zoom: hasCoords ? zoomInicialRef.current : 14,
          scrollWheelZoom: false,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors &bull; Municipalidad de Valdivia',
          maxZoom: 19,
        }).addTo(map);

        cuadrantesLayerRef.current = L.layerGroup().addTo(map);

        if (hasCoords) {
          const marker = L.marker([numLat, numLng], { icon: pinIcon, draggable: !readOnly }).addTo(map);
          if (!readOnly) bindMarkerDrag(marker, notifyChange);
          markerRef.current = marker;
        }

        if (!readOnly) {
          map.on('click', (e: LeafletMouseEvent) => {
            const coords = { latitud: parseFloat(e.latlng.lat.toFixed(6)), longitud: parseFloat(e.latlng.lng.toFixed(6)) };
            if (!markerRef.current) {
              const marker = L.marker([coords.latitud, coords.longitud], { icon: pinIcon, draggable: true }).addTo(map);
              bindMarkerDrag(marker, notifyChange);
              markerRef.current = marker;
            } else {
              markerRef.current.setLatLng([coords.latitud, coords.longitud]);
            }
            notifyChange(coords);
          });
        }
        mapInstanceRef.current = map;
        invalidateTimer = setTimeout(() => {
          if (!isMounted) return;
          map.invalidateSize();
          if (markerRef.current) {
            map.setView(markerRef.current.getLatLng(), map.getZoom(), { animate: false });
          }
        }, 220);
      }
    });

    return () => {
      isMounted = false;
      if (invalidateTimer) {
        clearTimeout(invalidateTimer);
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        cuadrantesLayerRef.current = null;
        markerRef.current = null;
      }
    };
  }, [readOnly]);

  useEffect(() => {
    if (!mapInstanceRef.current || !cuadrantesLayerRef.current) return;
    renderizarCapaCuadrantesLeaflet(
      mapInstanceRef.current,
      cuadrantesLayerRef.current,
      cuadrantes,
      {
        mostrarCuadrantes,
        modoDaltonismo,
        mostrarConteoIncidentes: false,
        permitirClickEnMapa: !readOnly,
      }
    );
  }, [cuadrantes, mostrarCuadrantes, modoDaltonismo, readOnly]);

  useEffect(() => {
    const numLat = parseCoord(latitud);
    const numLng = parseCoord(longitud);
    const hasValidCoords = numLat !== null && numLng !== null;

    if (!mapInstanceRef.current) return;

    if (hasValidCoords) {
      const targetZoom = zoomInicialRef.current;
      if (markerRef.current) {
        const currentPos = markerRef.current.getLatLng();
        if (Math.abs(currentPos.lat - numLat) > 0.00001 || Math.abs(currentPos.lng - numLng) > 0.00001) {
          markerRef.current.setLatLng([numLat, numLng]);
          if (targetZoom > 14) {
            mapInstanceRef.current.setView([numLat, numLng], Math.max(mapInstanceRef.current.getZoom(), targetZoom), { animate: true });
          } else {
            mapInstanceRef.current.panTo([numLat, numLng], { animate: true });
          }
        }
      } else if (leafletModuleRef.current && pinIconRef.current) {
        const marker = leafletModuleRef.current.marker([numLat, numLng], {
          icon: pinIconRef.current,
          draggable: !readOnly,
        }).addTo(mapInstanceRef.current);
        if (!readOnly) bindMarkerDrag(marker, notifyChange);
        markerRef.current = marker;
        if (targetZoom > 14) {
          mapInstanceRef.current.setView([numLat, numLng], Math.max(mapInstanceRef.current.getZoom(), targetZoom), { animate: true });
        } else {
          mapInstanceRef.current.panTo([numLat, numLng], { animate: true });
        }
      }
    } else if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
  }, [latitud, longitud, readOnly]);

  const numLat = parseCoord(latitud);
  const numLng = parseCoord(longitud);
  const hasCoords = numLat !== null && numLng !== null;

  return {
    mapContainerRef,
    hasCoords,
    numLat,
    numLng,
    handleLimpiarPunto: () => {
      markerRef.current?.remove();
      markerRef.current = null;
      (callbacksRef.current.onChange as ((coords: { latitud: number; longitud: number } | null) => void) | undefined)?.(null);
    },
    handleCentrarValdivia: () => {
      mapInstanceRef.current?.setView([-39.81422, -73.24589], 14, { animate: true });
    },
  };
}
