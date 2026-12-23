import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CuadrillasFiltros from '../CuadrillasFiltros';
import type { CuadranteResumen } from '@/types/cuadrilla';

describe('CuadrillasFiltros (H80)', () => {
  const cuadrantesMock: CuadranteResumen[] = [
    { id: 'del-1', nombre: 'Cuadrante Norte' },
    { id: 'del-2', nombre: 'Cuadrante Calle Calle' },
  ];

  it('caso 1: debe renderizar campo de búsqueda, select de cuadrante y select de estado', () => {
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

    expect(screen.getByPlaceholderText('Buscar por cuadrilla o delegado...')).toBeDefined();
    expect(screen.getByLabelText('Filtrar por cuadrante municipal')).toBeDefined();
    expect(screen.getByLabelText('Filtrar por estado operativo')).toBeDefined();
    expect(screen.getByText('Todos los cuadrantes')).toBeDefined();
    expect(screen.getByText('Cuadrante Norte')).toBeDefined();
    expect(screen.getByText('Cuadrante Calle Calle')).toBeDefined();
    expect(screen.getByText('Solo Activas')).toBeDefined();
    expect(screen.getByText('Inactivas (Dadas de baja)')).toBeDefined();
    expect(screen.getByText('Todas las cuadrillas')).toBeDefined();
  });

  it('caso 2: al escribir en búsqueda, llama onBusquedaChange con el valor correcto', () => {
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

    expect(onBusquedaChange).toHaveBeenCalledWith('Vías');
  });

  it('caso 3: botón "Limpiar filtros" solo visible cuando hay filtros activos', () => {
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

    expect(screen.queryByText('Limpiar filtros')).toBeNull();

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
    expect(screen.getByText('Limpiar filtros')).toBeDefined();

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
    expect(screen.getByText('Limpiar filtros')).toBeDefined();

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
    expect(screen.getByText('Limpiar filtros')).toBeDefined();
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

    const botonLimpiar = screen.getByText('Limpiar filtros');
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

    const selectCuadrante = screen.getByLabelText('Filtrar por cuadrante municipal');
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
    fireEvent.change(screen.getByLabelText('Filtrar por cuadrante municipal'), { target: { value: '' } });
    expect(onCuadranteChange).toHaveBeenCalledWith(undefined);
  });
});

