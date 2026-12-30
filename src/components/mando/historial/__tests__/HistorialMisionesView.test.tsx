import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistorialMisionesView } from '../HistorialMisionesView';
import * as useHistorialMisionesHook from '@/hooks/useHistorialMisiones';
import { FILTROS_HISTORIAL_MISIONES_DEFECTO } from '@/hooks/useHistorialMisiones';
import type { MisionItem } from '@/types/misiones';

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    cuadrantes: [
      { id: '30000000-0000-4000-8000-000000000001', codigo: 'NORTE', nombre: 'Cuadrante Norte' },
      { id: '30000000-0000-4000-8000-000000000002', codigo: 'SUR', nombre: 'Cuadrante Sur' },
    ],
  }),
}));

vi.mock('@/hooks/useHistorialMisiones', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/useHistorialMisiones')>(
    '@/hooks/useHistorialMisiones'
  );
  return {
    ...actual,
    useHistorialMisiones: vi.fn(),
  };
});

const misionFinalizada: MisionItem = {
  id: 'm1000000-0000-4000-8000-000000000024',
  codigo: 'MIS-2026-0024',
  titulo: 'Verificación: Inundación - INC-2026-0024',
  descripcion: 'Evaluar afectación en viviendas',
  tipoMision: 'VERIFICACION',
  estado: 'COMPLETADA',
  prioridad: 'ALTA',
  justificacionRechazo: null,
  incidenteId: 'a0000000-0000-4000-8000-000000000024',
  incidenteCodigo: 'INC-2026-0024',
  patrullaId: 'f1000000-0000-4000-8000-000000000024',
  patrullaNombre: 'Patrulla Alfa',
  fechaInicio: '2026-11-02T10:00:00.000Z',
  fechaCierre: '2026-11-02T12:30:00.000Z',
  evaluadorId: '00000000-0000-4000-8000-000000000004',
  evaluadorNombre: 'Carlos Gómez',
  creadoEn: '2026-11-02T09:00:00.000Z',
  actualizadoEn: '2026-11-02T12:30:00.000Z',
};

const metaBase = {
  total: 1,
  page: 1,
  limit: 10,
  totalPages: 1,
  hasNext: false,
  hasPrev: false,
};

function mockHook(overrides: Record<string, unknown> = {}) {
  vi.mocked(useHistorialMisionesHook.useHistorialMisiones).mockReturnValue({
    misiones: [misionFinalizada],
    meta: metaBase,
    cargando: false,
    error: null,
    esForbidden: false,
    filtros: { ...FILTROS_HISTORIAL_MISIONES_DEFECTO },
    setFiltros: vi.fn(),
    cambiarPagina: vi.fn(),
    cambiarLimite: vi.fn(),
    limpiarFiltros: vi.fn(),
    recargar: vi.fn(),
    hayFiltrosActivos: false,
    ...overrides,
  } as never);
}

