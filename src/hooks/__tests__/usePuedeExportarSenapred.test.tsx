import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { usePuedeExportarSenapred } from '../usePuedeExportarSenapred';

function Probe() {
  const puede = usePuedeExportarSenapred();
  return <span data-testid="resultado">{puede ? 'true' : 'false'}</span>;
}

function renderConAuth(
  override: Partial<AuthContextValue> & {
    rolCodigo?: string;
    permisos?: string[];
  }
) {
  const { rolCodigo = 'SUPERVISOR', permisos = [], ...rest } = override;
  const authValue: AuthContextValue = {
    usuario: {
      id: 'usr-1',
      rut: '11111111-1',
      nombre: 'Usuario Prueba',
      email: 'usuario@valdivia.cl',
      rolId: 'rol-1',
      rolNombre: rolCodigo === 'ADMIN' ? 'Administrador' : 'Supervisor',
      rolCodigo,
      cuadranteId: null,
      permisos,
    },
    token: 'jwt-valid',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => permisos.includes(cod),
    tieneAlgunPermiso: (cods) => cods.some((c) => permisos.includes(c)),
    refrescarPerfil: vi.fn(),
    ...rest,
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <Probe />
    </AuthContext.Provider>
  );
}

describe('usePuedeExportarSenapred (BUG-H46-WEB-02)', () => {
  it('aplica política Fail-Closed cuando cargando = true o no hay sesión', () => {
    const { rerender } = render(<Probe />);
    expect(screen.getByTestId('resultado').textContent).toBe('false');

    rerender(
      <AuthContext.Provider
        value={{
          usuario: null,
          token: null,
          estaAutenticado: false,
          cargando: true,
          login: vi.fn(),
          logout: vi.fn(),
          tienePermiso: () => true,
          tieneAlgunPermiso: () => true,
          refrescarPerfil: vi.fn(),
        }}
      >
        <Probe />
      </AuthContext.Provider>
    );
    expect(screen.getByTestId('resultado').textContent).toBe('false');
  });

  it('habilita acceso al perfil ADMIN cuando posee reportes:senapred:exportar en permisos[]', () => {
    renderConAuth({ rolCodigo: 'ADMIN', permisos: ['reportes:senapred:exportar'] });
    expect(screen.getByTestId('resultado').textContent).toBe('true');
  });

  it('evalúa el permiso reportes:senapred:exportar para SUPERVISOR', () => {
    const { unmount } = renderConAuth({
      rolCodigo: 'SUPERVISOR',
      permisos: ['dashboard:estadisticas:leer'],
    });
    expect(screen.getByTestId('resultado').textContent).toBe('false');
    unmount();

    renderConAuth({
      rolCodigo: 'SUPERVISOR',
      permisos: ['reportes:senapred:exportar'],
    });
    expect(screen.getByTestId('resultado').textContent).toBe('true');
  });
});
