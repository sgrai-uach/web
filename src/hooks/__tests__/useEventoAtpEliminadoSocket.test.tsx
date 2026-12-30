import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useEventoAtpEliminadoSocket } from '../useEventoAtpEliminadoSocket';
import { getSocket } from '@/lib/socket/client';

vi.mock('@/lib/socket/client', () => {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
  const mockSocket = {
    connected: false,
    connect: vi.fn(() => {
      mockSocket.connected = true;
    }),
    emit: vi.fn(),
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      listeners[event] = listeners[event] ?? [];
      listeners[event].push(handler);
      return mockSocket;
    }),
    off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      listeners[event] = (listeners[event] ?? []).filter(
        (item) => item !== handler
      );
      return mockSocket;
    }),
    _trigger: (event: string, payload?: unknown) => {
      (listeners[event] ?? []).forEach((handler) => handler(payload));
    },
    _clear: () => {
      Object.keys(listeners).forEach((key) => delete listeners[key]);
    },
  };
  return { getSocket: () => mockSocket };
});

const payload = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  activo: false as const,
  eliminadoPorId: '00000000-0000-4000-8000-000000000001',
  eliminadoEn: '2026-12-04T15:30:00.000Z',
};

describe('useEventoAtpEliminadoSocket (H63)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const socket = getSocket() as unknown as {
      connected: boolean;
      _clear: () => void;
    };
    socket.connected = false;
    socket._clear();
  });

  it('se suscribe a admin, encargado y mapa y entrega el payload al callback', () => {
    const onEliminado = vi.fn();

    renderHook(() =>
      useEventoAtpEliminadoSocket({ enabled: true, onEliminado })
    );

    const socket = getSocket() as unknown as {
      emit: ReturnType<typeof vi.fn>;
      _trigger: (event: string, payload?: unknown) => void;
    };

    expect(socket.emit).toHaveBeenCalledWith('join', 'admin');
    expect(socket.emit).toHaveBeenCalledWith('join', 'encargado');
    expect(socket.emit).toHaveBeenCalledWith('join', 'mapa');

    act(() => {
      socket._trigger('evento_atp:eliminado', payload);
    });

    expect(onEliminado).toHaveBeenCalledWith(payload);
  });

  it('no se suscribe cuando está deshabilitado', () => {
    const onEliminado = vi.fn();

    renderHook(() =>
      useEventoAtpEliminadoSocket({ enabled: false, onEliminado })
    );

    const socket = getSocket() as unknown as {
      emit: ReturnType<typeof vi.fn>;
    };

    expect(socket.emit).not.toHaveBeenCalled();
  });
});
