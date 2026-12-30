import { describe, expect, it } from 'vitest';
import {
  TEXTURAS_CUADRANTE,
  TEXTURAS_CUADRANTE_CONFIG,
  calcularCentroidePoligono,
  crearSwatchTexturaSvgHtml,
  obtenerPatternId,
  tieneAutoInterseccion,
} from '../cuadrantePatterns';

describe('cuadrantePatterns', () => {
  it('expone 8 texturas accesibles con configuración válida y swatch SVG', () => {
    expect(TEXTURAS_CUADRANTE).toHaveLength(8);
    for (const tex of TEXTURAS_CUADRANTE) {
      const cfg = TEXTURAS_CUADRANTE_CONFIG[tex];
      expect(cfg.etiqueta.length).toBeGreaterThan(0);
      expect(obtenerPatternId('cua-1', true)).toBe('sgrai-pat-cua-1-hc');
      expect(obtenerPatternId('cua-1', false)).toBe('sgrai-pat-cua-1-std');
      expect(crearSwatchTexturaSvgHtml('#0072B2', tex, 16)).toContain('<svg');
    }
  });

  it('detecta auto-intersección en polígono cruzado y la descarta en polígono simple', () => {
    const simple = [
      { latitud: -39.8, longitud: -73.25 },
      { latitud: -39.8, longitud: -73.22 },
      { latitud: -39.82, longitud: -73.22 },
      { latitud: -39.82, longitud: -73.25 },
    ];
    const cruzado = [
      { latitud: -39.8, longitud: -73.25 },
      { latitud: -39.82, longitud: -73.22 },
      { latitud: -39.8, longitud: -73.22 },
      { latitud: -39.82, longitud: -73.25 },
    ];

    expect(tieneAutoInterseccion(simple)).toBe(false);
    expect(tieneAutoInterseccion(cruzado)).toBe(true);
  });

  it('calcula centroide promedio de polígono GeoJSON', () => {
    const centroide = calcularCentroidePoligono({
      type: 'Polygon',
      coordinates: [
        [
          [-73.25, -39.8],
          [-73.21, -39.8],
          [-73.21, -39.84],
          [-73.25, -39.84],
          [-73.25, -39.8],
        ],
      ],
    });
    expect(centroide).not.toBeNull();
    expect(centroide![0]).toBeCloseTo(-39.82, 2);
    expect(centroide![1]).toBeCloseTo(-73.23, 2);
  });
});
