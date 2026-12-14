import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  FILTROS_SUPERVISOR_VACIOS,
  construirUrlSupervisorConFiltros,
  contarFiltrosSupervisorActivos,
  esRutaModuloSupervision,
  parsearFiltrosSupervisorDesdeSearchParams,
  serializarFiltrosSupervisorASearchParams,
  validarRangoFechasFiltrosSupervisor,
} from '@/types/supervisorFiltros';
import { useFiltrosSupervisor } from '../useFiltrosSupervisor';

const mockReplace = vi.fn();
let mockPathname = '/gestion/supervisor/misiones';
let mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

describe('Utilitarios URLSearchParams y hook useFiltrosSupervisor (H51)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    mockPathname = '/gestion/supervisor/misiones';
    mockSearchParams = new URLSearchParams();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('parsea filtros válidos desde URLSearchParams y sanea valores corruptos', () => {
    const sp = new URLSearchParams(
      'delegacionId=30000000-0000-4000-8000-000000000001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=50000000-0000-4000-8000-000000000001&busqueda=%20Picarte%20'
    );

    const parsed = parsearFiltrosSupervisorDesdeSearchParams(sp, {
      estadosPermitidos: ['PLANIFICADA', 'EN_CURSO', 'COMPLETADA'],
    });

    expect(parsed).toEqual({
      delegacionId: '30000000-0000-4000-8000-000000000001',
      estado: 'EN_CURSO',
      fechaDesde: '2026-10-01',
      fechaHasta: '2026-10-31',
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      busqueda: 'Picarte',
    });

    const corruptos = parsearFiltrosSupervisorDesdeSearchParams(
      'delegacionId=no-uuid&estado=INVALIDO&fechaDesde=2026-02-30&fechaHasta=xx&eventoAtpId=123',
      { estadosPermitidos: ['PLANIFICADA', 'EN_CURSO'] }
    );

    expect(corruptos).toEqual(FILTROS_SUPERVISOR_VACIOS);
  });

  it('serializa filtros preservando parámetros ajenos de la vista y reseteando page', () => {
    const params = serializarFiltrosSupervisorASearchParams(
      {
        delegacionId: '30000000-0000-4000-8000-000000000001',
        estado: 'EN_CURSO',
        fechaDesde: '2026-10-01',
        fechaHasta: '',
        eventoAtpId: '',
        busqueda: 'Canal',
      },
      'tipoMision=PREVENCION&page=4&limit=20',
      { reiniciarPagina: true }
    );

    expect(params.get('tipoMision')).toBe('PREVENCION');
    expect(params.get('limit')).toBe('20');
    expect(params.get('page')).toBeNull();
    expect(params.get('delegacionId')).toBe('30000000-0000-4000-8000-000000000001');
    expect(params.get('estado')).toBe('EN_CURSO');
    expect(params.get('fechaDesde')).toBe('2026-10-01');
    expect(params.get('fechaHasta')).toBeNull();
    expect(params.get('busqueda')).toBe('Canal');
  });

  it('valida rango de fechas (fechaDesde <= fechaHasta y máximo 366 días)', () => {
    expect(validarRangoFechasFiltrosSupervisor('2026-10-01', '2026-10-31')).toBeNull();
    expect(validarRangoFechasFiltrosSupervisor('2026-11-10', '2026-11-01')).toContain('posterior');
    expect(validarRangoFechasFiltrosSupervisor('2025-01-01', '2026-01-03')).toContain('366');
  });

  it('sincroniza cambios inmediatos, aplica debounce en búsqueda y limpia en un clic', () => {
    mockSearchParams = new URLSearchParams(
      'delegacionId=30000000-0000-4000-8000-000000000001&tipoMision=PREVENCION'
    );

    const { result } = renderHook(() =>
      useFiltrosSupervisor({
        vista: 'misiones',
        estadosPermitidos: ['PLANIFICADA', 'EN_CURSO', 'COMPLETADA'],
        debounceMs: 300,
        clavesExtrasAlLimpiar: ['tipoMision'],
      })
    );

    expect(result.current.filtros.delegacionId).toBe(
      '30000000-0000-4000-8000-000000000001'
    );
    expect(result.current.hayFiltrosActivos).toBe(true);

    act(() => {
      result.current.actualizarFiltro('estado', 'EN_CURSO');
    });

    expect(mockReplace).toHaveBeenCalledWith(
      '/gestion/supervisor/misiones?delegacionId=30000000-0000-4000-8000-000000000001&tipoMision=PREVENCION&estado=EN_CURSO',
      { scroll: false }
    );

    mockReplace.mockClear();

    act(() => {
      result.current.actualizarFiltro('busqueda', 'Picarte');
    });

    // Búsqueda inmediata en el input, aún no sincronizada a URL antes del debounce
    expect(result.current.filtros.busqueda).toBe('Picarte');
    expect(mockReplace).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(mockReplace.mock.calls[0]?.[0]).toContain('busqueda=Picarte');

    act(() => {
      result.current.limpiarFiltros();
    });

    expect(mockReplace).toHaveBeenLastCalledWith('/gestion/supervisor/misiones', {
      scroll: false,
    });
  });

  it('construye enlaces entre vistas de supervisión preservando filtros transversales y omitiendo estado', () => {
    const href = construirUrlSupervisorConFiltros(
      '/gestion/supervisor/incidentes',
      {
        delegacionId: '30000000-0000-4000-8000-000000000001',
        estado: 'EN_CURSO',
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-10-31',
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
        busqueda: 'Costanera',
      }
    );

    expect(href).toContain('/gestion/supervisor/incidentes?');
    expect(href).toContain('delegacionId=30000000-0000-4000-8000-000000000001');
    expect(href).toContain('fechaDesde=2026-10-01');
    expect(href).toContain('fechaHasta=2026-10-31');
    expect(href).toContain('eventoAtpId=50000000-0000-4000-8000-000000000001');
    expect(href).toContain('busqueda=Costanera');
    expect(href).not.toContain('estado=');
  });

  it('BUG-H51-WEB-05: no resucita borrador descartado al volver a URL anterior y valida rutas/conteo', () => {
    expect(esRutaModuloSupervision('/gestion/dashboard?tab=1')).toBe(true);
    expect(
      contarFiltrosSupervisorActivos(
        { ...FILTROS_SUPERVISOR_VACIOS, estado: 'EN_ATENCION' },
        { incluirEstado: false }
      )
    ).toBe(0);

    mockSearchParams = new URLSearchParams('busqueda=Inicial');
    const { result, rerender } = renderHook(() =>
      useFiltrosSupervisor({ vista: 'misiones', debounceMs: 300 })
    );

    act(() => {
      result.current.actualizarFiltro('busqueda', 'Descartado');
    });
    expect(result.current.filtros.busqueda).toBe('Descartado');

    act(() => {
      mockSearchParams = new URLSearchParams('busqueda=Otro');
      rerender();
    });
    expect(result.current.filtros.busqueda).toBe('Otro');

    act(() => {
      mockSearchParams = new URLSearchParams('busqueda=Inicial');
      rerender();
    });
    expect(result.current.filtros.busqueda).toBe('Inicial');
  });
});
