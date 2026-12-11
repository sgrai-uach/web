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

    const { result: res403, unmount: unmount403 } = renderHook(() =>
      useMapaIntegralSupervisor({ enabled: true })
    );
    await flushAsync();

    expect(res403.current.esForbidden).toBe(true);
    expect(res403.current.estadoConexion).toBe('sin_permiso');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mapa');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'supervisor');

    // Eventos posteriores no deben disparar nuevos refetches ni resucitar unidades tras 403
    act(() => {
      mockSocket._trigger('incidente:creado', { id: 'inc-blocked' });
      vi.advanceTimersByTime(400);
    });
    expect(svcMock.listarIncidentesMapa).toHaveBeenCalledTimes(2);
    unmount403();
  });

  it('BUG-H49-WEB-01: reacciona a incidente:creado, mision:rechazada y cuadrilla:desactivada, protege contra telemetria:inactiva concurrente y descarta refrescos de delegacion obsoleta', async () => {
    let resolveInFlightUnidades!: (val: {
      exito: true;
      data: Array<{
        unidadId: string;
        tipoUnidad: 'PATRULLA';
        lat: number;
        lng: number;
        timestamp: string;
        recibidoEn: string;
        senalActiva: boolean;
        codigo: string;
        nombre: string;
        estado: string;
        delegacion: null;
        misionActiva: null;
      }>;
      meta: { total: number; devueltos: number; limite: number; truncado: boolean };
      mensaje: string;
    }) => void;

    svcMock.listarUnidadesEnTerrenoMapa.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveInFlightUnidades = resolve;
        })
    );

    const { result, rerender, unmount } = renderHook(
      ({ delegacionId }: { delegacionId?: string }) =>
        useMapaIntegralSupervisor({ enabled: true, delegacionId }),
      { initialProps: { delegacionId: '30000000-0000-4000-8000-000000000001' } }
    );

    // Esperar a que queueMicrotask dispare cargarTodasLasCapas(true) dejando la consulta REST en vuelo
    await act(async () => {
      await Promise.resolve();
    });

    // Llega telemetria:inactiva mientras el fetch inicial REST sigue en vuelo con snapshot vivo
    act(() => {
      mockSocket._trigger('telemetria:inactiva', {
        unidadId: 'pat-race',
        tipoUnidad: 'PATRULLA',
        motivo: 'MISION_FINALIZADA',
        detenidoEn: new Date(Date.now() + 5000).toISOString(),
      });
    });

    await act(async () => {
      resolveInFlightUnidades({
        exito: true,
        data: [
          {
            unidadId: 'pat-race',
            tipoUnidad: 'PATRULLA',
            lat: -39.8142,
            lng: -73.2459,
            timestamp: '2026-12-01T12:00:00.000Z',
            recibidoEn: '2026-12-01T12:00:00.000Z',
            senalActiva: true,
            codigo: 'PAT-RACE',
            nombre: 'Patrulla Carrera',
            estado: 'EN_VERIFICACION',
            delegacion: null,
            misionActiva: null,
          },
        ],
        meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
        mensaje: 'OK',
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    // No debe resucitar senalActiva: true para la unidad recién inactivada
    expect(result.current.unidadesTerreno[0]?.senalActiva).toBe(false);

    // Eventos de dominio faltantes deben refrescar capas correspondientes tras debounce
    const llamadasIncAntes = svcMock.listarIncidentesMapa.mock.calls.length;
    const llamadasUniAntes = svcMock.listarUnidadesEnTerrenoMapa.mock.calls.length;

    act(() => {
      mockSocket._trigger('incidente:creado', { id: 'inc-new' });
      mockSocket._trigger('cuadrilla:desactivada', { id: 'cuad-off' });
    });

    await act(async () => {
      vi.advanceTimersByTime(400);
      await Promise.resolve();
    });

    expect(svcMock.listarIncidentesMapa.mock.calls.length).toBeGreaterThan(llamadasIncAntes);
    expect(svcMock.listarUnidadesEnTerrenoMapa.mock.calls.length).toBeGreaterThan(llamadasUniAntes);

    // Cambio de delegación mientras hay un refresco individual lento en vuelo
    let resolveStaleIncidentes!: (val: {
      exito: true;
      data: Array<{
        id: string;
        codigo: string;
        folio: string;
        tipoIncidenteNombre: string;
        tipoAfectacion: string;
        descripcion: null;
        direccion: string;
        latitud: number;
        longitud: number;
        estado: 'REPORTADO';
        prioridad: 'ALTA';
        requiereAsistenciaSocial: false;
        delegacion: null;
        misionActiva: null;
        creadoEn: string;
        actualizadoEn: string;
      }>;
      meta: { total: number; devueltos: number; limite: number; truncado: boolean };
      mensaje: string;
    }) => void;
    svcMock.listarIncidentesMapa.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveStaleIncidentes = resolve;
        })
    );

    act(() => {
      mockSocket._trigger('mision:rechazada', { misionId: 'm-1' });
      vi.advanceTimersByTime(400);
    });

    // Cambiamos a otra delegación y entregamos datos válidos de la nueva delegación
    rerender({ delegacionId: '30000000-0000-4000-8000-000000000002' });
    await flushAsync();

    await act(async () => {
      resolveStaleIncidentes({
        exito: true,
        data: [
          {
            id: 'inc-stale-del-1',
            codigo: 'INC-STALE',
            folio: 'FOL-STALE',
            tipoIncidenteNombre: 'Inundación',
            tipoAfectacion: 'Anegamiento',
            descripcion: null,
            direccion: 'Obsoleto',
            latitud: -39.8,
            longitud: -73.2,
            estado: 'REPORTADO',
            prioridad: 'ALTA',
            requiereAsistenciaSocial: false,
            delegacion: null,
            misionActiva: null,
            creadoEn: '2026-12-01T12:00:00.000Z',
            actualizadoEn: '2026-12-01T12:00:00.000Z',
          },
        ],
        meta: { total: 1, devueltos: 1, limite: 2000, truncado: false },
        mensaje: 'OK',
      });
      await Promise.resolve();
    });

    // La respuesta tardía de delegación 1 NO debe sobrescribir la delegación 2 actual
    expect(result.current.incidentes).toEqual([]);
    unmount();
  });

  it('BUG-H49-WEB-01: libera sala supervisor cuando join(mapa) es rechazado por ack o REST retorna 401', async () => {
    mockSocket.emit.mockImplementationOnce((event: string, ...args: unknown[]) => {
      if (event === 'join' && args[0] === 'mapa' && typeof args[1] === 'function') {
        (args[1] as (ack: { ok: boolean; error?: string }) => void)({
          ok: false,
          error: "Acceso denegado a la sala 'mapa': se requiere el permiso 'geolocalizacion:mapa:leer'.",
        });
      }
    });

    const { result, unmount } = renderHook(() => useMapaIntegralSupervisor({ enabled: true }));
    await flushAsync();

    expect(result.current.estadoConexion).toBe('sin_permiso');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mapa');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'supervisor');
    unmount();

    vi.clearAllMocks();
    const resp401 = {
      exito: false as const,
      data: [],
      esNoAutorizado: true,
      codigoError: 401,
      mensaje: 'Sesión expirada',
    };
    svcMock.listarIncidentesMapa.mockResolvedValueOnce(resp401);
    svcMock.listarPuntosCriticosMapa.mockResolvedValueOnce(resp401);
    svcMock.listarRecursosMapa.mockResolvedValueOnce(resp401);
    svcMock.listarUnidadesEnTerrenoMapa.mockResolvedValueOnce(resp401);
    svcMock.listarLimitesDelegaciones.mockResolvedValueOnce(resp401);

    const { result: res401, unmount: unmount401 } = renderHook(() =>
      useMapaIntegralSupervisor({ enabled: true })
    );
    await flushAsync();

    expect(res401.current.estadoConexion).toBe('sin_permiso');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mapa');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'supervisor');
    unmount401();
  });

  it('BUG-H51-WEB-01: envía los 6 filtros H51 a listarIncidentesMapa y recarga solo la capa incidentes al cambiar filtros exclusivos', async () => {
    const { rerender, unmount } = renderHook(
      (props: {
        delegacionId?: string;
        estado?: string;
        fechaDesde?: string;
        fechaHasta?: string;
        eventoAtpId?: string;
        busqueda?: string;
      }) => useMapaIntegralSupervisor({ enabled: true, ...props }),
      {
        initialProps: {
          delegacionId: '30000000-0000-4000-8000-000000000001',
          estado: 'EN_ATENCION',
          fechaDesde: '2026-10-01',
          fechaHasta: '2026-10-31',
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
          busqueda: 'Picarte',
        },
      }
    );

    await flushAsync();

    expect(svcMock.listarIncidentesMapa).toHaveBeenCalledWith(
      {
        delegacionId: '30000000-0000-4000-8000-000000000001',
        estado: 'EN_ATENCION',
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-10-31',
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
        busqueda: 'Picarte',
      },
      expect.any(AbortSignal)
    );
    expect(svcMock.listarPuntosCriticosMapa).toHaveBeenCalledWith(
      { delegacionId: '30000000-0000-4000-8000-000000000001' },
      expect.any(AbortSignal)
    );

    const llamadasPcAntes = svcMock.listarPuntosCriticosMapa.mock.calls.length;
    const llamadasIncAntes = svcMock.listarIncidentesMapa.mock.calls.length;

    rerender({
      delegacionId: '30000000-0000-4000-8000-000000000001',
      estado: 'VERIFICANDO',
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      busqueda: 'Collico',
    });

    await flushAsync();

    expect(svcMock.listarIncidentesMapa).toHaveBeenCalledTimes(llamadasIncAntes + 1);
    expect(svcMock.listarIncidentesMapa).toHaveBeenLastCalledWith(
      {
        delegacionId: '30000000-0000-4000-8000-000000000001',
        estado: 'VERIFICANDO',
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-10-31',
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
        busqueda: 'Collico',
      },
      expect.any(AbortSignal)
    );
    expect(svcMock.listarPuntosCriticosMapa).toHaveBeenCalledTimes(llamadasPcAntes);
    unmount();
  });

  it('BUG-H51-WEB-08: al cambiar simultáneamente delegacionId y filtros exclusivos de incidentes no dispara petición duplicada a listarIncidentesMapa', async () => {
    const { rerender, unmount } = renderHook(
      (props: {
        delegacionId?: string;
        estado?: string;
        busqueda?: string;
      }) => useMapaIntegralSupervisor({ enabled: true, ...props }),
      {
        initialProps: {
          delegacionId: '30000000-0000-4000-8000-000000000001',
          estado: 'EN_ATENCION',
          busqueda: 'Picarte',
        },
      }
    );

    await flushAsync();
    const llamadasIniciales = svcMock.listarIncidentesMapa.mock.calls.length;
    expect(llamadasIniciales).toBe(1);

    // Simular Limpiar Filtros (cambia delegacionId y filtros de incidentes en el mismo render)
    rerender({
      delegacionId: undefined,
      estado: undefined,
      busqueda: undefined,
    });

    await flushAsync();
    expect(svcMock.listarIncidentesMapa).toHaveBeenCalledTimes(llamadasIniciales + 1);
    unmount();
  });
});

