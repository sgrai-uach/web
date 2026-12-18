import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { KanbanViewSwitcher } from '../KanbanViewSwitcher';

describe('KanbanViewSwitcher', () => {
  it('debe renderizar los botones con la vista activa seleccionada', () => {
    const onCambiarVista = vi.fn();
    render(<KanbanViewSwitcher vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    const btnKanban = screen.getByRole('button', { name: /Tablero Incidentes/i });
    const btnMapa = screen.getByRole('button', { name: /Mapa Operativo/i });
    const btnPrevencion = screen.getByRole('button', { name: /Eventos Preventivos/i });

    expect(btnKanban).toBeInTheDocument();
    expect(btnMapa).toBeInTheDocument();
    expect(btnPrevencion).toBeInTheDocument();
    expect(btnKanban).toHaveAttribute('aria-pressed', 'true');
    expect(btnMapa).toHaveAttribute('aria-pressed', 'false');
    expect(btnPrevencion).toHaveAttribute('aria-pressed', 'false');
  });

  it('debe llamar a onCambiarVista con "mapa" al hacer clic en Mapa Operativo', () => {
    const onCambiarVista = vi.fn();
    render(<KanbanViewSwitcher vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    const btnMapa = screen.getByRole('button', { name: /Mapa Operativo/i });
    fireEvent.click(btnMapa);

    expect(onCambiarVista).toHaveBeenCalledWith('mapa');
  });

  it('debe llamar a onCambiarVista con "prevencion" al hacer clic en Eventos Preventivos', () => {
    const onCambiarVista = vi.fn();
    render(<KanbanViewSwitcher vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    const btnPrevencion = screen.getByRole('button', { name: /Eventos Preventivos/i });
    fireEvent.click(btnPrevencion);

    expect(onCambiarVista).toHaveBeenCalledWith('prevencion');
  });

  it('debe llamar a onCambiarVista con "kanban" al hacer clic en Tablero Incidentes', () => {
    const onCambiarVista = vi.fn();
    render(<KanbanViewSwitcher vistaActiva="prevencion" onCambiarVista={onCambiarVista} />);

    const btnKanban = screen.getByRole('button', { name: /Tablero Incidentes/i });
    fireEvent.click(btnKanban);

    expect(onCambiarVista).toHaveBeenCalledWith('kanban');
  });

  it('debe llamar a onCambiarVista con "recuperacion" al hacer clic en Recuperación', () => {
    const onCambiarVista = vi.fn();
    render(<KanbanViewSwitcher vistaActiva="kanban" onCambiarVista={onCambiarVista} />);

    const btnRecuperacion = screen.getByRole('button', { name: /Recuperación/i });
    expect(btnRecuperacion).toBeInTheDocument();
    expect(btnRecuperacion).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(btnRecuperacion);
    expect(onCambiarVista).toHaveBeenCalledWith('recuperacion');
  });

  it('debe mostrar y activar la vista Historial / Misiones Finalizadas (H24)', () => {
    const onCambiarVista = vi.fn();
    render(<KanbanViewSwitcher vistaActiva="historial" onCambiarVista={onCambiarVista} />);

    const btnHistorial = screen.getByRole('button', {
      name: /Historial \/ Misiones Finalizadas/i,
    });
    expect(btnHistorial).toBeInTheDocument();
    expect(btnHistorial).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(btnHistorial);
    expect(onCambiarVista).toHaveBeenCalledWith('historial');
  });

  it('debe ocultar la vista Historial cuando mostrarHistorial es false', () => {
    render(
      <KanbanViewSwitcher
        vistaActiva="kanban"
        onCambiarVista={vi.fn()}
        mostrarHistorial={false}
      />
    );

    expect(
      screen.queryByRole('button', { name: /Historial \/ Misiones Finalizadas/i })
    ).not.toBeInTheDocument();
  });

  it('BUG-H70-WEB-03: oculta Tablero Incidentes cuando mostrarKanban es false para perfil Supervisor', () => {
    const onCambiarVista = vi.fn();
    render(
      <KanbanViewSwitcher
        vistaActiva="mapa"
        onCambiarVista={onCambiarVista}
        mostrarKanban={false}
        mostrarMapa={true}
        mostrarRecuperacion={true}
      />
    );

    expect(screen.queryByRole('button', { name: /Tablero Incidentes/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mapa Operativo/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: /Recuperación/i })).toBeInTheDocument();
  });
});
