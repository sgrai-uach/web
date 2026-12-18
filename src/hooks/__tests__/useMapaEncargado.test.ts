import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useMapaEncargado } from '../useMapaEncargado';
import { mapaService } from '@/services/mapaService';

type Handler = (...args: unknown[]) => void;

const listeners = new Map<string, Set<Handler>>();
const mockSocket = {
  connected: true,
  emit: vi.fn((event: string, _room: string, cb?: (ack: { ok: boolean }) => void) => {
    if (event === 'join' && typeof cb === 'function') {
      cb({ ok: true });
    }
  }),
  on: vi.fn((event: string, fn: Handler) => {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event)?.add(fn);
  }),
  off: vi.fn((event: string, fn: Handler) => {
    listeners.get(event)?.delete(fn);
  }),
};

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => mockSocket,
}));

vi.mock('@/services/mapaService', () => ({
  mapaService: {
    obtenerIncidentesMapa: vi.fn(),
    obtenerRecursosTerrenoMapa: vi.fn(),
  },
}));

function emitirEventoSocket(event: string, payload: unknown) {
  listeners.get(event)?.forEach((fn) => fn(payload));
}

describe('useMapaEncargado (H19)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listeners.clear();
  });

  it('hidrata incidentes y recursos desde mapaService y sincroniza eventos Socket.io', async () => {
    vi.mocked(mapaService.obtenerIncidentesMapa).mockResolvedValue({
      exito: true,
      total: 1,
      mensaje: 'OK',
      features: [
        {
          type: 'Feature',
          id: 'inc-1',
          geometry: { type: 'Point', coordinates: [-73.2459, -39.8142] },
          properties: {
            id: 'inc-1',
            folio: 'F-1',
            codigo: 'INC-1',
            tipoAfectacion: 'Inundación',
            prioridad: 'ALTA',
            estado: 'REPORTADO',
            direccionTexto: 'Av. Picarte 100',
            requiereAsistenciaSocial: false,
            delegacionId: null,
            delegacionNombre: null,
            misionActivaId: null,
            creadoEn: '2026-12-14T00:00:00Z',
          },
        },
      ],
    });

    vi.mocked(mapaService.obtenerRecursosTerrenoMapa).mockResolvedValue({
      exito: true,
      total: 1,
      mensaje: 'OK',
      features: [
        {
          type: 'Feature',
          id: 'as-1',
          geometry: { type: 'Point', coordinates: [-73.24, -39.81] },
          properties: {
            id: 'as-1',
            personalId: 'p-1',
            usuarioId: 'u-1',
            tipoUnidad: 'ASISTENTE_SOCIAL',
            nombre: 'Asistente 1',
            codigo: 'AS-01',
            estado: 'DISPONIBLE',
            delegacionId: null,
            delegacionNombre: null,
            misionActivaId: null,
            ultimaActualizacionUbicacion: '2026-12-14T00:00:00Z',
            ubicacionReciente: false,
          },
        },
      ],
    });

    const { result, unmount } = renderHook(() =>
      useMapaEncargado({ enabled: true })
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    expect(result.current.incidentes).toHaveLength(1);
    expect(result.current.recursosTerreno).toHaveLength(1);
    expect(result.current.estadoConexion).toBe('en_vivo');

    // Actualización de posición en vivo vía telemetria:posicion
    act(() => {
      emitirEventoSocket('telemetria:posicion', {
        unidadId: 'as-1',
        tipoUnidad: 'ASISTENTE_SOCIAL',
        lat: -39.82,
        lng: -73.25,
        timestamp: '2026-12-14T01:00:00Z',
      });
    });

    expect(result.current.recursosTerreno[0].geometry.coordinates).toEqual([-73.25, -39.82]);
    expect(result.current.recursosTerreno[0].properties.ubicacionReciente).toBe(true);

    // Incidente creado vía socket
    act(() => {
      emitirEventoSocket('incidente:creado', {
        datos: {
          id: 'inc-2',
          codigo: 'INC-2',
          tipoAfectacion: 'Derrumbe',
          direccion: 'Calle 2',
          latitud: -39.83,
          longitud: -73.26,
          prioridad: 'CRITICA',
          estado: 'REPORTADO',
        },
      });
    });

    expect(result.current.incidentes.some((i) => i.properties.id === 'inc-2')).toBe(true);

    // Incidente pasa a RESUELTO -> se remueve del mapa activo
    act(() => {
      emitirEventoSocket('incidente:actualizado', {
        datos: { id: 'inc-1', nuevoEstado: 'RESUELTO' },
      });
    });

    expect(result.current.incidentes.some((i) => i.properties.id === 'inc-1')).toBe(false);

    unmount();
  });

  it('maneja 403 Forbidden pasando a estado sin_permiso', async () => {
    vi.mocked(mapaService.obtenerIncidentesMapa).mockResolvedValue({
      exito: false,
      features: [],
      total: 0,
      codigoError: 403,
      esForbidden: true,
      mensaje: 'Sin permiso',
    });
    vi.mocked(mapaService.obtenerRecursosTerrenoMapa).mockResolvedValue({
      exito: true,
      features: [],
      total: 0,
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useMapaEncargado({ enabled: true }));

    await waitFor(() => {
      expect(result.current.esForbidden).toBe(true);
    });
    expect(result.current.estadoConexion).toBe('sin_permiso');
  });

  it('no realiza llamadas cuando enabled es false y aborta al desmontar', () => {
    const { result, unmount } = renderHook(() => useMapaEncargado({ enabled: false }));
    expect(result.current.cargando).toBe(false);
    expect(result.current.estadoConexion).toBe('sin_permiso');
    expect(mapaService.obtenerIncidentesMapa).not.toHaveBeenCalled();
    unmount();
  });
});
