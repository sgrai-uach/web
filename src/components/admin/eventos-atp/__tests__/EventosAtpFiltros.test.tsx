import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import EventosAtpFiltros from '../EventosAtpFiltros';
import { FILTROS_EVENTOS_ATP_INICIALES } from '@/hooks/useEventosAtpListado';

function renderFiltros(overrides = {}) {
  const props = {
    filtros: FILTROS_EVENTOS_ATP_INICIALES,
    onCambiarEstado: vi.fn(),
    onCambiarTipoAmenaza: vi.fn(),
    onCambiarFechaDesde: vi.fn(),
    onCambiarFechaHasta: vi.fn(),
    onCambiarBusqueda: vi.fn(),
    onLimpiar: vi.fn(),
    ...overrides,
  };

  render(<EventosAtpFiltros {...props} />);
  fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
  return props;
}

describe('EventosAtpFiltros (H62)', () => {
  it('renderiza los filtros de estado, amenaza, vigencia y búsqueda', () => {
    renderFiltros();

    expect(screen.getByLabelText('Estado')).toBeInTheDocument();
    expect(screen.getByLabelText('Tipo de amenaza')).toBeInTheDocument();
    expect(screen.getByLabelText('Vigencia desde')).toBeInTheDocument();
    expect(screen.getByLabelText('Vigencia hasta')).toBeInTheDocument();
    expect(screen.getByLabelText('Buscar')).toBeInTheDocument();
  });

  it('notifica los cambios de filtros', async () => {
    const props = renderFiltros();

    fireEvent.change(screen.getByLabelText('Estado'), {
      target: { value: 'TODOS' },
    });
    fireEvent.change(screen.getByLabelText('Tipo de amenaza'), {
      target: { value: 'INUNDACION' },
    });
    fireEvent.change(screen.getByLabelText('Vigencia desde'), {
      target: { value: '2026-05-01' },
    });
    fireEvent.change(screen.getByLabelText('Vigencia hasta'), {
      target: { value: '2026-05-31' },
    });
    fireEvent.change(screen.getByLabelText('Buscar'), {
      target: { value: 'frontal' },
    });

    expect(props.onCambiarEstado).toHaveBeenCalledWith('TODOS');
    expect(props.onCambiarTipoAmenaza).toHaveBeenCalledWith('INUNDACION');
    expect(props.onCambiarFechaDesde).toHaveBeenCalledWith('2026-05-01');
    expect(props.onCambiarFechaHasta).toHaveBeenCalledWith('2026-05-31');
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(props.onCambiarBusqueda).toHaveBeenCalledWith('frontal');
  });

  it('permite remover cada chip de filtro individualmente', () => {
    const props = renderFiltros({
      filtros: {
        estado: 'FINALIZADO',
        tipoAmenaza: 'METEOROLOGICA',
        fechaDesde: '2026-05-01',
        fechaHasta: '2026-05-31',
        busqueda: 'frontal',
      },
    });

    fireEvent.click(screen.getByRole('button', { name: /Estado: Finalizado/i }));
    expect(props.onCambiarEstado).toHaveBeenCalledWith('TODOS');

    fireEvent.click(screen.getByRole('button', { name: /Amenaza:/i }));
    expect(props.onCambiarTipoAmenaza).toHaveBeenCalledWith('');

    fireEvent.click(screen.getByRole('button', { name: /Desde: 2026-05-01/i }));
    expect(props.onCambiarFechaDesde).toHaveBeenCalledWith('');

    fireEvent.click(screen.getByRole('button', { name: /Hasta: 2026-05-31/i }));
    expect(props.onCambiarFechaHasta).toHaveBeenCalledWith('');

    fireEvent.click(screen.getByRole('button', { name: /Búsqueda: frontal/i }));
    expect(props.onCambiarBusqueda).toHaveBeenCalledWith('');
  });

  it('muestra chips removibles y limpia cuando hay filtros activos', () => {
    const props = renderFiltros({
      filtros: {
        estado: 'FINALIZADO',
        tipoAmenaza: 'METEOROLOGICA',
        fechaDesde: '2026-05-01',
        fechaHasta: '',
        busqueda: 'frontal',
      },
    });

    expect(screen.getByText(/Estado: FINALIZADO/i)).toBeInTheDocument();
    expect(screen.getByText(/Amenaza:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Limpiar filtros/i }));

    expect(props.onLimpiar).toHaveBeenCalled();
  });
});
