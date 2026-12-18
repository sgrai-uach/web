import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import {
  SimulatedSessionProvider,
  useSimulatedSession,
} from '../SimulatedSessionContext';
import { AuthProvider } from '../AuthContext';
import * as seguridadService from '@/services/seguridadService';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

function ConsumerComponent() {
  const {
    usuarioActivo,
    hasPermission,
    hasAnyPermission,
  } = useSimulatedSession();

  return (
    <div>
      <span data-testid="user-name">{usuarioActivo.nombre}</span>
      <span data-testid="user-role">{usuarioActivo.rol}</span>
      <span data-testid="has-roles-manage">
        {hasPermission('seguridad:roles:gestionar') ? 'SI' : 'NO'}
      </span>
      <span data-testid="has-recursos-eliminar">
        {hasPermission('recursos:eliminar') ? 'SI' : 'NO'}
      </span>
      <span data-testid="has-any-role">
        {hasAnyPermission(['seguridad:roles:leer', 'recursos:leer']) ? 'SI' : 'NO'}
      </span>
      <span data-testid="has-incidentes-leer">
        {hasPermission('incidentes:leer') ? 'SI' : 'NO'}
      </span>
      <span data-testid="has-incidentes-kanban">
        {hasPermission('incidentes:kanban') ? 'SI' : 'NO'}
      </span>
      <span data-testid="has-dashboard-leer">
        {hasPermission('dashboard:estadisticas:leer') ? 'SI' : 'NO'}
      </span>
      <span data-testid="has-fibe-gestionar">
        {hasPermission('asistencia_social:fibe:gestionar') ? 'SI' : 'NO'}
      </span>
      <span data-testid="has-eventos-atp-editar">
        {hasPermission('eventos_atp:editar') ? 'SI' : 'NO'}
      </span>
    </div>
  );
}

describe('SimulatedSessionContext (fail-closed derivado de AuthContext)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('inicia sin privilegios ni fallback Admin cuando no hay sesión autenticada', async () => {
    vi.spyOn(seguridadService, 'obtenerUsuarioActivo').mockRejectedValue(
      new Error('No autenticado')
    );

    render(
      <AuthProvider>
        <SimulatedSessionProvider>
          <ConsumerComponent />
        </SimulatedSessionProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('has-roles-manage').textContent).toBe('NO');
    });
    expect(screen.getByTestId('has-recursos-eliminar').textContent).toBe('NO');
    expect(screen.getByTestId('has-any-role').textContent).toBe('NO');
    expect(screen.getByTestId('has-dashboard-leer').textContent).toBe('NO');
    expect(screen.getByTestId('has-eventos-atp-editar').textContent).toBe('NO');
  });

  it('refleja exactamente los permisos del usuario autenticado desde AuthContext', async () => {
    vi.spyOn(seguridadService, 'obtenerUsuarioActivo').mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000002',
      rut: '22.222.222-2',
      nombre: 'Operador Call Center',
      email: 'callcenter@valdivia.cl',
      activo: true,
      delegacionId: null,
      rol: {
        id: '20000000-0000-4000-8000-000000000002',
        nombre: 'Call Center',
        codigo: 'CALL_CENTER',
        esAdmin: false,
      },
      permisos: ['seguridad:roles:leer', 'incidentes:leer'],
    });

    render(
      <AuthProvider>
        <SimulatedSessionProvider>
          <ConsumerComponent />
        </SimulatedSessionProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user-name').textContent).toBe('Operador Call Center');
    });
    expect(screen.getByTestId('user-role').textContent).toBe('Call Center');
    expect(screen.getByTestId('has-any-role').textContent).toBe('SI');
    expect(screen.getByTestId('has-incidentes-leer').textContent).toBe('SI');
    expect(screen.getByTestId('has-roles-manage').textContent).toBe('NO');
  });
});
