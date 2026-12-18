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

describe('AppHeader (BUG-H45-WEB-04)', () => {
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
});
