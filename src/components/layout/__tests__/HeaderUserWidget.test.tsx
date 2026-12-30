import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HeaderUserWidget from '../HeaderUserWidget';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { UI_SCALE_STORAGE_KEY, UiScaleProvider } from '@/context/UiScaleContext';

let mockPathname = '/';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

function renderWithAuth(authOverrides: Partial<AuthContextValue>) {
  const defaultAuth: AuthContextValue = {
    usuario: null,
    token: null,
    estaAutenticado: false,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: vi.fn(),
    tieneAlgunPermiso: vi.fn(),
    refrescarPerfil: vi.fn(),
    ...authOverrides,
  };

  return render(
    <UiScaleProvider>
      <AuthContext.Provider value={defaultAuth}>
        <HeaderUserWidget />
      </AuthContext.Provider>
    </UiScaleProvider>
  );
}

describe('HeaderUserWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = '/';
  });

  it('debe renderizar enlace a Iniciar Sesión cuando el usuario no está autenticado', () => {
    renderWithAuth({ estaAutenticado: false, usuario: null });

    const link = screen.getByRole('link', { name: /Iniciar Sesión/i });
    expect(link).toBeDefined();
    expect(link.getAttribute('href')).toBe('/login');
  });

  it('no debe renderizar el botón Iniciar Sesión en el header cuando la ruta es /login', () => {
    mockPathname = '/login';
    const { container } = renderWithAuth({ estaAutenticado: false, usuario: null });

    expect(screen.queryByRole('link', { name: /Iniciar Sesión/i })).toBeNull();
    expect(container.firstChild).toBeNull();
  });

  it('debe desplegar el nombre y rol del funcionario autenticado', () => {
    renderWithAuth({
      estaAutenticado: true,
      usuario: {
        id: 'usr-1',
        rut: '11111111-1',
        nombre: 'Cristóbal Administrador',
        email: 'admin@valdivia.cl',
        rolId: 'rol-1',
        rolNombre: 'Administrador',
        rolCodigo: 'ADMIN',
        cuadranteId: 'del-1',
        permisos: [],
      },
    });

    expect(screen.getByText('Cristóbal Administrador')).toBeDefined();
    expect(screen.getByText('Administrador')).toBeDefined();
    expect(screen.getByRole('button', { name: /Cerrar sesión/i })).toBeDefined();
  });

  it('debe invocar la función logout al hacer clic en Salir', () => {
    const mockLogout = vi.fn();
    renderWithAuth({
      estaAutenticado: true,
      usuario: {
        id: 'usr-1',
        rut: '11111111-1',
        nombre: 'Cristóbal Administrador',
        email: 'admin@valdivia.cl',
        rolId: 'rol-1',
        rolNombre: 'Administrador',
        rolCodigo: 'ADMIN',
        cuadranteId: null,
        permisos: [],
      },
      logout: mockLogout,
    });

    const logoutBtn = screen.getByRole('button', { name: /Cerrar sesión/i });
    fireEvent.click(logoutBtn);

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  it('permite abrir el control rápido de escala, elegir 110% y guardar en localStorage', () => {
    window.localStorage.clear();
    document.documentElement.style.removeProperty('--ui-scale');

    renderWithAuth({
      estaAutenticado: true,
      usuario: {
        id: 'usr-1',
        rut: '11111111-1',
        nombre: 'Operador Mando',
        email: 'mando@valdivia.cl',
        rolId: 'rol-2',
        rolNombre: 'Encargado',
        rolCodigo: 'ENCARGADO',
        cuadranteId: null,
        permisos: [],
      },
    });

    const scaleTrigger = screen.getByRole('button', { name: /Ajustar escala de pantalla/i });
    expect(scaleTrigger).toHaveTextContent('100%');

    fireEvent.click(scaleTrigger);
    expect(screen.getByRole('menu', { name: /Opciones de escala/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('menuitemradio', { name: /110%/i }));
    expect(window.localStorage.getItem(UI_SCALE_STORAGE_KEY)).toBe('1.1');
    expect(document.documentElement.style.getPropertyValue('--ui-scale')).toBe('1.1');
    expect(scaleTrigger).toHaveTextContent('110%');
  });
});
