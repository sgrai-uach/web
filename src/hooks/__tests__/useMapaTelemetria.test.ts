import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  useMapaTelemetria,
  __resetTelemetriaRefCountForTests,
} from '../useMapaTelemetria';
import { geolocalizacionService } from '@/services/geolocalizacionService';
import type { PosicionUnidadActivaDTO } from '@/types/telemetria';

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
      // Responder ack positivo por defecto para join('mapa', ack)
      if (event === 'join' && args[0] === 'mapa' && typeof args[1] === 'function') {
        (args[1] as (ack: { ok: boolean; error?: string }) => void)({ ok: true });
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

vi.mock('@/services/geolocalizacionService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/geolocalizacionService')>();
  return {
    ...actual,
    geolocalizacionService: {
      obtenerPosicionesActivas: vi.fn(),
    },
  };
});

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe('useMapaTelemetria (HU-70)', () => {
  const ahoraBase = new Date('2026-11-28T15:00:00.000Z');

  const posicionPatrullaBase: PosicionUnidadActivaDTO = {
    unidadId: 'f1000000-0000-4000-8000-000000000001',
    tipoUnidad: 'PATRULLA',
    lat: -39.81422,
    lng: -73.24589,
    timestamp: '2026-11-28T14:59:50.000Z',
    rumbo: 180.5,
    precision: 10.5,
    velocidad: 4.2,
    recibidoEn: '2026-11-28T14:59:51.000Z',
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(ahoraBase);
    vi.clearAllMocks();
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockReset();
    mockSocket._clear();
    mockSocket.connected = true;
    mockSocket.emit.mockImplementation((event: string, ...args: unknown[]) => {
      if (event === 'join' && args[0] === 'mapa' && typeof args[1] === 'function') {
        (args[1] as (ack: { ok: boolean; error?: string }) => void)({ ok: true });
      }
    });
    __resetTelemetriaRefCountForTests();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('hidrata posiciones iniciales vía REST, se une a sala "mapa" con ack y sale limpiamente al desmontar', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: true,
      data: [posicionPatrullaBase],
      mensaje: 'OK',
    });

    const { result, unmount } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    expect(geolocalizacionService.obtenerPosicionesActivas).toHaveBeenCalledTimes(1);
    expect(mockSocket.emit).toHaveBeenCalledWith('join', 'mapa', expect.any(Function));
    expect(result.current.estadoConexion).toBe('en_vivo');
    expect(result.current.posiciones).toHaveLength(1);
    expect(result.current.posiciones[0].unidadId).toBe(posicionPatrullaBase.unidadId);

    unmount();

    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mapa');
    expect(mockSocket.disconnect).not.toHaveBeenCalled();
    expect(mockSocket.off).toHaveBeenCalledWith('telemetria:posicion', expect.any(Function));
    expect(mockSocket.off).toHaveBeenCalledWith('telemetria:inactiva', expect.any(Function));
  });

  it('actualiza reactivamente ante telemetria:posicion y retira inmediatamente ante telemetria:inactiva', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: true,
      data: [],
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    const cuadrillaPos: PosicionUnidadActivaDTO = {
      unidadId: 'c2000000-0000-4000-8000-000000000002',
      tipoUnidad: 'CUADRILLA',
      lat: -39.821,
      lng: -73.231,
      timestamp: '2026-11-28T15:00:00.000Z',
      rumbo: 90,
      precision: 18,
      velocidad: 6.0,
      recibidoEn: '2026-11-28T15:00:00.000Z',
    };

    act(() => {
      mockSocket._trigger('telemetria:posicion', cuadrillaPos);
    });

    expect(result.current.posiciones).toHaveLength(1);
    expect(result.current.posiciones[0].lat).toBe(-39.821);

    // Actualizar coordenadas de la misma unidad
    act(() => {
      mockSocket._trigger('telemetria:posicion', {
        ...cuadrillaPos,
        lat: -39.825,
        rumbo: 135,
      });
    });

    expect(result.current.posiciones).toHaveLength(1);
    expect(result.current.posiciones[0].lat).toBe(-39.825);
    expect(result.current.posiciones[0].rumbo).toBe(135);

    // Retiro inmediato ante telemetria:inactiva
    act(() => {
      mockSocket._trigger('telemetria:inactiva', {
        unidadId: cuadrillaPos.unidadId,
        tipoUnidad: 'CUADRILLA',
        motivo: 'MISION_FINALIZADA',
        detenidoEn: '2026-11-28T15:01:00.000Z',
      });
    });

    expect(result.current.posiciones).toHaveLength(0);
  });

  it('expira localmente unidades cuya última actualización (recibidoEn) supere 300 segundos', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: true,
      data: [posicionPatrullaBase],
      mensaje: 'OK',
    });

    const { result } = renderHook(() =>
      useMapaTelemetria({ enabled: true, ttlMs: 300_000, intervaloLimpiezaMs: 10_000 })
    );
    await flushMicrotasks();

    expect(result.current.posiciones).toHaveLength(1);

    // Avanzar 280 s (289 s desde recibidoEn): sigue vigente
    await act(async () => {
      vi.advanceTimersByTime(280_000);
    });
    expect(result.current.posiciones).toHaveLength(1);

    // Avanzar 20 s más (> 300 s desde recibidoEn): debe purgarse automáticamente
    await act(async () => {
      vi.advanceTimersByTime(20_000);
    });
    expect(result.current.posiciones).toHaveLength(0);
  });

  it('pasa a "reconectando" tras disconnect y re-hidrata automáticamente al reconectar', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas)
      .mockResolvedValueOnce({
        exito: true,
        data: [posicionPatrullaBase],
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        data: [
          {
            ...posicionPatrullaBase,
            lat: -39.83,
            recibidoEn: '2026-11-28T15:01:00.000Z',
          },
        ],
        mensaje: 'OK',
      });

    const { result } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    expect(result.current.estadoConexion).toBe('en_vivo');

    act(() => {
      mockSocket._trigger('disconnect');
    });
    expect(result.current.estadoConexion).toBe('reconectando');

    vi.setSystemTime(new Date('2026-11-28T15:01:05.000Z'));

    act(() => {
      mockSocket._trigger('connect');
    });
    await flushMicrotasks();

    expect(geolocalizacionService.obtenerPosicionesActivas).toHaveBeenCalledTimes(2);
    expect(result.current.estadoConexion).toBe('en_vivo');
    expect(result.current.posiciones[0].lat).toBe(-39.83);
  });

  it('maneja errores 401 y 403 de forma no bloqueante sin lanzar excepciones', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: false,
      data: [],
      codigoError: 403,
      esForbidden: true,
      mensaje: 'Sin permiso misiones:leer',
    });

    const { result, unmount } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    expect(result.current.sinPermiso).toBe(true);
    expect(result.current.estadoConexion).toBe('sin_permiso');
    expect(result.current.posiciones).toEqual([]);
    unmount();

    // Caso 401 Unauthorized
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: false,
      data: [],
      codigoError: 401,
      esNoAutorizado: true,
      mensaje: 'Token ausente o inválido',
    });

    const { result: res401 } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    expect(res401.current.sinPermiso).toBe(true);
    expect(res401.current.estadoConexion).toBe('sin_permiso');
    expect(res401.current.posiciones).toEqual([]);
  });

  it('no realiza peticiones ni se une a sala "mapa" cuando enabled es false', async () => {
    const { result } = renderHook(() => useMapaTelemetria({ enabled: false }));
    await flushMicrotasks();

    expect(geolocalizacionService.obtenerPosicionesActivas).not.toHaveBeenCalled();
    expect(mockSocket.emit).not.toHaveBeenCalled();
    expect(result.current.sinPermiso).toBe(true);
    expect(result.current.estadoConexion).toBe('sin_permiso');
  });

  it('degrada sin bloquear si el servidor rechaza el join a "mapa" con ack { ok: false }', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: true,
      data: [],
      mensaje: 'OK',
    });
    mockSocket.emit.mockImplementation((event: string, ...args: unknown[]) => {
      if (event === 'join' && args[0] === 'mapa' && typeof args[1] === 'function') {
        (args[1] as (ack: { ok: boolean; error?: string }) => void)({
          ok: false,
          error: 'Token JWT inválido para sala mapa',
        });
      }
    });

    const { result } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    expect(result.current.sinPermiso).toBe(true);
    expect(result.current.estadoConexion).toBe('sin_permiso');
  });

  it('BUG-H70-WEB-01: emite leave("mapa") de inmediato si REST retorna 403 tras join exitoso', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: false,
      data: [],
      codigoError: 403,
      esForbidden: true,
      mensaje: 'Permiso misiones:leer requerido',
    });

    const { result } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    expect(result.current.sinPermiso).toBe(true);
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mapa');
  });

  it('BUG-H70-WEB-01: impide resurrección de marcador tras telemetria:inactiva durante fetch REST en vuelo y mantiene monotonicidad temporal', async () => {
    let resolverRest!: (value: Awaited<ReturnType<typeof geolocalizacionService.obtenerPosicionesActivas>>) => void;
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolverRest = resolve;
        })
    );

    const { result } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    // Mientras REST está en vuelo, llega telemetria:inactiva de posicionPatrullaBase
    act(() => {
      mockSocket._trigger('telemetria:inactiva', {
        unidadId: posicionPatrullaBase.unidadId,
        tipoUnidad: 'PATRULLA',
        motivo: 'UNIDAD_DISPONIBLE',
        detenidoEn: '2026-11-28T15:00:00.000Z',
      });
    });

    // Ahora resuelve REST con la snapshot antigua que aún contenía a posicionPatrullaBase
    await act(async () => {
      resolverRest({
        exito: true,
        data: [posicionPatrullaBase],
        mensaje: 'OK',
      });
      await Promise.resolve();
    });

    // No debe resucitar el marcador fantasma
    expect(result.current.posiciones).toHaveLength(0);

    // Probar monotonicidad: llega trama más nueva (15:00:00) y luego una atrasada (14:59:30)
    const cuadrillaNueva: PosicionUnidadActivaDTO = {
      unidadId: 'c2000000-0000-4000-8000-000000000002',
      tipoUnidad: 'CUADRILLA',
      lat: -39.83,
      lng: -73.25,
      timestamp: '2026-11-28T15:00:00.000Z',
      recibidoEn: '2026-11-28T15:00:00.000Z',
    };
    const cuadrillaAtrasada: PosicionUnidadActivaDTO = {
      ...cuadrillaNueva,
      lat: -39.81,
      timestamp: '2026-11-28T14:59:30.000Z',
      recibidoEn: '2026-11-28T14:59:31.000Z',
    };

    act(() => {
      mockSocket._trigger('telemetria:posicion', cuadrillaNueva);
      mockSocket._trigger('telemetria:posicion', cuadrillaAtrasada);
    });

    expect(result.current.posiciones).toHaveLength(1);
    expect(result.current.posiciones[0].lat).toBe(-39.83);
  });

  it('BUG-H70-WEB-04: degrada a sin_permiso ante connect_error por token JWT expirado en handshake', async () => {
    vi.mocked(geolocalizacionService.obtenerPosicionesActivas).mockResolvedValueOnce({
      exito: true,
      data: [],
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useMapaTelemetria({ enabled: true }));
    await flushMicrotasks();

    act(() => {
      mockSocket._trigger(
        'connect_error',
        new Error('Autenticación inválida: token no válido o expirado')
      );
    });

    expect(result.current.sinPermiso).toBe(true);
    expect(result.current.estadoConexion).toBe('sin_permiso');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mapa');
  });
});

