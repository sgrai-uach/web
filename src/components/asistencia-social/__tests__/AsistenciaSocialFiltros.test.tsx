import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({
    exito: true,
    eventos: [
      { id: '50000000-0000-4000-8000-000000000001', codigo: 'ATP-2026-0001', nombre: 'Frontal' },
      { id: '50000000-0000-4000-8000-000000000002', codigo: 'ATP-2026-0002', nombre: 'Temporal' },
    ],
  }),
}));

import AsistenciaSocialFiltros from '../AsistenciaSocialFiltros';

const propsBase = {
  filtros: { pagina: 1, limite: 10, busqueda: '', estado: 'PENDIENTE' as const },
  onCambiarBusqueda: vi.fn(),
  onCambiarDelegacion: vi.fn(),
  onCambiarPrioridad: vi.fn(),
  onCambiarEstado: vi.fn(),
  onCambiarEventoAtp: vi.fn(),
  onLimpiarFiltros: vi.fn(),
};

describe('AsistenciaSocialFiltros (H60)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza el selector de Evento ATP y emite el cambio', async () => {
    render(<AsistenciaSocialFiltros {...propsBase} />);

    const toggle = screen.getByTestId('btn-toggle-filtros');
    if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
    const trigger = await screen.findByRole('combobox', { name: /Evento ATP/i });
    expect(trigger).toBeInTheDocument();

    fireEvent.click(trigger);
    const opcion = await screen.findByRole('option', {
      name: /ATP-2026-0002 · Temporal/i,
    });
    fireEvent.click(opcion);

    expect(propsBase.onCambiarEventoAtp).toHaveBeenCalledWith(
      '50000000-0000-4000-8000-000000000002'
    );
  });

  it('limpia el filtro cuando se selecciona la opción vacía', async () => {
    render(
      <AsistenciaSocialFiltros
        {...propsBase}
        filtros={{
          ...propsBase.filtros,
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
        }}
      />
    );

    const toggle = screen.getByTestId('btn-toggle-filtros');
    if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
    const trigger = await screen.findByRole('combobox', { name: /Evento ATP/i });
    fireEvent.click(trigger);
    const opcionVacia = await screen.findByRole('option', {
      name: /Todos los Eventos ATP/i,
    });
    fireEvent.click(opcionVacia);

    expect(propsBase.onCambiarEventoAtp).toHaveBeenCalledWith(undefined);
  });
});
