import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMapaIntegralSupervisor } from '../useMapaIntegralSupervisor';
import { mapaIntegralService } from '@/services/mapaIntegralService';

type ListenerFn = (...args: unknown[]) => void;

const { mockSocket } = vi.hoisted(() => {
  const listeners = new Map<string, Set<ListenerFn>>();
  const socket = {
    connected: true,
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: vi.fn((event: string, fn: ListenerFn) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(fn);
    }),
    off: vi.fn((event: string, fn: ListenerFn) => {
      listeners.get(event)?.delete(fn);
    }),
    emit: vi.fn((event: string, ...args: unknown[]) => {
      if (event === 'join' && typeof args[1] === 'function') {
        (args[1] as (ack: { ok: boolean }) => void)({ ok: true });
      }
    }),
    _trigger(event: string, ...args: unknown[]) {
      const fns = listeners.get(event);
      if (!fns) return;
      for (const fn of Array.from(fns)) {
        fn(...args);
      }
    },
    _clear() {
      listeners.clear();
    },
  };
  return { mockSocket: socket };
});

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => mockSocket,
}));

vi.mock('@/services/mapaIntegralService', () => ({
  mapaIntegralService: {
    listarIncidentesMapa: vi.fn(),
    listarPuntosCriticosMapa: vi.fn(),
    listarRecursosMapa: vi.fn(),
    listarUnidadesEnTerrenoMapa: vi.fn(),
    listarLimitesDelegaciones: vi.fn(),
  },
}));

async function flushAsync() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe('useMapaIntegralSupervisor (HU-49)', () => {
  const svcMock = vi.mocked(mapaIntegralService);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    mockSocket._clear();
    mockSocket.connected = true;

    svcMock.listarIncidentesMapa.mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, devueltos: 0, limite: 2000, truncado: false },
      mensaje: 'OK',
    });
    svcMock.listarPuntosCriticosMapa.mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, devueltos: 0, limite: 2000, truncado: false },
      mensaje: 'OK',
    });
    svcMock.listarRecursosMapa.mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, devueltos: 0, limite: 2000, truncado: false },
      mensaje: 'OK',
    });
    svcMock.listarUnidadesEnTerrenoMapa.mockResolvedValue({
      exito: true,
      data: [
        {
          unidadId: 'pat-1',
          tipoUnidad: 'PATRULLA',
          lat: -39.8142,
          lng: -73.2459,
          timestamp: '2026-12-01T12:00:00.000Z',
          recibidoEn: '2026-12-01T12:00:00.000Z',
          senalActiva: false,
          codigo: 'PAT-01',
          nombre: 'Patrulla Central',
          estado: 'EN_VERIFICACION',
          delegacion: null,
          misionActiva: null,
        },
      ],
      meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
      mensaje: 'OK',
    });
    svcMock.listarLimitesDelegaciones.mockResolvedValue({
      exito: true,
      data: [
        {
          id: '30000000-0000-4000-8000-000000000001',
          codigo: 'DEL_NORTE',
          nombre: 'Delegación Municipal Norte',
          direccion: null,
          descripcion: null,
          geometry: null,
        },
      ],
      meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
      mensaje: 'OK',
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('hidrata las 5 capas al montar, se une a salas mapa y supervisor y actualiza telemetría en vivo', async () => {
    const { result, unmount } = renderHook(() =>
      useMapaIntegralSupervisor({ enabled: true })
    );

    await flushAsync();

    expect(svcMock.listarIncidentesMapa).toHaveBeenCalledTimes(1);
    expect(svcMock.listarPuntosCriticosMapa).toHaveBeenCalledTimes(1);
    expect(svcMock.listarRecursosMapa).toHaveBeenCalledTimes(1);
    expect(svcMock.listarUnidadesEnTerrenoMapa).toHaveBeenCalledTimes(1);
    expect(svcMock.listarLimitesDelegaciones).toHaveBeenCalledTimes(1);

    expect(mockSocket.emit).toHaveBeenCalledWith('join', 'mapa', expect.any(Function));
    expect(mockSocket.emit).toHaveBeenCalledWith('join', 'supervisor');
    expect(result.current.estadoConexion).toBe('en_vivo');
    expect(result.current.unidadesTerreno).toHaveLength(1);
    expect(result.current.unidadesTerreno[0].senalActiva).toBe(false);

    // Recibe pulso GPS en vivo para la unidad persistida -> pasa a senalActiva: true
    act(() => {
      mockSocket._trigger('telemetria:posicion', {
        unidadId: 'pat-1',
        tipoUnidad: 'PATRULLA',
        lat: -39.818,
        lng: -73.249,
        timestamp: '2026-12-01T12:05:00.000Z',
        recibidoEn: '2026-12-01T12:05:01.000Z',
        rumbo: 90,
        precision: 8,
        velocidad: 5,
      });
    });

    expect(result.current.unidadesTerreno[0].senalActiva).toBe(true);
    expect(result.current.unidadesTerreno[0].lat).toBe(-39.818);
    expect(result.current.unidadesTerreno[0].nombre).toBe('Patrulla Central');

    // Al recibir evento de dominio (punto_critico:creado), refresca la capa 2 tras debounce
    act(() => {
      mockSocket._trigger('punto_critico:creado', { id: 'pc-new' });
    });

    await act(async () => {
      vi.advanceTimersByTime(400);
      await Promise.resolve();
    });

    expect(svcMock.listarPuntosCriticosMapa).toHaveBeenCalledTimes(2);

    unmount();
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mapa');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'supervisor');
  });

  it('detecta meta.truncado y marca esForbidden cuando todas las capas devuelven 403', async () => {
    svcMock.listarIncidentesMapa.mockResolvedValueOnce({
      exito: true,
      data: [],
      meta: { total: 2300, devueltos: 2000, limite: 2000, truncado: true },
      mensaje: 'OK',
    });

    const { result, unmount } = renderHook(() =>
      useMapaIntegralSupervisor({ enabled: true })
    );
    await flushAsync();

    expect(result.current.truncadoPorCapa.incidentes?.truncado).toBe(true);
    expect(result.current.esForbidden).toBe(false);
    unmount();

    // Escenario 403 global
    const resp403 = {
      exito: false,
      data: [],
      esForbidden: true,
      codigoError: 403,
      mensaje: 'Forbidden',
    };
    svcMock.listarIncidentesMapa.mockResolvedValueOnce(resp403);
    svcMock.listarPuntosCriticosMapa.mockResolvedValueOnce(resp403);
    svcMock.listarRecursosMapa.mockResolvedValueOnce(resp403);
    svcMock.listarUnidadesEnTerrenoMapa.mockResolvedValueOnce(resp403);
    svcMock.listarLimitesDelegaciones.mockResolvedValueOnce(resp403);

    const { result: res403 } = renderHook(() =>
      useMapaIntegralSupervisor({ enabled: true })
    );
    await flushAsync();

    expect(res403.current.esForbidden).toBe(true);
  });
});