describe('HistorialMisionesView (H24)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar las columnas exigidas y los datos de la misión finalizada', () => {
    mockHook();
    const onSelectMision = vi.fn();

    render(<HistorialMisionesView onSelectMision={onSelectMision} />);

    expect(
      screen.queryByRole('heading', { name: /Historial \/ Misiones Finalizadas/i })
    ).not.toBeInTheDocument();
    expect(screen.getByText('Código de misión')).toBeInTheDocument();
    expect(screen.getByText('Tipo de misión')).toBeInTheDocument();
    expect(screen.getByText('Incidente asociado')).toBeInTheDocument();
    expect(screen.getByText('Unidad ejecutora')).toBeInTheDocument();
    expect(screen.getByText('Fecha de inicio')).toBeInTheDocument();
    expect(screen.getByText('Fecha de cierre')).toBeInTheDocument();
    expect(screen.getByText('Funcionario evaluador')).toBeInTheDocument();

    expect(screen.getByText('MIS-2026-0024')).toBeInTheDocument();
    expect(screen.getByText('INC-2026-0024')).toBeInTheDocument();
    expect(screen.getByText(/Patrulla Alfa/)).toBeInTheDocument();
    expect(screen.getByText('Carlos Gómez')).toBeInTheDocument();
    expect(screen.getAllByText('Verificación en terreno').length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('button', {
        name: /Ver informe técnico final de la misión MIS-2026-0024/i,
      })
    );
    expect(onSelectMision).toHaveBeenCalledWith(misionFinalizada.id);
  });

  it('debe permitir filtrar por rango de fechas de cierre', () => {
    const setFiltros = vi.fn();
    mockHook({ setFiltros });

    render(<HistorialMisionesView onSelectMision={vi.fn()} />);
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    fireEvent.change(screen.getByLabelText(/Fecha de cierre desde/i), {
      target: { value: '2026-11-01' },
    });
    expect(setFiltros).toHaveBeenCalledWith({ fechaDesde: '2026-11-01', fechaHasta: '' });

    fireEvent.change(screen.getByLabelText(/Fecha de cierre hasta/i), {
      target: { value: '2026-11-30' },
    });
    expect(setFiltros).toHaveBeenCalledWith({ fechaDesde: '2026-11-01', fechaHasta: '2026-11-30' });
  });

  it('debe mostrar el estado vacío cuando no hay misiones finalizadas', () => {
    mockHook({ misiones: [], meta: { ...metaBase, total: 0 } });

    render(<HistorialMisionesView onSelectMision={vi.fn()} />);

    expect(screen.getByText('No se encontraron misiones finalizadas')).toBeInTheDocument();
    expect(
      screen.getByText(/Aún no se registran misiones en estado COMPLETADA/i)
    ).toBeInTheDocument();
  });

  it('debe mostrar acceso restringido cuando la API responde 403', () => {
    mockHook({ esForbidden: true, misiones: [], meta: { ...metaBase, total: 0 } });

    render(<HistorialMisionesView onSelectMision={vi.fn()} />);

    expect(screen.getByText('Acceso Restringido')).toBeInTheDocument();
    expect(screen.getByText(/misiones:leer/i)).toBeInTheDocument();
  });

  it('valida rango invertido en cliente, no consulta y oculta resultados previos', () => {
    const setFiltros = vi.fn();
    mockHook({ setFiltros, misiones: [misionFinalizada] });

    render(<HistorialMisionesView onSelectMision={vi.fn()} />);
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    fireEvent.change(screen.getByLabelText(/Fecha de cierre desde/i), {
      target: { value: '2026-12-10' },
    });
    setFiltros.mockClear();
    fireEvent.change(screen.getByLabelText(/Fecha de cierre hasta/i), {
      target: { value: '2026-12-01' },
    });

    expect(setFiltros).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/posterior/i);
    expect(screen.queryByText('MIS-2026-0024')).not.toBeInTheDocument();
  });

  it('muestra el mensaje detallado del backend y oculta tabla/paginación ante error', () => {
    mockHook({
      error: 'fechaDesde no puede ser posterior a fechaHasta.',
      misiones: [misionFinalizada],
    });

    render(<HistorialMisionesView onSelectMision={vi.fn()} />);

    expect(screen.getByText('fechaDesde no puede ser posterior a fechaHasta.')).toBeInTheDocument();
    expect(screen.queryByText('MIS-2026-0024')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('envía el filtro de cuadrante por UUID y muestra un único botón Actualizar', () => {
    const setFiltros = vi.fn();
    mockHook({ setFiltros });

    render(<HistorialMisionesView onSelectMision={vi.fn()} />);
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    fireEvent.change(screen.getByLabelText(/Cuadrante:/i), {
      target: { value: '30000000-0000-4000-8000-000000000002' },
    });
    expect(setFiltros).toHaveBeenCalledWith({
      cuadrante: 'TODAS',
      cuadranteId: '30000000-0000-4000-8000-000000000002',
    });
    expect(screen.getAllByRole('button', { name: /Actualizar/i })).toHaveLength(1);
  });
});
