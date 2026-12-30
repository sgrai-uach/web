import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCuadrantesMapa } from '../useCuadrantesMapa';
import apiClient from '@/lib/api/client';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
  },
}));

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => ({
    on: vi.fn(),
    off: vi.fn(),
  }),
}));

describe('useCuadrantesMapa — ciclo de vida y desmontaje', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('no actualiza estado si la petición resuelve después de desmontar el hook', async () => {
    let resolver!: (value: {
      data: { data: unknown[] };
      response: { ok: boolean };
    }) => void;
    const promesaPendiente = new Promise<{
      data: { data: unknown[] };
      response: { ok: boolean };
    }>((resolve) => {
      resolver = resolve;
    });

    vi.mocked(apiClient.GET).mockReturnValueOnce(promesaPendiente as never);

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { result, unmount } = renderHook(() => useCuadrantesMapa());

    // Esperar el microtask del useEffect que dispara cargar()
    await act(async () => {
      await Promise.resolve();
    });

    unmount();

    await act(async () => {
      resolver({
        data: { data: [{ id: 'c1', codigo: 'C-01', nombre: 'Centro' }] },
        response: { ok: true },
      });
      await Promise.resolve();
    });

    expect(result.current.cuadrantes).toEqual([]);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});

