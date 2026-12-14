import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import PuntosCriticosMapaInner from '../PuntosCriticosMapaInner';
import type { PuntoCriticoItem } from '@/types/puntoCritico';

const capturedPopups: Array<string | HTMLElement> = [];
const mockMapRemove = vi.fn();
const mockClosePopup = vi.fn();

vi.mock('leaflet', () => {
  const layerGroupObj = {
    addTo: vi.fn().mockReturnThis(),
    clearLayers: vi.fn(),
    addLayer: vi.fn(),
  };

  return {
    default: {
      map: vi.fn(() => ({
        invalidateSize: vi.fn(),
        remove: mockMapRemove,
      })),
      tileLayer: vi.fn(() => ({
        addTo: vi.fn(),
      })),
      layerGroup: vi.fn(() => layerGroupObj),
      divIcon: vi.fn((opts) => opts),
      marker: vi.fn(() => ({
        bindPopup: vi.fn((content: string | HTMLElement) => {
          capturedPopups.push(content);
          return { closePopup: mockClosePopup };
        }),
        closePopup: mockClosePopup,
      })),
    },
  };
});

describe('PuntosCriticosMapaInner — Seguridad XSS y limpieza de ciclo de vida (BUG-INT-38)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedPopups.length = 0;
  });

  it('construye popups con DOM seguro (textContent) neutralizando payloads XSS y vinculando acciones sin querySelector por ID', () => {
    const onSeleccionar = vi.fn();
    const onEliminar = vi.fn();

    const puntoMalicioso: PuntoCriticoItem = {
      id: 'pc-" onclick="alert(1)',
      codigo: 'PC-<img src=x onerror=alert(1)>',
      nombre: '<script>alert("xss-nombre")</script>Estero Catrico',
      descripcion: 'Sector anegable',
      tipoRiesgo: '<svg onload=alert(2)>Inundación',
      prioridad: 'CRITICA',
      activo: true,
      estadoTexto: 'Activo',
      latitud: -39.82,
      longitud: -73.24,
      delegacion: {
        id: 'del-1',
        nombre: '<img src=x onerror=alert(3)>Sur',
      },
      creadoEn: '2026-12-01T10:00:00Z',
    };

    const { unmount } = render(
      <PuntosCriticosMapaInner
        puntos={[puntoMalicioso]}
        onSeleccionarPunto={onSeleccionar}
        onEliminarPunto={onEliminar}
        puedeEliminar={true}
      />
    );

    expect(capturedPopups).toHaveLength(1);
    const popupNode = capturedPopups[0];
    expect(popupNode).toBeInstanceOf(HTMLElement);

    const el = popupNode as HTMLElement;
    expect(el.querySelector('script')).toBeNull();
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('svg')).toBeNull();
    expect(el.textContent).toContain('<script>alert("xss-nombre")</script>Estero Catrico');
    expect(el.textContent).toContain('PC-<img src=x onerror=alert(1)>');
    expect(el.textContent).toContain('<svg onload=alert(2)>Inundación');
    expect(el.textContent).toContain('<img src=x onerror=alert(3)>Sur');

    const btnVer = el.querySelector('button[data-action="ver"]') as HTMLButtonElement;
    const btnDel = el.querySelector('button[data-action="eliminar"]') as HTMLButtonElement;
    expect(btnVer).not.toBeNull();
    expect(btnDel).not.toBeNull();

    fireEvent.click(btnVer);
    expect(onSeleccionar).toHaveBeenCalledWith(puntoMalicioso);

    fireEvent.click(btnDel);
    expect(onEliminar).toHaveBeenCalledWith(puntoMalicioso);

    unmount();
    expect(mockMapRemove).toHaveBeenCalledTimes(1);
  });
});

