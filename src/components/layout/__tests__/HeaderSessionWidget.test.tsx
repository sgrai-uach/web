import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import HeaderSessionWidget from '../HeaderSessionWidget';
import { AuthProvider } from '@/context/AuthContext';
import { SimulatedSessionProvider } from '@/context/SimulatedSessionContext';
import { ToastProvider } from '@/components/ui/Toast';
import * as seguridadService from '@/services/seguridadService';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe('HeaderSessionWidget', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('muestra el usuario autenticado sin selector de suplantación de sesión', async () => {
    vi.spyOn(seguridadService, 'obtenerUsuarioActivo').mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000001',
      rut: '11.111.111-1',
      nombre: 'Administrador General',
      email: 'admin@valdivia.cl',
      activo: true,
      delegacionId: null,
      rol: {
        id: '20000000-0000-4000-8000-000000000001',
        nombre: 'Administrador',
        codigo: 'ADMIN',
        esAdmin: true,
      },
      permisos: ['seguridad:roles:leer', 'seguridad:roles:gestionar'],
    });

    render(
      <ToastProvider>
        <AuthProvider>
          <SimulatedSessionProvider>
            <HeaderSessionWidget />
          </SimulatedSessionProvider>
        </AuthProvider>
      </ToastProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Administrador General/i)).toBeDefined();
    });
    expect(
      screen.queryByLabelText(/Seleccionar usuario para simular sesión en todo el sistema/i)
    ).toBeNull();
  });

  it('tiene un botón para refrescar permisos manualmente', async () => {
    const spy = vi.spyOn(seguridadService, 'obtenerUsuarioActivo').mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000001',
      rut: '11.111.111-1',
      nombre: 'Administrador General',
      email: 'admin@valdivia.cl',
      activo: true,
      delegacionId: null,
      rol: {
        id: '20000000-0000-4000-8000-000000000001',
        nombre: 'Administrador',
        codigo: 'ADMIN',
        esAdmin: true,
      },
      permisos: ['seguridad:roles:leer', 'seguridad:roles:gestionar'],
    });

    render(
      <ToastProvider>
        <AuthProvider>
          <SimulatedSessionProvider>
            <HeaderSessionWidget />
          </SimulatedSessionProvider>
        </AuthProvider>
      </ToastProvider>
    );

    const btn = await screen.findByTitle(/Sincronizar permisos del usuario desde el servidor/i);
    fireEvent.click(btn);

    await waitFor(() => {
      expect(spy).toHaveBeenCalled();
    });
  });
});
