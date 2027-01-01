import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HeaderUserWidget from '../HeaderUserWidget';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';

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
    <AuthContext.Provider value={defaultAuth}>
      <HeaderUserWidget />
    </AuthContext.Provider>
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

  it('no incrusta el botón de escala dentro de HeaderUserWidget', () => {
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

    expect(
      screen.queryByRole('button', { name: /Ajustar escala de pantalla/i })
    ).not.toBeInTheDocument();
  });

  it('muestra el cuadrante en una sola línea con atributo title completo junto al botón Salir', () => {
    renderWithAuth({
      estaAutenticado: true,
      usuario: {
        id: 'usr-2',
        rut: '12345678-5',
        nombre: 'Lorena Vidal',
        email: 'lorena@valdivia.cl',
        rolId: 'rol-3',
        rolNombre: 'Líder de Cuadrante',
        rolCodigo: 'LIDER_CUADRANTE',
        cuadranteId: 'cuad-sur',
        cuadranteNombre: 'Cuadrante Sur',
        permisos: [],
      },
    });

    const cuadranteEl = screen.getByTitle('Cuadrante Sur');
    expect(cuadranteEl).toHaveTextContent('Cuadrante Sur');

    const logoutBtn = screen.getByRole('button', { name: /Cerrar sesión/i });
    expect(logoutBtn).toHaveTextContent('Salir');
  });
});
