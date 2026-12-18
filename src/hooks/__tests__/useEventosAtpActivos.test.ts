import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useEventosAtpActivos } from '../useEventosAtpActivos';
import * as eventosAtpService from '@/services/eventosAtpService';
import { getSocket } from '@/lib/socket/client';

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn(),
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
      (listeners[event] ?? []).forEach((cb) => cb(data));
    },
    _clear: () => {
      Object.keys(listeners).forEach((k) => delete listeners[k]);
    },
  };
  return { getSocket: () => mockSocket };
});

const eventoAtp = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion: 'Sistema frontal.',
  tipoAmenaza: 'METEOROLOGICA' as const,
  nivelAlerta: 'AMARILLA' as const,
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO' as const,
  delegaciones: [],
  creadoPorId: '00000000-0000-4000-8000-000000000003',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  totalVinculados: 1,
};

describe('useEventosAtpActivos (H63)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getSocket() as unknown as { _clear: () => void })._clear();
    vi.mocked(eventosAtpService.listarEventosAtp).mockResolvedValue({
      exito: true,
      eventos: [eventoAtp],
      meta: {
        total: 1,
        page: 1,
        limit: 100,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });
  });

  /**
   * Simula la respuesta de la API luego de la baja: el Evento ATP ya no forma
   * parte del catálogo vigente.
   */
  function simularCatalogoSinEventoAtp() {
    vi.mocked(eventosAtpService.listarEventosAtp).mockResolvedValue({
      exito: true,
      eventos: [],
      meta: {
        total: 0,
        page: 1,
        limit: 100,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });
  }

  it('carga el catálogo de Eventos ATP vigentes', async () => {
    const { result } = renderHook(() => useEventosAtpActivos());

    await waitFor(() => {
      expect(result.current.eventos).toHaveLength(1);
    });

    expect(eventosAtpService.listarEventosAtp).toHaveBeenCalledWith({
      estado: 'ACTIVO',
      limit: 100,
    });
  });

  it('BUG-H63-WEB-03: retira de inmediato el Evento ATP eliminado en vivo', async () => {
    const onEliminado = vi.fn();
    const { result } = renderHook(() =>
      useEventosAtpActivos({ onEliminado })
    );

    await waitFor(() => {
      expect(result.current.eventos).toHaveLength(1);
    });

    const socket = getSocket() as unknown as {
      _trigger: (event: string, data: unknown) => void;
    };

    simularCatalogoSinEventoAtp();

    await act(async () => {
      socket._trigger('evento_atp:eliminado', {
        id: eventoAtp.id,
        codigo: eventoAtp.codigo,
        nombre: eventoAtp.nombre,
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000001',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.eventos).toHaveLength(0);
    });
    expect(onEliminado).toHaveBeenCalledWith(
      expect.objectContaining({ id: eventoAtp.id })
    );
  });

  it('BUG-H63-WEB-03: recarga el catálogo cuando se crea un Evento ATP', async () => {
    const { result } = renderHook(() => useEventosAtpActivos());

    await waitFor(() => {
      expect(result.current.eventos).toHaveLength(1);
    });

    const llamadasIniciales = vi.mocked(eventosAtpService.listarEventosAtp).mock
      .calls.length;

    const socket = getSocket() as unknown as {
      _trigger: (event: string, data: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:creado', { id: 'otro' });
    });

    await waitFor(() => {
      expect(
        vi.mocked(eventosAtpService.listarEventosAtp).mock.calls.length
      ).toBeGreaterThan(llamadasIniciales);
    });
  });

  it('H64: recarga el catálogo cuando se actualiza un Evento ATP', async () => {
    const { result } = renderHook(() => useEventosAtpActivos());

    await waitFor(() => {
      expect(result.current.eventos).toHaveLength(1);
    });

    const llamadasIniciales = vi.mocked(eventosAtpService.listarEventosAtp).mock
      .calls.length;

    const socket = getSocket() as unknown as {
      _trigger: (event: string, data: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:actualizado', {
        id: eventoAtp.id,
        estado: 'FINALIZADO',
      });
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        vi.mocked(eventosAtpService.listarEventosAtp).mock.calls.length
      ).toBeGreaterThan(llamadasIniciales);
    });
  });
});
