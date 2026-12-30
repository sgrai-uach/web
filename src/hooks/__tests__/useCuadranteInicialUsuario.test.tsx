import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { useAplicarCuadranteInicial } from '../useCuadranteInicialUsuario';

function crearWrapper(usuario: AuthContextValue['usuario']) {
  const value: AuthContextValue = {
    usuario,
    token: usuario ? 'token' : null,
    estaAutenticado: Boolean(usuario),
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: vi.fn(() => true),
    tieneAlgunPermiso: vi.fn(() => true),
    refrescarPerfil: vi.fn(),
  };

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
  };
}

describe('useAplicarCuadranteInicial', () => {
  it('aplica el cuadrante del usuario no global una sola vez y permite limpiar sin bucle', () => {
    const onAplicar = vi.fn();
    const wrapper = crearWrapper({
      id: 'u-lider-1',
      rut: '16100201-1',
      nombre: 'Rodrigo Cárdenas',
      email: 'lider.norte@valdivia.cl',
      rolId: 'rol-lider',
      rolNombre: 'Líder de Cuadrante',
      rolCodigo: 'LIDER_CUADRANTE',
      rolEsGlobal: false,
      cuadranteId: '30000000-0000-4000-8000-000000000001',
      cuadranteNombre: 'Cuadrante Norte',
      permisos: ['incidentes:kanban'],
    });

    const { rerender } = renderHook(
      ({ tieneFiltroEnUrl }: { tieneFiltroEnUrl: boolean }) =>
        useAplicarCuadranteInicial({ tieneFiltroEnUrl, onAplicar }),
      {
        initialProps: { tieneFiltroEnUrl: false },
        wrapper,
      }
    );

    expect(onAplicar).toHaveBeenCalledTimes(1);
    expect(onAplicar).toHaveBeenCalledWith({
      cuadranteId: '30000000-0000-4000-8000-000000000001',
      cuadranteNombre: 'Cuadrante Norte',
    });

    // Simular que el usuario limpió el filtro posteriormente
    rerender({ tieneFiltroEnUrl: false });
    expect(onAplicar).toHaveBeenCalledTimes(1);
  });

  it('no aplica filtro inicial cuando el usuario tiene un rol global', () => {
    const onAplicar = vi.fn();
    const wrapper = crearWrapper({
      id: 'u-encargado',
      rut: '33333333-3',
      nombre: 'Encargado de Operaciones',
      email: 'encargado@valdivia.cl',
      rolId: 'rol-enc',
      rolNombre: 'Encargado',
      rolCodigo: 'ENCARGADO',
      rolEsGlobal: true,
      cuadranteId: '30000000-0000-4000-8000-000000000001',
      cuadranteNombre: 'Cuadrante Norte',
      permisos: ['incidentes:kanban'],
    });

    renderHook(() => useAplicarCuadranteInicial({ onAplicar }), { wrapper });
    expect(onAplicar).not.toHaveBeenCalled();
  });

  it('respeta un filtro explícito en URL y no lo sobrescribe', () => {
    const onAplicar = vi.fn();
    const wrapper = crearWrapper({
      id: 'u-lider-2',
      rut: '16100202-K',
      nombre: 'Lorena Vidal',
      email: 'lider.sur@valdivia.cl',
      rolId: 'rol-lider',
      rolNombre: 'Líder de Cuadrante',
      rolCodigo: 'LIDER_CUADRANTE',
      rolEsGlobal: false,
      cuadranteId: '30000000-0000-4000-8000-000000000002',
      cuadranteNombre: 'Cuadrante Sur',
      permisos: ['incidentes:kanban'],
    });

    const { rerender } = renderHook(
      ({ tieneFiltroEnUrl }: { tieneFiltroEnUrl: boolean }) =>
        useAplicarCuadranteInicial({ tieneFiltroEnUrl, onAplicar }),
      {
        initialProps: { tieneFiltroEnUrl: true },
        wrapper,
      }
    );

    expect(onAplicar).not.toHaveBeenCalled();

    // Si después el usuario limpia la URL, tampoco debe forzar el cuadrante
    act(() => {
      rerender({ tieneFiltroEnUrl: false });
    });
    expect(onAplicar).not.toHaveBeenCalled();
  });
});
