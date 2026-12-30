import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import AvisosFiltros from '../AvisosFiltros';
import AvisosTableEmpty from '../table/AvisosTableEmpty';

describe('AvisosFiltros Component', () => {
  const defaultProps = {
    busqueda: '',
    onBusquedaChange: vi.fn(),
    filtroOrigen: 'TODOS' as const,
    onFiltroOrigenChange: vi.fn(),
    filtroSemaforo: 'TODOS' as const,
    onFiltroSemaforoChange: vi.fn(),
    filtroCuadrante: 'TODAS' as const,
    onFiltroCuadranteChange: vi.fn(),
    filtroEstado: 'TODOS' as const,
    onFiltroEstadoChange: vi.fn(),
    hayFiltrosActivos: false,
    onLimpiarFiltros: vi.fn(),
    onRefrescar: vi.fn(),
    cargando: false,
  };

  it('debe iniciar sin filtros de estado activos cuando está en TODOS', () => {
    render(<AvisosFiltros {...defaultProps} filtroEstado="TODOS" hayFiltrosActivos={false} />);
    expect(screen.queryByTestId('indicador-filtros-activos')).not.toBeInTheDocument();
  });

  it('debe mostrar chip "Estado: Reportado" cuando el usuario selecciona PENDIENTE', () => {
    const onFiltroEstadoChange = vi.fn();
    render(
      <AvisosFiltros
        {...defaultProps}
        filtroEstado="PENDIENTE"
        hayFiltrosActivos={true}
        onFiltroEstadoChange={onFiltroEstadoChange}
      />
    );

    expect(screen.getByTestId('indicador-filtros-activos')).toBeInTheDocument();
    expect(screen.getByText(/Estado: Reportado/i)).toBeInTheDocument();

    const btnQuitar = screen.getByTitle(/Quitar filtro de estado/i);
    fireEvent.click(btnQuitar);
    expect(onFiltroEstadoChange).toHaveBeenCalledWith('TODOS');
  });

  it('debe renderizar el selector de Cuadrante con las opciones requeridas (Norte, Sur, Costa, Calle Calle)', () => {
    render(<AvisosFiltros {...defaultProps} />);
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    const selectCuadrante = screen.getByLabelText(/Cuadrante/i);
    expect(selectCuadrante).toBeInTheDocument();

    const options = Array.from((selectCuadrante as HTMLSelectElement).options).map(
      (opt) => opt.value
    );
    expect(options).toContain('TODAS');
    expect(options).toContain('Cuadrante Norte');
    expect(options).toContain('Cuadrante Sur');
    expect(options).toContain('Cuadrante Costa');
    expect(options).toContain('Cuadrante Calle Calle');
  });

  it('debe renderizar el selector de Estado con las opciones requeridas (Pendiente, Verificado, Rechazado)', () => {
    render(<AvisosFiltros {...defaultProps} />);
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    const selectEstado = screen.getByLabelText(/Estado/i);
    expect(selectEstado).toBeInTheDocument();

    const options = Array.from((selectEstado as HTMLSelectElement).options).map(
      (opt) => opt.value
    );
    expect(options).toContain('TODOS');
    expect(options).toContain('PENDIENTE');
    expect(options).toContain('VERIFICADO');
    expect(options).toContain('RECHAZADO');
  });

  it('debe invocar onFiltroCuadranteChange cuando el usuario selecciona un cuadrante', () => {
    const onFiltroCuadranteChange = vi.fn();
    render(
      <AvisosFiltros
        {...defaultProps}
        onFiltroCuadranteChange={onFiltroCuadranteChange}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    const select = screen.getByLabelText(/Cuadrante/i);
    fireEvent.change(select, { target: { value: 'Cuadrante Norte' } });

    expect(onFiltroCuadranteChange).toHaveBeenCalledWith('Cuadrante Norte');
  });

  it('debe invocar onFiltroEstadoChange cuando el usuario selecciona un estado', () => {
    const onFiltroEstadoChange = vi.fn();
    render(
      <AvisosFiltros
        {...defaultProps}
        onFiltroEstadoChange={onFiltroEstadoChange}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    const select = screen.getByLabelText(/Estado/i);
    fireEvent.change(select, { target: { value: 'VERIFICADO' } });

    expect(onFiltroEstadoChange).toHaveBeenCalledWith('VERIFICADO');
  });

  it('debe mostrar la barra visual de filtros activos cuando hay filtros aplicados', () => {
    render(
      <AvisosFiltros
        {...defaultProps}
        hayFiltrosActivos={true}
        filtroCuadrante="Costa"
        filtroEstado="VERIFICADO"
      />
    );

    expect(screen.getByTestId('indicador-filtros-activos')).toBeTruthy();
    expect(screen.getByText(/Cuadrante: Costa/i)).toBeTruthy();
    expect(screen.getByText(/Estado: Verificado/i)).toBeTruthy();
  });

  it('debe permitir limpiar todos los filtros mediante el botón "Limpiar filtros"', () => {
    const onLimpiarFiltros = vi.fn();
    render(
      <AvisosFiltros
        {...defaultProps}
        hayFiltrosActivos={true}
        filtroCuadrante="Sur"
        onLimpiarFiltros={onLimpiarFiltros}
      />
    );

    const btnLimpiar = screen.getByRole('button', { name: /Limpiar filtros/i });
    expect(btnLimpiar).toBeTruthy();

    fireEvent.click(btnLimpiar);
    expect(onLimpiarFiltros).toHaveBeenCalledTimes(1);
  });

  it('debe permitir remover un filtro individualmente desde su chip activo', () => {
    const onFiltroCuadranteChange = vi.fn();
    render(
      <AvisosFiltros
        {...defaultProps}
        hayFiltrosActivos={true}
        filtroCuadrante="Calle Calle"
        onFiltroCuadranteChange={onFiltroCuadranteChange}
      />
    );

    const btnQuitar = screen.getByTitle(/Quitar filtro de cuadrante/i);
    fireEvent.click(btnQuitar);

    expect(onFiltroCuadranteChange).toHaveBeenCalledWith('TODAS');
  });
});

describe('AvisosTableEmpty con filtros activos', () => {
  it('debe mostrar el mensaje amigable "No se encontraron avisos coincidentes" cuando hay filtros activos', () => {
    const onLimpiarFiltros = vi.fn();
    render(
      <table>
        <tbody>
          <AvisosTableEmpty
            cargando={false}
            hayFiltrosActivos={true}
            onLimpiarFiltros={onLimpiarFiltros}
          />
        </tbody>
      </table>
    );

    expect(
      screen.getByText('No se encontraron avisos coincidentes')
    ).toBeTruthy();

    const btnLimpiar = screen.getByRole('button', { name: /Limpiar filtros/i });
    expect(btnLimpiar).toBeTruthy();
    fireEvent.click(btnLimpiar);
    expect(onLimpiarFiltros).toHaveBeenCalledTimes(1);
  });

  it('debe mostrar el mensaje estándar de bandeja sin reportes cuando no hay filtros activos', () => {
    render(
      <table>
        <tbody>
          <AvisosTableEmpty cargando={false} hayFiltrosActivos={false} />
        </tbody>
      </table>
    );

    expect(
      screen.getByText('No hay avisos pendientes en la bandeja')
    ).toBeTruthy();
  });
});
