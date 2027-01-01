import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import AppHeader from '../AppHeader';

let currentPathname = '/gestion/dashboard';

vi.mock('next/navigation', () => ({
  usePathname: () => currentPathname,
}));

vi.mock('../HeaderUserWidget', () => ({
  default: () => <div data-testid="header-user-widget" />,
}));

vi.mock('../NotificacionesBellWidget', () => ({
  default: () => <div data-testid="notificaciones-bell-widget" />,
}));

vi.mock('../UiScaleWidget', () => ({
  default: () => <div data-testid="ui-scale-widget" />,
}));

describe('AppHeader (BUG-H45-WEB-04 y cobertura de rutas)', () => {
  it('muestra "Dashboard y Reportes" cuando la ruta es /gestion/dashboard', () => {
    currentPathname = '/gestion/dashboard';
    render(<AppHeader />);
    expect(screen.getByText('Dashboard y Reportes')).toBeInTheDocument();
  });

  it('muestra "Portal de Gestión" en /gestion', () => {
    currentPathname = '/gestion';
    render(<AppHeader />);
    expect(screen.getByText('Portal de Gestión')).toBeInTheDocument();
  });

  it.each([
    ['/gestion/admin/cuadrillas', 'Cuadrillas Operativas'],
    ['/gestion/admin/recursos', 'Inventario Logístico'],
    ['/gestion/admin/puntos-criticos', 'Puntos Críticos'],
    ['/gestion/admin/eventos-atp', 'Eventos ATP'],
    ['/gestion/callcenter', 'Bandeja de Avisos'],
    ['/gestion/supervisor/incidentes', 'Incidentes Comunales'],
    ['/gestion/supervisor/misiones', 'Supervisión de Misiones'],
    ['/gestion/reportes', 'Reportes SENAPRED'],
    ['/gestion/asistente-social', 'Asistencia Social'],
  ])('muestra el título correcto para la ruta %s', (ruta, esperado) => {
    currentPathname = ruta;
    render(<AppHeader />);
    expect(screen.getByText(esperado)).toBeInTheDocument();
  });

  it('renderiza NotificacionesBellWidget y UiScaleWidget juntos en los controles de cabecera', () => {
    currentPathname = '/gestion/dashboard';
    render(<AppHeader />);

    const utilities = screen.getByRole('group', { name: /Controles de cabecera/i });
    const bell = screen.getByTestId('notificaciones-bell-widget');
    const scale = screen.getByTestId('ui-scale-widget');

    expect(utilities).toContainElement(bell);
    expect(utilities).toContainElement(scale);
    expect(bell.nextElementSibling).toBe(scale);
    expect(screen.getByTestId('header-user-widget')).toBeInTheDocument();
  });
});
