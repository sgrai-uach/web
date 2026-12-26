import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { EventosPrevencionFiltros } from '../EventosPrevencionFiltros';
import type { CatalogoItem } from '@/types/catalogos';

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

describe('EventosPrevencionFiltros (HU-76)', () => {
  const mockCuadrantes: CatalogoItem[] = [
    { id: 'del-1', codigo: 'NORTE', nombre: 'Norte' },
    { id: 'del-2', codigo: 'SUR', nombre: 'Sur' },
  ];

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

  it('debe renderizar inputs de búsqueda, selector de cuadrante, selector ATP y selector de estados', async () => {
    const { container } = await renderFiltros(
      <EventosPrevencionFiltros
        busqueda=""
        cuadrantes={mockCuadrantes}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );

    expect(container.firstChild).not.toHaveClass('undefined');
    expect(screen.getByPlaceholderText(/Buscar por código, sector o punto crítico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filtrar por cuadrante municipal/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filtrar por estado del evento preventivo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Evento ATP/i)).toBeInTheDocument();
  });

  it('debe disparar onBusquedaChange al escribir en el input', async () => {
    const onBusquedaChange = vi.fn();
    await renderFiltros(
      <EventosPrevencionFiltros
        busqueda="collico"
        cuadrantes={mockCuadrantes}
        onBusquedaChange={onBusquedaChange}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );

    const input = screen.getByPlaceholderText(/Buscar por código, sector o punto crítico/i);
    fireEvent.change(input, { target: { value: 'angachilla' } });

    expect(onBusquedaChange).toHaveBeenCalledWith('angachilla');
  });

  it('debe disparar onCuadranteChange al seleccionar un cuadrante', async () => {
    const onCuadranteChange = vi.fn();
    await renderFiltros(
      <EventosPrevencionFiltros
        busqueda=""
        cuadrantes={mockCuadrantes}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={onCuadranteChange}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );

    const select = screen.getByLabelText(/Filtrar por cuadrante municipal/i);
    fireEvent.change(select, { target: { value: 'del-2' } });

    expect(onCuadranteChange).toHaveBeenCalledWith('del-2');
  });

  it('debe disparar onEstadoChange con EN_EJECUCION al seleccionar En Ejecución', async () => {
    const onEstadoChange = vi.fn();
    await renderFiltros(
      <EventosPrevencionFiltros
        busqueda=""
        cuadrantes={mockCuadrantes}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={onEstadoChange}
        onLimpiar={vi.fn()}
      />
    );

    const select = screen.getByLabelText(/Filtrar por estado del evento preventivo/i);
    fireEvent.change(select, { target: { value: 'EN_EJECUCION' } });

    expect(onEstadoChange).toHaveBeenCalledWith('EN_EJECUCION');
  });

  it('debe mostrar botón y chips legibles de filtros activos (incluido Evento ATP)', async () => {
    const onLimpiar = vi.fn();
    const onEventoAtpChange = vi.fn();
    await renderFiltros(
      <EventosPrevencionFiltros
        busqueda="sumidero"
        cuadranteId="del-1"
        estado="EN_EJECUCION"
        eventoAtpId="50000000-0000-4000-8000-000000000001"
        cuadrantes={mockCuadrantes}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onEventoAtpChange={onEventoAtpChange}
        onLimpiar={onLimpiar}
        totalResultados={5}
      />
    );

    expect(screen.getByText(/Filtros activos:/i)).toBeInTheDocument();
    expect(screen.getByText(/Cuadrante: Norte/i)).toBeInTheDocument();
    expect(screen.getByText(/Estado: En Ejecución/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Evento ATP: ATP-2026-0001 · Sistema Frontal Mayo 2026/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/5 resultados encontrados/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Quitar filtro de evento ATP/i }));
    expect(onEventoAtpChange).toHaveBeenCalledWith(undefined);

    const btnLimpiar = screen.getByRole('button', { name: /Limpiar filtros/i });
    fireEvent.click(btnLimpiar);

    expect(onLimpiar).toHaveBeenCalled();
  });

  it('debe emitir onEventoAtpChange al seleccionar un Evento ATP activo', async () => {
    const onEventoAtpChange = vi.fn();
    await renderFiltros(
      <EventosPrevencionFiltros
        busqueda=""
        cuadrantes={mockCuadrantes}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onEventoAtpChange={onEventoAtpChange}
        onLimpiar={vi.fn()}
      />
    );

    const selectAtp = screen.getByLabelText(/Evento ATP/i);
    fireEvent.change(selectAtp, {
      target: { value: '50000000-0000-4000-8000-000000000001' },
    });

    expect(onEventoAtpChange).toHaveBeenCalledWith(
      '50000000-0000-4000-8000-000000000001'
    );
  });

  it('debe renderizar botón de nuevo evento preventivo cuando se pasa onCrearNuevo', async () => {
    const onCrearNuevo = vi.fn();
    await renderFiltros(
      <EventosPrevencionFiltros
        busqueda=""
        cuadrantes={mockCuadrantes}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
        onCrearNuevo={onCrearNuevo}
      />
    );

    const btnCrear = screen.getByRole('button', { name: /Nuevo Evento Preventivo/i });
    expect(btnCrear).toBeInTheDocument();
    fireEvent.click(btnCrear);
    expect(onCrearNuevo).toHaveBeenCalled();
  });

  it('debe renderizar botón Actualizar en headerActions cuando se pasa onRefrescar', () => {
    const onRefrescar = vi.fn();
    render(
      <EventosPrevencionFiltros
        busqueda=""
        cuadrantes={mockCuadrantes}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
        onRefrescar={onRefrescar}
      />
    );

    const btnActualizar = screen.getByRole('button', { name: /Actualizar/i });
    expect(btnActualizar).toBeInTheDocument();
    fireEvent.click(btnActualizar);
    expect(onRefrescar).toHaveBeenCalledTimes(1);
  });
});
