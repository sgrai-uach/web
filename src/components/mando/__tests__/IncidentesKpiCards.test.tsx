import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { IncidentesKpiCards } from '../IncidentesKpiCards';
import type { IncidentesKpisData } from '@/types/incidentesKpis';

const mockKpis: IncidentesKpisData = {
  fecha: '2026-10-03',
  zonaHoraria: 'America/Santiago',
  cuadranteId: null,
  total: 40,
  contadores: {
    reportado: 8,
    derivadoCuadrante: 4,
    verificando: 3,
    enAtencion: 12,
    noAbordables: 2,
    resueltos: 15,
  },
  actualizadoEn: '2026-10-03T17:30:00.000Z',
};

const mockCuadrantes = [
  { id: 'del-1', codigo: 'NORTE', nombre: 'Cuadrante Norte' },
  { id: 'del-2', codigo: 'SUR', nombre: 'Cuadrante Sur' },
];

describe('IncidentesKpiCards', () => {
  it('debe renderizar el título de panorama del día y los 6 contadores de estado incluyendo Derivados a Cuadrante', () => {
    const onSelectEstado = vi.fn();
    const onCuadranteChange = vi.fn();
    const onRefrescar = vi.fn();

    render(
      <IncidentesKpiCards
        kpis={mockKpis}
        cargando={false}
        cuadranteId=""
        onCuadranteChange={onCuadranteChange}
        cuadrantes={mockCuadrantes}
        onRefrescar={onRefrescar}
        estadoSeleccionado={null}
        onSelectEstado={onSelectEstado}
        conectado={true}
      />
    );

    expect(screen.getByText(/Panorama del Día — Vista Rápida de Incidentes/i)).toBeDefined();
    expect(screen.getByText(/40 casos totales/i)).toBeDefined();

    // Comprobar presencia de tarjetas y sus números
    expect(screen.getByText('Reportados')).toBeDefined();
    expect(screen.getByText('8')).toBeDefined();

    expect(screen.getByText('Derivados a Cuadrante')).toBeDefined();
    expect(screen.getByText('4')).toBeDefined();

    expect(screen.getByText('En Verificación')).toBeDefined();
    expect(screen.getByText('3')).toBeDefined();

    expect(screen.getByText('En Atención')).toBeDefined();
    expect(screen.getByText('12')).toBeDefined();

    expect(screen.getByText('No Abordables')).toBeDefined();
    expect(screen.getByText('2')).toBeDefined();

    expect(screen.getByText('Resueltos')).toBeDefined();
    expect(screen.getByText('15')).toBeDefined();

    // Indicador en vivo removido de Panorama del Día (ya vive en el header)
    expect(screen.queryByText('En Vivo')).toBeNull();
  });

  it('debe emitir onSelectEstado al hacer clic en una tarjeta', () => {
    const onSelectEstado = vi.fn();

    render(
      <IncidentesKpiCards
        kpis={mockKpis}
        cargando={false}
        cuadranteId=""
        onCuadranteChange={vi.fn()}
        cuadrantes={mockCuadrantes}
        onRefrescar={vi.fn()}
        estadoSeleccionado={null}
        onSelectEstado={onSelectEstado}
        conectado={true}
      />
    );

    const btnEnAtencion = screen.getByRole('button', { name: /Filtrar por En Atención: 12 incidentes/i });
    fireEvent.click(btnEnAtencion);

    expect(onSelectEstado).toHaveBeenCalledWith('EN_ATENCION');
  });

  it('debe emitir onSelectEstado con DERIVADO_CUADRANTE al hacer clic en su tarjeta', () => {
    const onSelectEstado = vi.fn();

    render(
      <IncidentesKpiCards
        kpis={mockKpis}
        cargando={false}
        cuadranteId=""
        onCuadranteChange={vi.fn()}
        cuadrantes={mockCuadrantes}
        onRefrescar={vi.fn()}
        estadoSeleccionado={null}
        onSelectEstado={onSelectEstado}
        conectado={true}
      />
    );

    const btnDerivado = screen.getByRole('button', {
      name: /Filtrar por Derivados a Cuadrante: 4 incidentes/i,
    });
    fireEvent.click(btnDerivado);

    expect(onSelectEstado).toHaveBeenCalledWith('DERIVADO_CUADRANTE');
  });

  it('debe marcar la tarjeta activa con el tag Enfocado', () => {
    render(
      <IncidentesKpiCards
        kpis={mockKpis}
        cargando={false}
        cuadranteId=""
        onCuadranteChange={vi.fn()}
        cuadrantes={mockCuadrantes}
        onRefrescar={vi.fn()}
        estadoSeleccionado="EN_ATENCION"
        onSelectEstado={vi.fn()}
        conectado={true}
      />
    );

    expect(screen.getByText('Enfocado')).toBeDefined();
  });

  it('debe emitir onCuadranteChange al seleccionar un cuadrante', () => {
    const onCuadranteChange = vi.fn();

    render(
      <IncidentesKpiCards
        kpis={mockKpis}
        cargando={false}
        cuadranteId=""
        onCuadranteChange={onCuadranteChange}
        cuadrantes={mockCuadrantes}
        onRefrescar={vi.fn()}
        estadoSeleccionado={null}
        onSelectEstado={vi.fn()}
        conectado={true}
      />
    );

    const select = screen.getByRole('combobox', { name: /Filtrar KPIs por cuadrante territorial/i });
    fireEvent.change(select, { target: { value: 'del-1' } });

    expect(onCuadranteChange).toHaveBeenCalledWith('del-1');
  });

  it('debe emitir onRefrescar al hacer clic en el botón de actualización', () => {
    const onRefrescar = vi.fn();

    render(
      <IncidentesKpiCards
        kpis={mockKpis}
        cargando={false}
        cuadranteId=""
        onCuadranteChange={vi.fn()}
        cuadrantes={mockCuadrantes}
        onRefrescar={onRefrescar}
        estadoSeleccionado={null}
        onSelectEstado={vi.fn()}
        conectado={true}
      />
    );

    const btnRefrescar = screen.getByRole('button', { name: /Actualizar contadores de incidentes/i });
    fireEvent.click(btnRefrescar);

    expect(onRefrescar).toHaveBeenCalled();
  });
});
