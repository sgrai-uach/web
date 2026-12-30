'use client';

import React from 'react';
import 'leaflet/dist/leaflet.css';
import { useLocationPickerMap } from '@/hooks/useLocationPickerMap';
import { useCuadrantesMapa } from '@/hooks/useCuadrantesMapa';
import CuadrantesMapOverlayControl from '@/components/maps/CuadrantesMapOverlayControl';
import Button from '@/components/ui/Button';

export interface LocationPickerMapProps {
  latitud?: number | string | null;
  longitud?: number | string | null;
  onChange?: ((coords: { latitud: number; longitud: number }) => void) | ((coords: { latitud: number; longitud: number } | null) => void);
  onUserSelectLocation?: (coords: { latitud: number; longitud: number }) => void;
  readOnly?: boolean;
  soloMapa?: boolean;
  height?: string;
  ariaLabel?: string;
}

export default function LocationPickerMap({
  latitud,
  longitud,
  onChange,
  onUserSelectLocation,
  readOnly = false,
  soloMapa = false,
  height = '260px',
  ariaLabel = 'Mapa interactivo para selección de ubicación en Valdivia',
}: LocationPickerMapProps) {
  const {
    cuadrantes,
    mostrarCuadrantes,
    setMostrarCuadrantes,
    modoDaltonismo,
    setModoDaltonismo,
  } = useCuadrantesMapa({ enabled: !soloMapa, incluirConteoIncidentes: false });

  const {
    mapContainerRef,
    hasCoords,
    numLat,
    numLng,
    handleLimpiarPunto,
    handleCentrarValdivia,
  } = useLocationPickerMap({
    latitud,
    longitud,
    onChange,
    onUserSelectLocation,
    readOnly,
    cuadrantes: soloMapa ? [] : cuadrantes,
    mostrarCuadrantes: soloMapa ? false : mostrarCuadrantes,
    modoDaltonismo: soloMapa ? false : modoDaltonismo,
    zoomInicial: soloMapa ? 16 : 14,
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ position: 'relative', width: '100%' }}>
        <div
          ref={mapContainerRef}
          style={{
            width: '100%',
            height,
            border: soloMapa
              ? '1px solid var(--border-color-neutral-dark, #CCD2D9)'
              : '1px solid #3B3F45',
            backgroundColor: '#ECEFF3',
            zIndex: 1,
          }}
          aria-label={ariaLabel}
        />
        {readOnly && !soloMapa && (
          <CuadrantesMapOverlayControl
            compact
            mostrarCuadrantes={mostrarCuadrantes}
            onToggleCuadrantes={() => setMostrarCuadrantes((prev) => !prev)}
            modoDaltonismo={modoDaltonismo}
            onToggleDaltonismo={() => setModoDaltonismo((prev) => !prev)}
          />
        )}
      </div>

      {!readOnly && !soloMapa && (
        <div
          style={{
            fontSize: '12px',
            color: '#3B3F45',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <span>
            {hasCoords
              ? 'Punto fijado. Puedes arrastrar el marcador para afinar la ubicación.'
              : 'Haz clic en el mapa para marcar el punto exacto (opcional).'}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={mostrarCuadrantes}
                onChange={(e) => setMostrarCuadrantes(e.target.checked)}
              />
              <span>Cuadrantes</span>
            </label>

            {mostrarCuadrantes && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={modoDaltonismo}
                  onChange={(e) => setModoDaltonismo(e.target.checked)}
                />
                <span>Texturas</span>
              </label>
            )}

            <span style={{ fontSize: '12px', fontFamily: 'inherit' }}>
              GPS:{' '}
              {hasCoords && numLat !== null && numLng !== null ? (
                <strong style={{ color: '#1B6F7D' }}>
                  {numLat.toFixed(5)}, {numLng.toFixed(5)}
                </strong>
              ) : (
                <span style={{ color: '#666' }}>Automático por dirección</span>
              )}
            </span>

            {hasCoords && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleLimpiarPunto}
              >
                Limpiar GPS
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCentrarValdivia}
            >
              Centrar Valdivia
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
