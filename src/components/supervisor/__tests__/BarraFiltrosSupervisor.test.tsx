import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BarraFiltrosSupervisor } from '../BarraFiltrosSupervisor';
import {
  FILTROS_SUPERVISOR_VACIOS,
  OPCIONES_ESTADO_MISIONES_SUPERVISOR,
} from '@/types/supervisorFiltros';

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    cuadrantes: [
      { id: '30000000-0000-4000-8000-000000000001', codigo: 'NORTE', nombre: 'Norte' },
      { id: '30000000-0000-4000-8000-000000000002', codigo: 'SUR', nombre: 'Sur' },
    ],
    resolverNombre: (id: string) =>
      id === '30000000-0000-4000-8000-000000000001' ? 'Norte' : 'Sur',
  }),
}));

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({
    exito: true,
    eventos: [
      {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-001',
        nombre: 'Sistema Frontal Valdivia',
      },
    ],
  }),
}));

describe('BarraFiltrosSupervisor (H51)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza todos los controles estandarizados con accesibilidad y sin emojis', async () => {
    const onCambioFiltro = vi.fn();
    const onLimpiarFiltros = vi.fn();

    const { container } = render(
      <BarraFiltrosSupervisor
        vista="misiones"
        filtros={FILTROS_SUPERVISOR_VACIOS}
        onCambioFiltro={onCambioFiltro}
        onLimpiarFiltros={onLimpiarFiltros}
        opcionesEstado={OPCIONES_ESTADO_MISIONES_SUPERVISOR}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    expect(screen.getByLabelText(/Búsqueda libre/i)).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /Cuadrante/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /Estado de la entidad/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Fecha desde/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Fecha hasta/i)).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /Evento ATP vinculado/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Limpiar Filtros/i })).toBeDisabled();

    // Verifica ausencia de emojis comunes
    expect(container.textContent).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);

    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: /Evento ATP vinculado/i })).toBeInTheDocument();
    });
  });

  it('dispara cambios en filtros, muestra error de rango de fechas y ejecuta Limpiar Filtros', async () => {
    const onCambioFiltro = vi.fn();
    const onLimpiarFiltros = vi.fn();

    render(
      <BarraFiltrosSupervisor
        vista="incidentes"
        filtros={{
          cuadranteId: '30000000-0000-4000-8000-000000000001',
          estado: 'EN_CURSO',
          fechaDesde: '2026-10-15',
          fechaHasta: '2026-10-01',
          eventoAtpId: '',
          busqueda: 'Picarte',
        }}
        onCambioFiltro={onCambioFiltro}
        onLimpiarFiltros={onLimpiarFiltros}
        opcionesEstado={OPCIONES_ESTADO_MISIONES_SUPERVISOR}
        errorRangoFechas='La fecha "Desde" no puede ser posterior a la fecha "Hasta".'
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'La fecha "Desde" no puede ser posterior a la fecha "Hasta".'
    );

    fireEvent.change(screen.getByLabelText(/Fecha desde/i), {
      target: { value: '2026-10-01' },
    });
    expect(onCambioFiltro).toHaveBeenCalledWith('fechaDesde', '2026-10-01');

    const limpiarBtn = screen.getByRole('button', { name: 'Limpiar Filtros' });
    expect(limpiarBtn).toBeEnabled();
    fireEvent.click(limpiarBtn);
    expect(onLimpiarFiltros).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.getByText(/ATP-2026-001/i)).toBeInTheDocument();
    });
  });

  it('BUG-H51-WEB-05 y 06: con mostrarEstado={false} ignora estado en contador, no expone UUID crudo de Evento ATP y aplica maxLength=120', async () => {
    const onCambioFiltro = vi.fn();
    const onLimpiarFiltros = vi.fn();
    const uuidDesconocido = '50000000-0000-4000-8000-999999999999';

    render(
      <BarraFiltrosSupervisor
        vista="dashboard"
        filtros={{
          ...FILTROS_SUPERVISOR_VACIOS,
          estado: 'EN_ATENCION',
        }}
        onCambioFiltro={onCambioFiltro}
        onLimpiarFiltros={onLimpiarFiltros}
        mostrarEstado={false}
      />
    );
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    expect(screen.getByRole('button', { name: 'Limpiar Filtros' })).toBeDisabled();
    expect(screen.queryByText(/activo/i)).toBeNull();
    expect(screen.getByLabelText(/Búsqueda libre/i)).toHaveAttribute('maxlength', '120');

    await waitFor(() => {
      expect(screen.getByText(/ATP-2026-001/i)).toBeInTheDocument();
    });

    render(
      <BarraFiltrosSupervisor
        vista="misiones"
        filtros={{
          ...FILTROS_SUPERVISOR_VACIOS,
          eventoAtpId: uuidDesconocido,
        }}
        onCambioFiltro={onCambioFiltro}
        onLimpiarFiltros={onLimpiarFiltros}
        opcionesEstado={OPCIONES_ESTADO_MISIONES_SUPERVISOR}
      />
    );

    fireEvent.click(screen.getAllByTestId('btn-toggle-filtros')[1]);

    await waitFor(() => {
      expect(screen.getAllByText('Evento ATP seleccionado').length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.queryByText(uuidDesconocido)).toBeNull();
  });

  it('oculta filtrosSuperiores (Período rápido) cuando la barra está colapsada y los muestra al desplegar', () => {
    render(
      <BarraFiltrosSupervisor
        vista="dashboard"
        filtros={FILTROS_SUPERVISOR_VACIOS}
        onCambioFiltro={vi.fn()}
        onLimpiarFiltros={vi.fn()}
        mostrarEstado={false}
        filtrosSuperiores={<div>Período rápido:</div>}
      />
    );

    expect(screen.queryByText('Período rápido:')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    expect(screen.getByText('Período rápido:')).toBeInTheDocument();
  });
});
