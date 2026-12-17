import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import AvisoMapInner from '../AvisoMapInner';

const capturedPopups: Array<string | HTMLElement> = [];
const mockMapRemove = vi.fn();

vi.mock('leaflet', () => ({
  default: {
    map: vi.fn(() => ({
      invalidateSize: vi.fn(),
      remove: mockMapRemove,
    })),
    tileLayer: vi.fn(() => ({
      addTo: vi.fn(),
    })),
    divIcon: vi.fn((opts) => opts),
    marker: vi.fn(() => {
      const m = {
        addTo: vi.fn(),
        bindPopup: vi.fn((content: string | HTMLElement) => {
          capturedPopups.push(content);
          return m;
        }),
        openPopup: vi.fn(),
      };
      m.addTo.mockReturnValue(m);
      return m;
    }),
  },
}));

describe('AvisoMapInner — Prevención XSS en popups de reportes ciudadanos (BUG-INT-38)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedPopups.length = 0;
  });

  it('neutraliza cargas HTML/XSS en titulo y direccion usando DOM textContent sin inyectar nodos ejecutables', () => {
    const { unmount } = render(
      <AvisoMapInner
        latitud={-39.8142}
        longitud={-73.2459}
        titulo={'<img src=x onerror=alert("xss-titulo")>Incendio'}
        direccion={'<script>alert("xss-dir")</script>Av. Picarte 100'}
      />
    );

    expect(capturedPopups).toHaveLength(1);
    const popupNode = capturedPopups[0];
    expect(popupNode).toBeInstanceOf(HTMLElement);

    const el = popupNode as HTMLElement;
    expect(el.querySelector('script')).toBeNull();
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toContain('<img src=x onerror=alert("xss-titulo")>Incendio');
    expect(el.textContent).toContain('<script>alert("xss-dir")</script>Av. Picarte 100');
    expect(el.textContent).toContain('-39.81420, -73.24590');

    unmount();
    expect(mockMapRemove).toHaveBeenCalledTimes(1);
  });
});

