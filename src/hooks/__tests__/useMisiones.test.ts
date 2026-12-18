import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useMisiones } from '../useMisiones';
import { FILTROS_HISTORIAL_MISIONES_DEFECTO } from '../useHistorialMisiones';
import { misionesService } from '@/services/misionesService';
import { getSocket } from '@/lib/socket/client';

vi.mock('@/services/misionesService', () => ({
  misionesService: {
    listar: vi.fn(),
  },
}));

vi.mock('@/lib/socket/client', () => {
  const listeners: Record<string, ((data: unknown) => void)[]> = {};
  const mockSocket = {
    connected: true,
    connect: vi.fn(),
    emit: vi.fn(),
    on: vi.fn((event: string, cb: (data: unknown) => void) => {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(cb);
    }),
    off: vi.fn((event: string, cb: (data: unknown) => void) => {
      if (!listeners[event]) return;
      listeners[event] = listeners[event].filter((c) => c !== cb);
    }),
    _trigger: (event: string, data: unknown) => {
      if (listeners[event]) {
        listeners[event].forEach((cb) => cb(data));
      }
    },
    _clear: () => {
      Object.keys(listeners).forEach((k) => delete listeners[k]);
    },
  };
  return {
    getSocket: () => mockSocket,
  };
});

describe('useMisiones hook (H68)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getSocket() as unknown as { _clear: () => void })._clear();
  });

  it('actualiza estado a COMPLETADA y fechaCierre en vivo al recibir mision:actualizada', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [
        {
          id: 'mis-cuad-68',
          codigo: 'MIS-2026-0068',
          titulo: 'Atención de cuadrilla',
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'EN_CURSO',
          prioridad: 'ALTA',
          creadoEn: '2026-11-18T10:00:00Z',
        },
      ],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useMisiones());

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    expect(result.current.misiones[0].estado).toBe('EN_CURSO');

    const socket = getSocket() as unknown as { _trigger: (ev: string, data: unknown) => void };
    act(() => {
      socket._trigger('mision:actualizada', {
        id: 'mis-cuad-68',
        estado: 'COMPLETADA',
        fechaCierre: '2026-11-18T18:30:00Z',
      });
    });

    expect(result.current.misiones[0].estado).toBe('COMPLETADA');
    expect(result.current.misiones[0].fechaCierre).toBe('2026-11-18T18:30:00Z');
  });

  it('H60: propaga el filtro eventoAtpId y recarga ante evento_atp:vinculado', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useMisiones());

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    act(() => {
      result.current.setFiltros({ eventoAtpId });
    });

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({ eventoAtpId, page: 1 }),
        expect.any(String)
      );
    });

    const llamadasAntesSocket = vi.mocked(misionesService.listar).mock.calls.length;
    const socket = getSocket() as unknown as {
      _trigger: (ev: string, data: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:vinculado', { eventoAtpId });
    });

    await waitFor(() => {
      expect(vi.mocked(misionesService.listar).mock.calls.length).toBeGreaterThan(
        llamadasAntesSocket
      );
    });
  });

  it('H63: limpia el filtro eventoAtpId cuando el Evento ATP filtrado es eliminado', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useMisiones());

    await waitFor(() => expect(result.current.cargando).toBe(false));

    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    act(() => {
      result.current.setFiltros({ eventoAtpId });
    });

    await waitFor(() => {
      expect(result.current.filtros.eventoAtpId).toBe(eventoAtpId);
    });

    const socket = getSocket() as unknown as {
      _trigger: (ev: string, data: unknown) => void;
    };

    act(() => {
      socket._trigger('evento_atp:eliminado', { id: eventoAtpId });
    });

    await waitFor(() => {
      expect(result.current.filtros.eventoAtpId).toBeUndefined();
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.not.objectContaining({ eventoAtpId }),
        expect.any(String)
      );
    });
  });

  it('BUG-H48-WEB-01: mantiene cargando=true en transición enabled: false -> true y limpia misiones ante error', async () => {
    let resolverFetch!: (v: Awaited<ReturnType<typeof misionesService.listar>>) => void;
    vi.mocked(misionesService.listar).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolverFetch = resolve;
        })
    );

    const { result, rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) => useMisiones('sup-1', enabled),
      { initialProps: { enabled: false } }
    );

    expect(result.current.cargando).toBe(false);

    rerender({ enabled: true });
    expect(result.current.cargando).toBe(true);

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      resolverFetch({
        exito: true,
        data: [
          {
            id: 'm-ok',
            codigo: 'MIS-1',
            titulo: 'Misión 1',
            tipoMision: 'VERIFICACION',
            estado: 'EN_CURSO',
            prioridad: 'ALTA',
            creadoEn: '2026-12-01T10:00:00Z',
          },
        ],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
        mensaje: 'OK',
      });
    });

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });
    expect(result.current.misiones).toHaveLength(1);

    vi.mocked(misionesService.listar).mockResolvedValueOnce({
      exito: false,
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'Error 500 al consultar misiones.',
      codigoError: 500,
    });

    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.error).toContain('500');
    expect(result.current.misiones).toEqual([]);
  });

  it('BUG-H48-WEB-04: suscribe solo sala supervisor cuando se especifica, consolida ráfagas y actualiza fechaInicio en vivo', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [
        {
          id: 'm-live-1',
          codigo: 'MIS-2026-0077',
          titulo: 'Verificación',
          tipoMision: 'VERIFICACION',
          estado: 'DESPACHADA',
          prioridad: 'ALTA',
          fechaInicio: null,
          creadoEn: '2026-12-01T10:00:00Z',
        },
      ],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    const { result } = renderHook(() =>
      useMisiones('sup-1', true, { initialLimit: 20, rooms: ['supervisor'] })
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    const socket = getSocket() as unknown as {
      emit: ReturnType<typeof vi.fn>;
      _trigger: (ev: string, data: unknown) => void;
    };

    const salasJoin = socket.emit.mock.calls.map((c: unknown[]) => c[1]);
    expect(salasJoin).toContain('supervisor');
    expect(salasJoin).not.toContain('encargado');
    expect(salasJoin).not.toContain('sala:encargados');

    // Sincronización en vivo de fechaInicio
    act(() => {
      socket._trigger('mision:actualizada', {
        id: 'm-live-1',
        estado: 'EN_CURSO',
        fechaInicio: '2026-12-01T10:15:00.000Z',
      });
    });

    expect(result.current.misiones[0].estado).toBe('EN_CURSO');
    expect(result.current.misiones[0].fechaInicio).toBe('2026-12-01T10:15:00.000Z');

    // Ráfaga de 3 eventos mision:asignada consolida en 1 recarga HTTP mediante debounce
    const llamadasAntes = vi.mocked(misionesService.listar).mock.calls.length;
    act(() => {
      socket._trigger('mision:asignada', { id: 'm-a' });
      socket._trigger('mision:asignada', { id: 'm-b' });
      socket._trigger('mision:asignada', { id: 'm-c' });
    });

    await waitFor(
      () => {
        expect(vi.mocked(misionesService.listar).mock.calls.length).toBe(llamadasAntes + 1);
      },
      { timeout: 1500 }
    );
  });

  it('BUG-H51-WEB-02: cambiarPagina(1) en página 1 no muta referencia ni dispara nueva petición', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    const { result } = renderHook(() => useMisiones());

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    const llamadasIniciales = vi.mocked(misionesService.listar).mock.calls.length;
    const refAntes = result.current.filtros;

    act(() => {
      result.current.cambiarPagina(1);
    });

    expect(result.current.filtros).toBe(refAntes);
    expect(vi.mocked(misionesService.listar).mock.calls.length).toBe(llamadasIniciales);
  });

  it('H24: aplica filtros iniciales de historial con firma UseMisionesOptions y los restaura al limpiar', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    const { result } = renderHook(() =>
      useMisiones(undefined, true, {
        initialLimit: FILTROS_HISTORIAL_MISIONES_DEFECTO.limit,
        filtrosIniciales: FILTROS_HISTORIAL_MISIONES_DEFECTO,
      })
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(misionesService.listar).toHaveBeenCalledWith(
      expect.objectContaining({
        estado: 'COMPLETADA',
        ordenarPor: 'fechaCierre',
        orden: 'desc',
        page: 1,
      }),
      expect.any(String)
    );

    act(() => {
      result.current.setFiltros({ fechaDesde: '2026-11-01', fechaHasta: '2026-11-30' });
    });
    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          estado: 'COMPLETADA',
          fechaDesde: '2026-11-01',
          fechaHasta: '2026-11-30',
          page: 1,
        }),
        expect.any(String)
      );
    });

    act(() => result.current.limpiarFiltros());
    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          estado: 'COMPLETADA',
          fechaDesde: '',
          fechaHasta: '',
          page: 1,
        }),
        expect.any(String)
      );
    });
  });

  it('H24: expone esForbidden y limpia resultados cuando el listado responde 403', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: false,
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'No tienes permisos suficientes para listar misiones operativas.',
      codigoError: 403,
    });

    const { result } = renderHook(() =>
      useMisiones(undefined, true, {
        filtrosIniciales: FILTROS_HISTORIAL_MISIONES_DEFECTO,
      })
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.esForbidden).toBe(true);
    expect(result.current.misiones).toEqual([]);
    expect(result.current.error).toContain('permisos');
  });
});
