import { describe, it, expect, vi, beforeEach } from 'vitest';
import { geolocalizacionService } from '../geolocalizacionService';
import * as cookieUtils from '@/lib/utils/cookieUtils';

describe('geolocalizacionService (HU-70)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(cookieUtils, 'getAuthCookie').mockReturnValue('jwt-valido-123');
  });

  it('consulta GET /api/geolocalizacion/posiciones con Bearer token y query params opcionales', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        message: 'Posiciones activas obtenidas exitosamente.',
        data: [
          {
            unidadId: 'f1000000-0000-4000-8000-000000000001',
            tipoUnidad: 'PATRULLA',
            lat: -39.81422,
            lng: -73.24589,
            timestamp: '2026-11-28T15:00:00.000Z',
            rumbo: 180.5,
            precision: 10.5,
            velocidad: 4.2,
            recibidoEn: '2026-11-28T15:00:01.000Z',
          },
          { unidadId: '', tipoUnidad: 'INVALIDO', lat: 'nan' }, // descartado defensivamente
        ],
      }),
    });

    const res = await geolocalizacionService.obtenerPosicionesActivas({
      tipoUnidad: 'PATRULLA',
      unidadId: 'f1000000-0000-4000-8000-000000000001',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/geolocalizacion/posiciones?tipoUnidad=PATRULLA&unidadId=f1000000-0000-4000-8000-000000000001',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-valido-123',
        }),
      })
    );
    expect(res.exito).toBe(true);
    expect(res.data).toHaveLength(1);
    expect(res.data[0].unidadId).toBe('f1000000-0000-4000-8000-000000000001');
  });

  it('maneja 401 Unauthorized de forma no bloqueante', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ message: 'Token expirado' }),
    });

    const res = await geolocalizacionService.obtenerPosicionesActivas();
    expect(res.exito).toBe(false);
    expect(res.esNoAutorizado).toBe(true);
    expect(res.codigoError).toBe(401);
    expect(res.data).toEqual([]);
  });

  it('maneja 403 Forbidden de forma no bloqueante', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ message: 'Permiso misiones:leer requerido' }),
    });

    const res = await geolocalizacionService.obtenerPosicionesActivas();
    expect(res.exito).toBe(false);
    expect(res.esForbidden).toBe(true);
    expect(res.codigoError).toBe(403);
    expect(res.data).toEqual([]);
  });

  it('maneja 400 Bad Request y errores de red', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ message: 'tipoUnidad inválido' }),
    });

    const res400 = await geolocalizacionService.obtenerPosicionesActivas();
    expect(res400.exito).toBe(false);
    expect(res400.esBadRequest).toBe(true);
    expect(res400.codigoError).toBe(400);

    fetchMock.mockRejectedValueOnce(new Error('Network down'));
    const resNet = await geolocalizacionService.obtenerPosicionesActivas();
    expect(resNet.exito).toBe(false);
    expect(resNet.codigoError).toBe(500);
  });

  it('marca cancelado: true ante AbortError sin reportar error crítico', async () => {
    fetchMock.mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'));
    const res = await geolocalizacionService.obtenerPosicionesActivas();
    expect(res.exito).toBe(false);
    expect(res.cancelado).toBe(true);
  });

  it('BUG-H70-WEB-01: descarta coordenadas WGS84 fuera de rango o timestamps no parseables', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        message: 'OK',
        data: [
          {
            unidadId: 'u-lat-mala',
            tipoUnidad: 'PATRULLA',
            lat: 95.5,
            lng: -73.24,
            timestamp: '2026-11-28T15:00:00.000Z',
            recibidoEn: '2026-11-28T15:00:01.000Z',
          },
          {
            unidadId: 'u-lng-mala',
            tipoUnidad: 'CUADRILLA',
            lat: -39.81,
            lng: -181.2,
            timestamp: '2026-11-28T15:00:00.000Z',
            recibidoEn: '2026-11-28T15:00:01.000Z',
          },
          {
            unidadId: 'u-fecha-mala',
            tipoUnidad: 'PATRULLA',
            lat: -39.81,
            lng: -73.24,
            timestamp: 'fecha-corrupta',
            recibidoEn: '2026-11-28T15:00:01.000Z',
          },
          {
            unidadId: 'u-valida',
            tipoUnidad: 'PATRULLA',
            lat: -39.8142,
            lng: -73.2459,
            timestamp: '2026-11-28T15:00:00.000Z',
            recibidoEn: '2026-11-28T15:00:01.000Z',
          },
        ],
      }),
    });

    const res = await geolocalizacionService.obtenerPosicionesActivas();
    expect(res.exito).toBe(true);
    expect(res.data).toHaveLength(1);
    expect(res.data[0].unidadId).toBe('u-valida');
  });
});

