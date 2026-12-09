import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useEventoAtpActualizadoSocket } from '../useEventoAtpActualizadoSocket';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';

vi.mock('@/lib/socket/client', () => ({
  getSocket: vi.fn(),
}));

vi.mock('@/lib/socket/roomManager', () => ({
  suscribirSalasSocket: vi.fn(() => vi.fn()),
}));

describe('useEventoAtpActualizadoSocket (H64)', () => {
  const on = vi.fn();
  const off = vi.fn();
  const connect = vi.fn();
  const desuscribir = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getSocket).mockReturnValue({
      connected: true,
      connect,
      on,
      off,
    } as never);
    vi.mocked(suscribirSalasSocket).mockReturnValue(desuscribir);
  });

  it('se suscribe a las salas y procesa evento_atp:actualizado', () => {
    const callback = vi.fn();

    const { unmount } = renderHook(() =>
      useEventoAtpActualizadoSocket({
        enabled: true,
        onActualizado: callback,
      })
    );

    expect(suscribirSalasSocket).toHaveBeenCalledWith(
      expect.anything(),
      expect.arrayContaining([
        expect.objectContaining({ sala: 'admin' }),
        expect.objectContaining({ sala: 'encargado' }),
        expect.objectContaining({ sala: 'supervisor' }),
        expect.objectContaining({ sala: 'mapa' }),
      ])
    );
    expect(on).toHaveBeenCalledWith('evento_atp:actualizado', expect.any(Function));

    const handler = on.mock.calls.find(
      (call) => call[0] === 'evento_atp:actualizado'
    )?.[1] as (payload: unknown) => void;
    handler({ id: 'evento-1', estado: 'FINALIZADO' });

    expect(callback).toHaveBeenCalledWith({
      id: 'evento-1',
      estado: 'FINALIZADO',
    });

    unmount();
    expect(off).toHaveBeenCalledWith('evento_atp:actualizado', expect.any(Function));
    expect(desuscribir).toHaveBeenCalled();
  });

  it('no se suscribe si está deshabilitado', () => {
    renderHook(() =>
      useEventoAtpActualizadoSocket({
        enabled: false,
        onActualizado: vi.fn(),
      })
    );

    expect(getSocket).not.toHaveBeenCalled();
  });
});
