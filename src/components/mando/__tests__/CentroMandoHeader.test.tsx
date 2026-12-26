import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { CentroMandoHeader } from '../CentroMandoHeader';

describe('CentroMandoHeader (HU-30)', () => {
  it('debe renderizar el título institucional y contadores', () => {
    render(
      <CentroMandoHeader
        totalIncidentesVisibles={12}
        conectado={true}
      />
    );

    expect(screen.getByRole('heading', { name: 'Centro de Mando', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('12 incidentes')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Coordinación operativa de incidentes, monitoreo en mapa, eventos preventivos, recuperación e historial de misiones en tiempo real.'
      )
    ).toBeInTheDocument();
    expect(screen.queryByText(/incidentes cargados/i)).not.toBeInTheDocument();
  });

  it('debe renderizar el botón "Nuevo Evento" y desplegar "Nuevo Evento de Prevención" para ejecutar onOpenCrearPrevencion', () => {
    const onOpenCrearPrevencion = vi.fn();

    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        onOpenCrearPrevencion={onOpenCrearPrevencion}
      />
    );

    // Abrir dropdown compacto
    const btnDropdown = screen.getByRole('button', { name: /Nuevo Evento/i });
    expect(btnDropdown).toBeInTheDocument();
    fireEvent.click(btnDropdown);

    const btnPrevencion = screen.getByRole('menuitem', { name: /Nuevo Evento de Prevención/i });
    expect(btnPrevencion).toBeInTheDocument();

    fireEvent.click(btnPrevencion);
    expect(onOpenCrearPrevencion).toHaveBeenCalledTimes(1);
  });


  it('debe renderizar el botón de Misiones Operativas si se pasa onAbrirMisiones', () => {
    const onAbrirMisiones = vi.fn();

    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        onAbrirMisiones={onAbrirMisiones}
      />
    );

    const btnMisiones = screen.getByRole('button', { name: /Misiones Operativas/i });
    expect(btnMisiones).toBeInTheDocument();

    fireEvent.click(btnMisiones);
    expect(onAbrirMisiones).toHaveBeenCalledTimes(1);
  });

  it('debe renderizar el botón "Nuevo Evento" y desplegar "Nuevo Evento de Recuperación" si se pasa onOpenCrearRecuperacion', () => {
    const onOpenCrearRecuperacion = vi.fn();

    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        onOpenCrearRecuperacion={onOpenCrearRecuperacion}
      />
    );

    // Abrir dropdown compacto
    const btnDropdown = screen.getByRole('button', { name: /Nuevo Evento/i });
    expect(btnDropdown).toBeInTheDocument();
    fireEvent.click(btnDropdown);

    const btnRecuperacion = screen.getByRole('menuitem', { name: /Nuevo Evento de Recuperación/i });
    expect(btnRecuperacion).toBeInTheDocument();

    fireEvent.click(btnRecuperacion);
    expect(onOpenCrearRecuperacion).toHaveBeenCalledTimes(1);
  });

  it('debe renderizar el botón de Patrullas y ejecutar onAbrirPatrullas al hacer clic', () => {
    const onAbrirPatrullas = vi.fn();

    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        onAbrirPatrullas={onAbrirPatrullas}
      />
    );

    const btnPatrullas = screen.getByRole('button', { name: /Patrullas/i });
    expect(btnPatrullas).toBeInTheDocument();

    fireEvent.click(btnPatrullas);
    expect(onAbrirPatrullas).toHaveBeenCalledTimes(1);
  });

  it('no debe renderizar el botón de Patrullas si no se provee onAbrirPatrullas', () => {
    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
      />
    );

    const btnPatrullas = screen.queryByRole('button', { name: /Patrullas/i });
    expect(btnPatrullas).not.toBeInTheDocument();
  });

  it('debe renderizar el acceso al catálogo "Eventos ATP" cuando el usuario puede leer', () => {
    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        puedeVerEventosAtp={true}
      />
    );

    const linkAtp = screen.getByRole('link', { name: /Eventos ATP/i });
    expect(linkAtp).toBeInTheDocument();
    expect(linkAtp).toHaveAttribute('href', '/gestion/admin/eventos-atp');
  });

  it('no debe renderizar el acceso al catálogo "Eventos ATP" sin permiso de lectura', () => {
    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        puedeVerEventosAtp={false}
      />
    );

    expect(screen.queryByRole('link', { name: /Eventos ATP/i })).toBeNull();
  });

  it('debe ofrecer "Nuevo Evento ATP" en el menú cuando el usuario puede crear', () => {
    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        puedeVerEventosAtp={true}
        puedeCrearEventoAtp={true}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Nuevo Evento/i }));

    const menuItem = screen.getByRole('menuitem', {
      name: /Nuevo Evento ATP/i,
    });
    expect(menuItem).toBeInTheDocument();
    expect(menuItem).toHaveAttribute(
      'href',
      '/gestion/admin/eventos-atp/nuevo'
    );
  });

  it('no debe ofrecer "Nuevo Evento ATP" sin permiso de creación', () => {
    render(
      <CentroMandoHeader
        totalIncidentesVisibles={5}
        conectado={true}
        puedeVerEventosAtp={true}
        puedeCrearEventoAtp={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Nuevo Evento/i }));

    expect(
      screen.queryByRole('menuitem', { name: /Nuevo Evento ATP/i })
    ).toBeNull();
  });
});
