import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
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

  it('enlaza al Mapa Operativo interno en lugar de OpenStreetMap y oculta el enlace sin permisos de mapa', () => {
    const { rerender } = render(
      <AvisoMapInner
        latitud={-39.8142}
        longitud={-73.2459}
        titulo="Aviso Prueba"
        direccion="Av. Picarte 100"
      />
    );

    const linkMapa = screen.getByRole('link', { name: /Ver en Mapa Operativo/i });
    expect(linkMapa).toHaveAttribute(
      'href',
      expect.stringContaining('/gestion/centro-incidentes?vista=mapa&lat=-39.8142&lng=-73.2459')
    );
    expect(linkMapa.getAttribute('href')).not.toContain('openstreetmap.org');

    const authCallCenter: AuthContextValue = {
      usuario: {
        id: 'u-cc',
        rut: '12.345.678-5',
        nombre: 'Call Center',
        email: 'cc@valdivia.cl',
        rolId: 'rol-cc',
        rolNombre: 'Call Center',
        rolCodigo: 'CALL_CENTER',
        cuadranteId: null,
        permisos: ['incidentes:avisos:leer'],
      },
      token: 'jwt-test',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: (p) => p === 'incidentes:avisos:leer',
      tieneAlgunPermiso: (ps) => ps.includes('incidentes:avisos:leer'),
      refrescarPerfil: vi.fn(),
    };

    rerender(
      <AuthContext.Provider value={authCallCenter}>
        <AvisoMapInner
          latitud={-39.8142}
          longitud={-73.2459}
          titulo="Aviso Prueba"
          direccion="Av. Picarte 100"
        />
      </AuthContext.Provider>
    );

    expect(screen.queryByRole('link', { name: /Ver en Mapa/i })).not.toBeInTheDocument();
  });
});

