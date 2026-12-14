import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api/client';
import { mapaIntegralService } from '../mapaIntegralService';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
  },
}));

describe('mapaIntegralService (HU-49)', () => {
  const getMock = vi.mocked(apiClient.GET);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('consulta los 5 endpoints cartográficos con openapi-fetch y preserva meta.truncado y geometry: null', async () => {
    getMock
      .mockResolvedValueOnce({
        data: {
          message: 'Incidentes OK',
          data: [
            {
              id: 'inc-1',
              codigo: 'INC-2026-0001',
              folio: 'FOL-2026-0001',
              tipoIncidenteNombre: 'Inundación',
              tipoAfectacion: 'Anegamiento',
              descripcion: null,
              direccion: 'Av. Picarte 1200',
              latitud: -39.82,
              longitud: -73.24,
              estado: 'VERIFICANDO',
              prioridad: 'ALTA',
              requiereAsistenciaSocial: false,
              delegacion: { id: 'del-1', codigo: 'DEL_NORTE', nombre: 'Delegación Municipal Norte' },
              misionActiva: { id: 'mis-1', codigo: 'MIS-1', tipoMision: 'VERIFICACION', estado: 'EN_CURSO' },
              creadoEn: '2026-12-01T10:00:00Z',
              actualizadoEn: '2026-12-01T10:05:00Z',
            },
          ],
          meta: { total: 2500, devueltos: 2000, limite: 2000, truncado: true },
        },
        response: new Response(null, { status: 200 }),
      } as never)
      .mockResolvedValueOnce({
        data: {
          message: 'Puntos OK',
          data: [
            {
              id: 'pc-1',
              codigo: 'PC-SUR-001',
              nombre: 'Humedal Angachilla',
              descripcion: 'Sector bajo',
              tipoRiesgo: 'Inundación',
              prioridad: 'CRITICA',
              latitud: -39.84,
              longitud: -73.23,
              delegacion: null,
              misionesPreventivasActivas: 2,
              creadoEn: '2026-10-01T10:00:00Z',
              actualizadoEn: null,
            },
          ],
          meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
        },
        response: new Response(null, { status: 200 }),
      } as never)
      .mockResolvedValueOnce({
        data: {
          message: 'Recursos OK',
          data: [
            {
              id: 'rec-1',
              nombre: 'Motobomba 4"',
              esIndividual: true,
              estado: 'DISPONIBLE',
              descripcion: 'Alto caudal',
              detalles: { patente: 'ABCD-12' },
              latitud: -39.81,
              longitud: -73.25,
              delegacion: null,
              actualizadoEn: '2026-12-01T10:00:00Z',
            },
          ],
          meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
        },
        response: new Response(null, { status: 200 }),
      } as never)
      .mockResolvedValueOnce({
        data: {
          message: 'Unidades OK',
          data: [
            {
              unidadId: 'pat-1',
              tipoUnidad: 'PATRULLA',
              lat: -39.815,
              lng: -73.245,
              timestamp: '2026-12-01T10:00:00Z',
              recibidoEn: '2026-12-01T10:00:00Z',
              senalActiva: false,
              codigo: 'PAT-01',
              nombre: 'Patrulla Norte',
              estado: 'EN_VERIFICACION',
              delegacion: null,
              misionActiva: null,
            },
          ],
          meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
        },
        response: new Response(null, { status: 200 }),
      } as never)
      .mockResolvedValueOnce({
        data: {
          message: 'Límites OK',
          data: [
            {
              id: 'del-1',
              codigo: 'DEL_NORTE',
              nombre: 'Delegación Municipal Norte',
              direccion: null,
              descripcion: null,
              geometry: null,
            },
          ],
          meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
        },
        response: new Response(null, { status: 200 }),
      } as never);

    const resInc = await mapaIntegralService.listarIncidentesMapa({ delegacionId: 'del-1' });
    const resPc = await mapaIntegralService.listarPuntosCriticosMapa();
    const resRec = await mapaIntegralService.listarRecursosMapa();
    const resUni = await mapaIntegralService.listarUnidadesEnTerrenoMapa({ delegacionId: 'del-1' });
    const resDel = await mapaIntegralService.listarLimitesDelegaciones();

    expect(resInc.exito).toBe(true);
    expect(resInc.meta?.truncado).toBe(true);
    expect(resPc.exito).toBe(true);
    expect(resPc.data[0].prioridad).toBe('CRITICA');
    expect(resRec.exito).toBe(true);
    expect(resUni.exito).toBe(true);
    expect(resUni.data[0].senalActiva).toBe(false);
    expect(getMock).toHaveBeenCalledWith(
      '/api/geolocalizacion/posiciones',
      expect.objectContaining({
        params: { query: { delegacionId: 'del-1', incluirUltimaPersistida: true } },
      })
    );
    expect(resDel.exito).toBe(true);
    expect(resDel.data[0].geometry).toBeNull();
  });

  it('maneja respuestas 403, 400 y AbortError sin lanzar excepciones', async () => {
    getMock.mockResolvedValueOnce({
      error: { message: 'Permiso geolocalizacion:mapa:leer requerido' },
      response: new Response(null, { status: 403 }),
    } as never);

    const res403 = await mapaIntegralService.listarLimitesDelegaciones();
    expect(res403.exito).toBe(false);
    expect(res403.esForbidden).toBe(true);
    expect(res403.codigoError).toBe(403);

    getMock.mockResolvedValueOnce({
      error: { message: 'bbox inválido' },
      response: new Response(null, { status: 400 }),
    } as never);
    const res400 = await mapaIntegralService.listarIncidentesMapa({ bbox: 'malo' });
    expect(res400.exito).toBe(false);
    expect(res400.esBadRequest).toBe(true);

    getMock.mockRejectedValueOnce(new DOMException('Aborted', 'AbortError'));
    const resAbort = await mapaIntegralService.listarRecursosMapa();
    expect(resAbort.exito).toBe(false);
    expect(resAbort.cancelado).toBe(true);
  });

  it('BUG-H51-WEB-01: sanea parámetros vacíos y propaga los 6 filtros H51 en listarIncidentesMapa', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        message: 'Incidentes OK',
        data: [],
        meta: { total: 0, devueltos: 0, limite: 2000, truncado: false },
      },
      response: new Response(null, { status: 200 }),
    } as never);

    await mapaIntegralService.listarIncidentesMapa({
      delegacionId: '  ',
      estado: 'EN_ATENCION',
      fechaDesde: '2026-10-01',
      fechaHasta: '',
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      busqueda: '  Picarte  ',
    });

    expect(getMock).toHaveBeenCalledWith(
      '/api/incidentes/mapa',
      expect.objectContaining({
        params: {
          query: {
            estado: 'EN_ATENCION',
            fechaDesde: '2026-10-01',
            eventoAtpId: '50000000-0000-4000-8000-000000000001',
            busqueda: 'Picarte',
          },
        },
      })
    );
  });
});

