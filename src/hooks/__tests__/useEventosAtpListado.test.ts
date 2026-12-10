import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useEventosAtpListado } from '../useEventosAtpListado';
import * as eventosAtpService from '@/services/eventosAtpService';

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn(),
}));

const evento = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion: 'Sistema frontal con precipitaciones intensas.',
  tipoAmenaza: 'METEOROLOGICA' as const,
  nivelAlerta: 'AMARILLA' as const,
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO' as const,
  delegaciones: [],
  creadoPorId: '00000000-0000-4000-8000-000000000001',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  totalVinculados: 4,
};

function respuestaListado() {
  return {
    exito: true,
    eventos: [evento],
    meta: {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    },
    mensaje: 'ok',
  };
}

describe('useEventosAtpListado (H62)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/gestion/admin/eventos-atp');
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue(
      respuestaListado()
    );
  });

  it('inicializa filtros y paginación desde la URL y consulta la API', async () => {
    window.history.replaceState(
      null,
      '',
      '/gestion/admin/eventos-atp?estado=TODOS&tipoAmenaza=ROJA&fechaDesde=2026-05-01&fechaHasta=2026-05-31&busqueda=frontal&page=2&limit=20'
    );

    const { result } = renderHook(() => useEventosAtpListado());
    await waitFor(() =>
      expect(eventosAtpService.listarEventosAtp).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 2,
          limit: 20,
          estado: 'TODOS',
          busqueda: 'frontal',
          fechaDesde: expect.any(String),
          fechaHasta: expect.any(String),
        })
      )
    );

    await waitFor(() => expect(result.current.pagina).toBe(1));

    expect(result.current.eventos).toHaveLength(1);
    expect(result.current.meta.total).toBe(1);
  });

  it('sincroniza los filtros con la URL y reinicia la página', async () => {
    const { result } = renderHook(() => useEventosAtpListado());

    act(() => {
      result.current.actualizarFiltro('estado', 'FINALIZADO');
      result.current.actualizarFiltro('tipoAmenaza', 'INUNDACION');
      result.current.actualizarFiltro('busqueda', 'cauce');
    });

    await waitFor(() => {
      const params = new URLSearchParams(window.location.search);
      expect(params.get('estado')).toBe('FINALIZADO');
      expect(params.get('tipoAmenaza')).toBe('INUNDACION');
      expect(params.get('busqueda')).toBe('cauce');
      expect(params.get('page')).toBeNull();
    });
    expect(result.current.pagina).toBe(1);
  });

  it('limpiar filtros deja el estado en TODOS y elimina los criterios', async () => {
    const { result } = renderHook(() => useEventosAtpListado());

    act(() => {
      result.current.actualizarFiltro('tipoAmenaza', 'SISMICA');
      result.current.actualizarFiltro('fechaDesde', '2026-05-01');
    });

    act(() => {
      result.current.limpiarFiltros();
    });

    await waitFor(() => {
      const params = new URLSearchParams(window.location.search);
      expect(params.get('estado')).toBeNull();
      expect(params.get('tipoAmenaza')).toBeNull();
      expect(params.get('fechaDesde')).toBeNull();
    });
  });
});
