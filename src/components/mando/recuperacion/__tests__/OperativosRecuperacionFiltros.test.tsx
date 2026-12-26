import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, fireEvent, within } from '@testing-library/react';
import { OperativosRecuperacionFiltros } from '../OperativosRecuperacionFiltros';
import { FILTROS_RECUPERACION_INICIALES } from '@/hooks/useOperativosRecuperacion';

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({
    exito: true,
    eventos: [
      {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
        nombre: 'Sistema Frontal Mayo 2026',
        descripcion: 'Sistema frontal con precipitaciones intensas.',
        tipoAmenaza: 'METEOROLOGICA',
        nivelAlerta: 'AMARILLA',
        fechaInicio: '2026-05-01T10:00:00.000Z',
        fechaTermino: '2026-05-03T18:00:00.000Z',
        estado: 'ACTIVO',
        cuadrantes: [],
        creadoPorId: '00000000-0000-4000-8000-000000000003',
        creadoEn: '2026-05-01T09:55:00.000Z',
        actualizadoEn: '2026-05-01T09:55:00.000Z',
        totalVinculados: 0,
      },
    ],
    mensaje: 'ok',
  }),
}));

const mockCuadrantes = [
  { id: '30000000-0000-4000-8000-000000000001', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
];

describe('OperativosRecuperacionFiltros (HU-73)', () => {
  const renderFiltros = async (ui: React.ReactElement) => {
    const result = render(ui);
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    return result;
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar ActiveFilterChips legibles para filtros activos (incluido Evento ATP) y permitir remover uno individualmente', async () => {
    const onFiltrosChange = vi.fn();
    const onLimpiarFiltros = vi.fn();

    await renderFiltros(
      <OperativosRecuperacionFiltros
        filtros={{
          ...FILTROS_RECUPERACION_INICIALES,
          estado: 'EN_EJECUCION',
          cuadranteId: '30000000-0000-4000-8000-000000000001',
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
        }}
        cuadrantes={mockCuadrantes}
        onFiltrosChange={onFiltrosChange}
        onLimpiarFiltros={onLimpiarFiltros}
      />
    );

    expect(screen.getByTestId('active-filter-chips')).toBeInTheDocument();
    expect(screen.getByText(/Estado: En Ejecución/i)).toBeInTheDocument();
    expect(screen.getByText(/Cuadrante: Cuadrante Norte/i)).toBeInTheDocument();
    expect(
      within(screen.getByTestId('active-filter-chips')).getByText(
        /ATP-2026-0001 · Sistema Frontal Mayo 2026/i
      )
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Quitar filtro de estado/i }));
    expect(onFiltrosChange).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Limpiar filtros/i }));
    expect(onLimpiarFiltros).toHaveBeenCalledTimes(1);
  });

  it('debe emitir eventoAtpId al seleccionar un Evento ATP activo en el filtro', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <OperativosRecuperacionFiltros
        filtros={FILTROS_RECUPERACION_INICIALES}
        cuadrantes={mockCuadrantes}
        onFiltrosChange={onFiltrosChange}
        onLimpiarFiltros={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Evento ATP/i), {
      target: { value: '50000000-0000-4000-8000-000000000001' },
    });

    expect(onFiltrosChange).toHaveBeenCalledTimes(1);
  });

  it('debe aplicar atributos min y max en los selectores de fecha', async () => {
    await renderFiltros(
      <OperativosRecuperacionFiltros
        filtros={{
          ...FILTROS_RECUPERACION_INICIALES,
          fechaDesde: '2026-11-10',
          fechaHasta: '2026-11-24',
        }}
        cuadrantes={mockCuadrantes}
        onFiltrosChange={vi.fn()}
        onLimpiarFiltros={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Desde')).toHaveAttribute('max', '2026-11-24');
    expect(screen.getByLabelText('Hasta')).toHaveAttribute('min', '2026-11-10');
  });

  it('debe renderizar botones Actualizar y Nuevo Operativo de Recuperación en headerActions aun colapsado', () => {
    const onRefrescar = vi.fn();
    const onCrearNuevo = vi.fn();

    render(
      <OperativosRecuperacionFiltros
        filtros={FILTROS_RECUPERACION_INICIALES}
        cuadrantes={mockCuadrantes}
        onFiltrosChange={vi.fn()}
        onLimpiarFiltros={vi.fn()}
        onRefrescar={onRefrescar}
        onCrearNuevo={onCrearNuevo}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Actualizar/i }));
    expect(onRefrescar).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Nuevo Operativo de Recuperación/i }));
    expect(onCrearNuevo).toHaveBeenCalledTimes(1);
  });
});
