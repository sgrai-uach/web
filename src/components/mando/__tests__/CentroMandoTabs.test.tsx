import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CentroMandoTabs } from '../CentroMandoTabs';

describe('CentroMandoTabs', () => {
  it('debe renderizar las pestañas con la vista activa seleccionada', () => {
    const onCambiarVista = vi.fn();
    render(<CentroMandoTabs vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    expect(
      screen.getByRole('tablist', { name: /Selector de visualización táctica/i })
    ).toBeInTheDocument();

    const tabKanban = screen.getByRole('tab', { name: /Tablero Incidentes/i });
    const tabMapa = screen.getByRole('tab', { name: /Mapa Operativo/i });
    const tabPrevencion = screen.getByRole('tab', { name: /Eventos Preventivos/i });

    expect(tabKanban).toBeInTheDocument();
    expect(tabMapa).toBeInTheDocument();
    expect(tabPrevencion).toBeInTheDocument();
    expect(tabKanban).toHaveAttribute('aria-selected', 'true');
    expect(tabMapa).toHaveAttribute('aria-selected', 'false');
    expect(tabPrevencion).toHaveAttribute('aria-selected', 'false');
  });

  it('debe llamar a onCambiarVista con "mapa" al hacer clic en Mapa Operativo', () => {
    const onCambiarVista = vi.fn();
    render(<CentroMandoTabs vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    const tabMapa = screen.getByRole('tab', { name: /Mapa Operativo/i });
    fireEvent.click(tabMapa);

    expect(onCambiarVista).toHaveBeenCalledWith('mapa');
  });

  it('debe llamar a onCambiarVista con "prevencion" al hacer clic en Eventos Preventivos', () => {
    const onCambiarVista = vi.fn();
    render(<CentroMandoTabs vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    const tabPrevencion = screen.getByRole('tab', { name: /Eventos Preventivos/i });
    fireEvent.click(tabPrevencion);

    expect(onCambiarVista).toHaveBeenCalledWith('prevencion');
  });

  it('debe llamar a onCambiarVista con "kanban" al hacer clic en Tablero Incidentes', () => {
    const onCambiarVista = vi.fn();
    render(<CentroMandoTabs vistaActiva="prevencion" onCambiarVista={onCambiarVista} />);

    const tabKanban = screen.getByRole('tab', { name: /Tablero Incidentes/i });
    fireEvent.click(tabKanban);

    expect(onCambiarVista).toHaveBeenCalledWith('kanban');
  });

  it('debe llamar a onCambiarVista con "recuperacion" al hacer clic en Recuperación', () => {
    const onCambiarVista = vi.fn();
    render(<CentroMandoTabs vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    const tabRecuperacion = screen.getByRole('tab', { name: /Recuperación/i });
    expect(tabRecuperacion).toBeInTheDocument();
    expect(tabRecuperacion).toHaveAttribute('aria-selected', 'false');

    fireEvent.click(tabRecuperacion);
    expect(onCambiarVista).toHaveBeenCalledWith('recuperacion');
  });

  it('debe mostrar y activar la vista Historial / Misiones Finalizadas (H24)', () => {
    const onCambiarVista = vi.fn();
    render(<CentroMandoTabs vistaActiva="historial" onCambiarVista={onCambiarVista} />);

    const tabHistorial = screen.getByRole('tab', {
      name: /Historial \/ Misiones Finalizadas/i,
    });
    expect(tabHistorial).toBeInTheDocument();
    expect(tabHistorial).toHaveAttribute('aria-selected', 'true');
  });

  it('debe ocultar la vista Historial cuando mostrarHistorial es false', () => {
    render(
      <CentroMandoTabs
        vistaActiva="kanban"
        onCambiarVista={vi.fn()}
        mostrarHistorial={false}
      />
    );

    expect(
      screen.queryByRole('tab', { name: /Historial \/ Misiones Finalizadas/i })
    ).not.toBeInTheDocument();
  });

  it('BUG-H70-WEB-03: oculta Tablero Incidentes cuando mostrarKanban es false para perfil Supervisor', () => {
    const onCambiarVista = vi.fn();
    render(
      <CentroMandoTabs
        vistaActiva="mapa"
        onCambiarVista={onCambiarVista}
        mostrarKanban={false}
        mostrarMapa={true}
        mostrarRecuperacion={true}
      />
    );

    expect(screen.queryByRole('tab', { name: /Tablero Incidentes/i })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Mapa Operativo/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByRole('tab', { name: /Recuperación/i })).toBeInTheDocument();
  });
});
