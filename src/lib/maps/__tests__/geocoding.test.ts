import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  geocodificarDireccionEnValdivia,
  geocodificarDireccionDetalladaEnValdivia,
  geocodificacionInversaEnValdivia,
} from '../geocoding';

describe('geocodificarDireccionDetalladaEnValdivia', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('consulta el endpoint same-origin /api/geolocalizacion/geocodificar y retorna coordenadas distintas por dirección', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            latitud: -39.812566,
            longitud: -73.244368,
            fuente: 'nominatim',
            esAproximada: false,
            direccionResuelta: 'Avenida Alemania 100, Valdivia',
          },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            latitud: -39.813727,
            longitud: -73.23841,
            fuente: 'nominatim',
            esAproximada: false,
            direccionResuelta: 'Avenida Alemania 1200, Valdivia',
          },
        }),
      } as Response);

    const res100 = await geocodificarDireccionDetalladaEnValdivia('Av. Alemania 100');
    const res1200 = await geocodificarDireccionDetalladaEnValdivia('Av. Alemania 1200');

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(String(fetchSpy.mock.calls[0]?.[0])).toContain('/api/geolocalizacion/geocodificar?direccion=');
    expect(String(fetchSpy.mock.calls[0]?.[0])).not.toContain('nominatim.openstreetmap.org');

    expect(res100.coordenadas).toEqual({ latitud: -39.812566, longitud: -73.244368 });
    expect(res100.fuente).toBe('nominatim');
    expect(res1200.coordenadas).toEqual({ latitud: -39.813727, longitud: -73.23841 });
    expect(res100.coordenadas?.latitud).not.toBe(res1200.coordenadas?.latitud);
  });

  it('retorna coordenadas null cuando la API responde sin_coincidencia', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          latitud: null,
          longitud: null,
          fuente: 'sin_coincidencia',
          esAproximada: true,
          direccionResuelta: null,
        },
      }),
    } as Response);

    const res = await geocodificarDireccionDetalladaEnValdivia('Calle Inexistente 9999');
    expect(res.coordenadas).toBeNull();
    expect(res.fuente).toBe('sin_coincidencia');
  });

  it('degrada al sector local solo ante fallo de red y retorna null si no reconoce sector', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

    const niebla = await geocodificarDireccionDetalladaEnValdivia('Camino a Niebla');
    expect(niebla.fuente).toBe('sector');
    expect(niebla.esAproximada).toBe(true);
    expect(niebla.coordenadas?.latitud).toBeCloseTo(-39.8667, 2);

    const desconocida = await geocodificarDireccionEnValdivia('Pasaje Desconocido 123');
    expect(desconocida).toBeNull();
  });

  it('debe retornar null para textos muy cortos (< 3 caracteres)', async () => {
    const res = await geocodificarDireccionEnValdivia('av');
    expect(res).toBeNull();
  });
});

describe('geocodificacionInversaEnValdivia', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('resuelve la dirección mediante /api/geolocalizacion/geocodificar-inversa', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          direccion: 'Calle Arauco 123, Centro',
          fuente: 'nominatim',
        },
      }),
    } as Response);

    const res = await geocodificacionInversaEnValdivia(-39.8164, -73.2443);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0]?.[0])).toContain('/api/geolocalizacion/geocodificar-inversa?');
    expect(res).toBe('Calle Arauco 123, Centro');
  });

  it('debe retornar el sector aproximado en Valdivia ante fallo de red', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline'));

    const resultadoTeja = await geocodificacionInversaEnValdivia(-39.8089, -73.2534);
    expect(resultadoTeja).not.toBeNull();
    expect(resultadoTeja?.toLowerCase()).toContain('valdivia');

    const resultadoNiebla = await geocodificacionInversaEnValdivia(-39.8667, -73.3986);
    expect(resultadoNiebla).not.toBeNull();
    expect(resultadoNiebla?.toLowerCase()).toContain('niebla');
  });

  it('debe retornar null para coordenadas no válidas', async () => {
    const res = await geocodificacionInversaEnValdivia(NaN, NaN);
    expect(res).toBeNull();
  });
});
