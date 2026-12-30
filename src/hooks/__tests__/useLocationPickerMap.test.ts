import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { useLocationPickerMap } from '../useLocationPickerMap';

const {
  mockSetLatLng,
  mockMarkerAddTo,
  mockMarkerOn,
  mockMapSetView,
  mockMapPanTo,
  mockMapInvalidateSize,
  mockMapOn,
  mockMapRemove,
  mockMapFactory,
  mockMarkerFactory,
} = vi.hoisted(() => {
  const mockSetLatLng = vi.fn();
  const mockMarkerAddTo = vi.fn();
  const mockMarkerOn = vi.fn();
  const mockMapSetView = vi.fn();
  const mockMapPanTo = vi.fn();
  const mockMapInvalidateSize = vi.fn();
  const mockMapOn = vi.fn();
  const mockMapRemove = vi.fn();

  const mockMapFactory = vi.fn(() => ({
    setView: mockMapSetView,
    panTo: mockMapPanTo,
    invalidateSize: mockMapInvalidateSize,
    getZoom: () => 16,
    on: mockMapOn,
    remove: mockMapRemove,
  }));

  const mockMarkerFactory = vi.fn(() => ({
    addTo: mockMarkerAddTo.mockReturnThis(),
    on: mockMarkerOn,
    getLatLng: () => ({ lat: -39.8178, lng: -73.2401 }),
    setLatLng: mockSetLatLng,
    remove: vi.fn(),
  }));

  return {
    mockSetLatLng,
    mockMarkerAddTo,
    mockMarkerOn,
    mockMapSetView,
    mockMapPanTo,
    mockMapInvalidateSize,
    mockMapOn,
    mockMapRemove,
    mockMapFactory,
    mockMarkerFactory,
  };
});

vi.mock('leaflet', () => ({
  default: {
    map: mockMapFactory,
    tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
    layerGroup: vi.fn(() => ({ addTo: vi.fn() })),
    marker: mockMarkerFactory,
  },
  map: mockMapFactory,
  tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
  layerGroup: vi.fn(() => ({ addTo: vi.fn() })),
  marker: mockMarkerFactory,
}));

vi.mock('@/components/maps/valdiviaPinIcon', () => ({
  createValdiviaPinIcon: vi.fn(() => ({ options: {} })),
}));

vi.mock('@/lib/maps/renderCuadrantesLayer', () => ({
  renderizarCapaCuadrantesLeaflet: vi.fn(),
}));

function TestHarness({
  latitud,
  longitud,
}: {
  latitud?: number | null;
  longitud?: number | null;
}) {
  const { mapContainerRef } = useLocationPickerMap({
    latitud,
    longitud,
    zoomInicial: 16,
    cuadrantes: [],
    mostrarCuadrantes: false,
  });
  return React.createElement('div', {
    ref: mapContainerRef,
    'data-testid': 'map-container',
  });
}

describe('useLocationPickerMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('inicializa el mapa y el marcador con las coordenadas más recientes si llegan antes de resolver import("leaflet")', async () => {
    const { rerender } = render(
      React.createElement(TestHarness, {
        latitud: undefined,
        longitud: undefined,
      })
    );

    // Llegan las coordenadas geocodificadas en el mismo ciclo antes de que resuelva import('leaflet').then(...)
    rerender(
      React.createElement(TestHarness, {
        latitud: -39.8178,
        longitud: -73.2401,
      })
    );

    await waitFor(() => {
      expect(mockMapFactory).toHaveBeenCalledTimes(1);
    });

    expect(mockMapFactory).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({
        center: [-39.8178, -73.2401],
        zoom: 16,
      })
    );
    expect(mockMarkerFactory).toHaveBeenCalledWith(
      [-39.8178, -73.2401],
      expect.objectContaining({ draggable: true })
    );
  });
});
