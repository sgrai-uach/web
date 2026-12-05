import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mapaService } from '../mapaService';
import { geoJsonCoordsToLatLng } from '@/types/mapa';
import apiClient from '@/lib/api/client';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
  },
}));

describe('mapaService y utilidades GeoJSON (H19)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('convierte coordenadas GeoJSON [lng, lat] a Leaflet [lat, lng]', () => {
    expect(geoJsonCoordsToLatLng([-73.2459, -39.8142])).toEqual([-39.8142, -73.2459]);
    expect(geoJsonCoordsToLatLng([NaN, -39.8])).toBeNull();
    expect(geoJsonCoordsToLatLng([-73.2])).toBeNull();
    expect(geoJsonCoordsToLatLng(null)).toBeNull();
  });

  it('obtiene incidentes georreferenciados en formato GeoJSON FeatureCollection', async () => {
    const mockFeatures = [
      {
        type: 'Feature',
        id: 'inc-1',
        geometry: { type: 'Point', coordinates: [-73.2459, -39.8142] },
        properties: {
          id: 'inc-1',
          folio: 'F-001',
          codigo: 'INC-2026-001',
          tipoAfectacion: 'Inundación',
          prioridad: 'CRITICA',
          estado: 'REPORTADO',
          direccionTexto: 'Av. Picarte 123',
          requiereAsistenciaSocial: true,
          delegacionId: 'del-1',
          delegacionNombre: 'Centro',
          misionActivaId: null,
          creadoEn: '2026-12-04T20:00:00Z',
        },
      },
    ];

    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        type: 'FeatureCollection',
        features: mockFeatures,
        metadata: { total: 1, srid: 4326 },
      } as unknown as never,
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const res = await mapaService.obtenerIncidentesMapa({
      delegacionId: 'del-1',
      requiereAsistenciaSocial: true,
    });

    expect(apiClient.GET).toHaveBeenCalledWith('/api/incidentes/mapa', {
      params: {
        query: { delegacionId: 'del-1', requiereAsistenciaSocial: true },
      },
      signal: undefined,
    });
    expect(res.exito).toBe(true);
    expect(res.features).toHaveLength(1);
    expect(res.total).toBe(1);
  });

  it('retorna esForbidden=true cuando GET /api/incidentes/mapa responde 403', async () => {
    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Forbidden' } as unknown as never,
      response: { ok: false, status: 403 } as Response,
    });

    const res = await mapaService.obtenerIncidentesMapa();
    expect(res.exito).toBe(false);
    expect(res.esForbidden).toBe(true);
    expect(res.codigoError).toBe(403);
  });

  it('obtiene unidades en terreno (Patrulla, Cuadrilla, Asistente Social)', async () => {
    const mockUnidades = [
      {
        type: 'Feature',
        id: 'u-1',
        geometry: { type: 'Point', coordinates: [-73.24, -39.81] },
        properties: {
          id: 'u-1',
          personalId: 'p-1',
          usuarioId: 'usr-1',
          tipoUnidad: 'ASISTENTE_SOCIAL',
          nombre: 'Asistente Social Norte',
          codigo: 'AS-01',
          estado: 'ACTIVO',
          delegacionId: 'del-1',
          delegacionNombre: 'Norte',
          misionActivaId: null,
          ultimaActualizacionUbicacion: '2026-12-04T20:10:00Z',
          ubicacionReciente: true,
        },
      },
    ];

    vi.mocked(apiClient.GET).mockResolvedValueOnce({
      data: {
        type: 'FeatureCollection',
        features: mockUnidades,
        metadata: { total: 1, srid: 4326 },
      } as unknown as never,
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const res = await mapaService.obtenerRecursosTerrenoMapa({
      tipoUnidad: 'ASISTENTE_SOCIAL',
    });

    expect(res.exito).toBe(true);
    expect(res.features[0].properties.tipoUnidad).toBe('ASISTENTE_SOCIAL');
  });
});
