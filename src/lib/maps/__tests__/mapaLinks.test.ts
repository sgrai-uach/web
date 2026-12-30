import { describe, it, expect } from 'vitest';
import {
  construirUrlMapaInterno,
  parsearPuntoEnfocadoDesdeSearchParams,
  sonCoordenadasGeograficasValidas,
} from '../mapaLinks';

describe('mapaLinks', () => {
  it('valida rangos geográficos de latitud y longitud', () => {
    expect(sonCoordenadasGeograficasValidas(-39.8142, -73.2459)).toBe(true);
    expect(sonCoordenadasGeograficasValidas(91, -73.2459)).toBe(false);
    expect(sonCoordenadasGeograficasValidas(-39.8142, -181)).toBe(false);
    expect(sonCoordenadasGeograficasValidas(Number.NaN, -73.2459)).toBe(false);
    expect(sonCoordenadasGeograficasValidas(-39.8142, Number.POSITIVE_INFINITY)).toBe(false);
  });

  it('construye URL hacia Mapa Integral con coordenadas y etiqueta', () => {
    const url = construirUrlMapaInterno('integral', {
      latitud: -39.8456,
      longitud: -73.2389,
      etiqueta: 'PC-ANG-01 — Humedal Angachilla',
    });

    expect(url).toBe(
      '/gestion/supervisor/mapa?lat=-39.8456&lng=-73.2389&etiqueta=PC-ANG-01+%E2%80%94+Humedal+Angachilla'
    );
  });

  it('construye URL hacia Mapa Operativo preservando vista=mapa', () => {
    const url = construirUrlMapaInterno('operativo', {
      latitud: -39.8142,
      longitud: -73.2459,
      etiqueta: 'AS-2026-0001',
    });

    expect(url).toBe(
      '/gestion/centro-incidentes?vista=mapa&lat=-39.8142&lng=-73.2459&etiqueta=AS-2026-0001'
    );
  });

  it('retorna null si las coordenadas son inválidas', () => {
    expect(
      construirUrlMapaInterno('integral', { latitud: Number.NaN, longitud: -73.2459 })
    ).toBeNull();
    expect(
      construirUrlMapaInterno('operativo', { latitud: -39.8142, longitud: 200 })
    ).toBeNull();
  });

  it('parsea punto enfocado desde URLSearchParams y descarta entradas corruptas', () => {
    const valid = parsearPuntoEnfocadoDesdeSearchParams(
      new URLSearchParams('vista=mapa&lat=-39.8142&lng=-73.2459&etiqueta=Aviso+1')
    );
    expect(valid).toEqual({
      latitud: -39.8142,
      longitud: -73.2459,
      etiqueta: 'Aviso 1',
    });

    expect(
      parsearPuntoEnfocadoDesdeSearchParams(new URLSearchParams('lat=abc&lng=-73.2'))
    ).toBeNull();
    expect(
      parsearPuntoEnfocadoDesdeSearchParams(new URLSearchParams('lat=-95&lng=-73.2'))
    ).toBeNull();
    expect(parsearPuntoEnfocadoDesdeSearchParams(null)).toBeNull();
  });
});
