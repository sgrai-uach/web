import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import CuadrillasFiltros from '../CuadrillasFiltros';
import type { CuadranteResumen } from '@/types/cuadrilla';

describe('CuadrillasFiltros (H80)', () => {
  const cuadrantesMock: CuadranteResumen[] = [
    { id: 'del-1', nombre: 'Cuadrante Norte' },
    { id: 'del-2', nombre: 'Cuadrante Calle Calle' },
  ];

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('caso 1: debe renderizar campo de búsqueda, select de cuadrante y select de estado estandarizados', () => {
    render(
      <CuadrillasFiltros
        busqueda=""
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    expect(screen.getByText('Filtros de Cuadrillas')).toBeDefined();
    expect(screen.getByLabelText('Buscar por cuadrilla o delegado:')).toBeDefined();
    expect(screen.getByPlaceholderText('Buscar por cuadrilla o delegado...')).toBeDefined();
    expect(screen.getByLabelText('Cuadrante Base:')).toBeDefined();
    expect(screen.getByLabelText('Estado Operativo:')).toBeDefined();
    expect(screen.getAllByText('Todos los cuadrantes').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Cuadrante Norte')).toBeDefined();
    expect(screen.getByText('Cuadrante Calle Calle')).toBeDefined();
    expect(screen.getAllByText('Solo Activas').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Inactivas (Dadas de baja)')).toBeDefined();
    expect(screen.getByText('Todas las cuadrillas')).toBeDefined();
  });

  it('caso 2: al escribir en búsqueda, llama onBusquedaChange con debounce de 300ms', () => {
    const onBusquedaChange = vi.fn();
    render(
      <CuadrillasFiltros
        busqueda=""
        cuadrantes={cuadrantesMock}
        onBusquedaChange={onBusquedaChange}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    const input = screen.getByPlaceholderText('Buscar por cuadrilla o delegado...');
    fireEvent.change(input, { target: { value: 'Vías' } });

    expect(onBusquedaChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(onBusquedaChange).toHaveBeenCalledWith('Vías');
  });

  it('caso 3: chips activos y botón "Limpiar filtros" solo visibles cuando hay filtros activos', () => {
    const { rerender } = render(
      <CuadrillasFiltros
        busqueda=""
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    expect(screen.queryByTestId('active-filter-chips')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).toBeNull();

    // Con búsqueda activa
    rerender(
      <CuadrillasFiltros
        busqueda="Despeje"
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    expect(screen.getByTestId('active-filter-chips')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeDefined();

    // Con cuadrante seleccionado
    rerender(
      <CuadrillasFiltros
        busqueda=""
        cuadranteId="del-1"
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    expect(screen.getByText('Cuadrante: Cuadrante Norte')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeDefined();

    // Con estado seleccionado
    rerender(
      <CuadrillasFiltros
        busqueda=""
        estado="DISPONIBLE"
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    expect(screen.getByText('Estado: Disponibles')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeDefined();
  });

  it('caso 4: clic en "Limpiar filtros" invoca onLimpiar', () => {
    const onLimpiar = vi.fn();
    render(
      <CuadrillasFiltros
        busqueda="Texto activo"
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={vi.fn()}
        onEstadoChange={vi.fn()}
        onLimpiar={onLimpiar}
      />
    );

    const botonLimpiar = screen.getByRole('button', { name: 'Limpiar filtros' });
    fireEvent.click(botonLimpiar);

    expect(onLimpiar).toHaveBeenCalledTimes(1);
  });

  it('caso 5: cambiar cuadrante invoca onCuadranteChange con el id seleccionado o undefined', () => {
    const onCuadranteChange = vi.fn();
    const { rerender } = render(
      <CuadrillasFiltros
        busqueda=""
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={onCuadranteChange}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    const selectCuadrante = screen.getByLabelText('Cuadrante Base:');
    fireEvent.change(selectCuadrante, { target: { value: 'del-2' } });

    expect(onCuadranteChange).toHaveBeenCalledWith('del-2');

    // Cambiar a "Todos los cuadrantes" (value = "")
    rerender(
      <CuadrillasFiltros
        busqueda=""
        cuadranteId="del-2"
        cuadrantes={cuadrantesMock}
        onBusquedaChange={vi.fn()}
        onCuadranteChange={onCuadranteChange}
        onEstadoChange={vi.fn()}
        onLimpiar={vi.fn()}
      />
    );
    fireEvent.change(screen.getByLabelText('Cuadrante Base:'), { target: { value: '' } });
    expect(onCuadranteChange).toHaveBeenCalledWith(undefined);
  });

  it('caso 6: permite eliminar cada chip individualmente', () => {
    const onBusquedaChange = vi.fn();
    const onCuadranteChange = vi.fn();
    const onEstadoChange = vi.fn();

    render(
      <CuadrillasFiltros
        busqueda="Vías"
        cuadranteId="del-1"
        estado="EN_MISION"
        cuadrantes={cuadrantesMock}
        onBusquedaChange={onBusquedaChange}
        onCuadranteChange={onCuadranteChange}
        onEstadoChange={onEstadoChange}
        onLimpiar={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Quitar filtro de búsqueda' }));
    expect(onBusquedaChange).toHaveBeenCalledWith('');

    fireEvent.click(screen.getByRole('button', { name: 'Quitar filtro de cuadrante' }));
    expect(onCuadranteChange).toHaveBeenCalledWith(undefined);

    fireEvent.click(screen.getByRole('button', { name: 'Quitar filtro de estado' }));
    expect(onEstadoChange).toHaveBeenCalledWith(undefined);
  });
});
