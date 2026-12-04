import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCuadrillas } from '../useCuadrillas';
import { cuadrillasService } from '@/services/cuadrillasService';

const socketListeners: Record<string, Array<(p: unknown) => void>> = {};

vi.mock('@/lib/socket/client', () => ({
  getSocket: vi.fn(() => ({
    connected: true,
    on: vi.fn((ev: string, cb: (p: unknown) => void) => {
      socketListeners[ev] = socketListeners[ev] || [];
      socketListeners[ev].push(cb);
    }),
    off: vi.fn(),
    emit: vi.fn(),
  })),
  suscribirSalasSocket: vi.fn(() => vi.fn()),
}));

vi.mock('@/services/cuadrillasService', () => ({
  cuadrillasService: {
    obtenerCuadrillas: vi.fn(),
  },
}));

describe('useCuadrillas — BUG-H40-WEB-05', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(socketListeners).forEach((k) => delete socketListeners[k]);
  });

  it('actualiza misionActiva.estado de DESPACHADA a EN_CURSO cuando cuadrilla:actualizada llega con EN_MISION', async () => {
    vi.mocked(cuadrillasService.obtenerCuadrillas).mockResolvedValueOnce({
      cuadrillas: [
        {
          id: 'cuad-1',
          nombre: 'Cuadrilla Vías y Canales 1',
          estado: 'EN_MISION',
          activo: true,
          delegacion: { id: 'del-1', nombre: 'Norte' },
          delegado: { id: 'u-1', nombre: 'Andrés Morales', email: 'andres@valdivia.cl' },
          integrantes: [],
          recursos: [],
          misionActiva: {
            id: 'mis-1',
            codigo: 'MIS-2026-0005',
            estado: 'DESPACHADA',
            incidenteId: 'inc-1',
            incidenteCodigo: 'INC-2026-0001',
          },
        } as unknown as cuadrillasService.CuadrillaItem,
      ],
      meta: { total: 1, pagina: 1, limite: 20, paginasTotales: 1 },
    });

    const { result } = renderHook(() =>
      useCuadrillas({ pagina: 1, limite: 20, busqueda: '', delegacionId: '', estado: '' })
    );

    await waitFor(() => {
      expect(result.current.cuadrillas).toHaveLength(1);
    });

    expect(result.current.cuadrillas[0].misionActiva?.estado).toBe('DESPACHADA');

    act(() => {
      socketListeners['cuadrilla:actualizada']?.forEach((cb) =>
        cb({
          id: 'cuad-1',
          nombre: 'Cuadrilla Vías y Canales 1',
          estado: 'EN_MISION',
        })
      );
    });

    expect(result.current.cuadrillas[0].estado).toBe('EN_MISION');
    expect(result.current.cuadrillas[0].misionActiva?.estado).toBe('EN_CURSO');
    expect(cuadrillasService.obtenerCuadrillas).toHaveBeenCalledTimes(1);
  });
});
