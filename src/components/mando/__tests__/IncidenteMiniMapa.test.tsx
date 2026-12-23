import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import IncidenteMiniMapa from '../drawer/IncidenteMiniMapa';

const bindPopupMock = vi.fn();
const addToMock = vi.fn(() => ({ bindPopup: bindPopupMock }));
const markerMock = vi.fn(() => ({ addTo: addToMock }));
const tileLayerMock = vi.fn(() => ({ addTo: vi.fn() }));
const mapMock = vi.fn(() => ({
  invalidateSize: vi.fn(),
  remove: vi.fn(),
}));

vi.mock('leaflet', () => ({
  default: {
    map: (...args: unknown[]) => mapMock(...args),
    tileLayer: (...args: unknown[]) => tileLayerMock(...args),
    divIcon: vi.fn((opts) => opts),
    marker: (...args: unknown[]) => markerMock(...args),
  },
}));

vi.mock('@/hooks/useCuadrantesMapa', () => ({
  useCuadrantesMapa: () => ({
    cuadrantes: [],
    cargando: false,
    mostrarCuadrantes: true,
    setMostrarCuadrantes: vi.fn(),
    modoDaltonismo: false,
    setModoDaltonismo: vi.fn(),
    recargar: vi.fn(),
  }),
}));

describe('IncidenteMiniMapa — Solo Lectura y Prevención XSS (BUG-H47-WEB-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fija draggable: false en el marcador y construye popup seguro como nodo DOM sin inyección HTML', () => {
    const payloadXss = '<img src=x onerror="window.__xss=1">Av. Picarte 100';

    render(
      <IncidenteMiniMapa
        latitud={-39.8142}
        longitud={-73.2459}
        direccion={payloadXss}
        codigo="INC-2026-0999"
        prioridad="ALTA"
      />
    );

    expect(markerMock).toHaveBeenCalledWith(
      [-39.8142, -73.2459],
      expect.objectContaining({ draggable: false })
    );

    expect(bindPopupMock).toHaveBeenCalledTimes(1);
    const popupNode = bindPopupMock.mock.calls[0][0] as HTMLElement;
    expect(popupNode).toBeInstanceOf(HTMLElement);
    // El payload debe quedar como texto literal escapado, nunca como etiqueta <img>
    expect(popupNode.querySelector('img')).toBeNull();
    expect(popupNode.textContent).toContain('INC-2026-0999');
    expect(popupNode.textContent).toContain(payloadXss);
  });
});
