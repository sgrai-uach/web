import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePuedeCerrarRecuperacion } from '../usePuedeCerrarRecuperacion';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import {
  SimulatedSessionContext,
  type SimulatedSessionContextValue,
} from '@/context/SimulatedSessionContext';

describe('usePuedeCerrarRecuperacion (HU-75 - Fail-Closed)', () => {
  it('retorna false cuando se renderiza fuera de AuthProvider y SimulatedSessionProvider (BUG-H75-WEB-01)', () => {
    const { result } = renderHook(() => usePuedeCerrarRecuperacion());
    expect(result.current).toBe(false);
  });

  it('retorna false mientras AuthContext está cargando', () => {
    const mockAuth: AuthContextValue = {
      usuario: null,
      token: null,
      estaAutenticado: false,
      cargando: true,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: () => true,
      tieneAlgunPermiso: () => true,
      refrescarPerfil: vi.fn(),
    };

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(AuthContext.Provider, { value: mockAuth }, children);

    const { result } = renderHook(() => usePuedeCerrarRecuperacion(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('retorna true si AuthContext autenticado tiene permiso recuperacion:cerrar o es ADMIN', () => {
    const mockAuth: AuthContextValue = {
      usuario: {
        id: 'u1',
        rut: '11111111-1',
        nombre: 'Encargado',
        email: 'encargado@valdivia.cl',
        rolId: 'r1',
        rolNombre: 'Encargado',
        rolCodigo: 'ENCARGADO',
        delegacionId: null,
        delegacionNombre: null,
        permisos: ['recuperacion:cerrar'],
      },
      token: 'jwt-token',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: (codigo) => codigo === 'recuperacion:cerrar',
      tieneAlgunPermiso: (codigos) => codigos.includes('recuperacion:cerrar'),
      refrescarPerfil: vi.fn(),
    };

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(AuthContext.Provider, { value: mockAuth }, children);

    const { result } = renderHook(() => usePuedeCerrarRecuperacion(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('retorna false si AuthContext autenticado no tiene permiso recuperacion:cerrar', () => {
    const mockAuth: AuthContextValue = {
      usuario: {
        id: 'u2',
        rut: '22222222-2',
        nombre: 'Operador',
        email: 'operador@valdivia.cl',
        rolId: 'r2',
        rolNombre: 'Operador',
        rolCodigo: 'OPERADOR',
        delegacionId: null,
        delegacionNombre: null,
        permisos: ['incidentes:leer'],
      },
      token: 'jwt-token',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: () => false,
      tieneAlgunPermiso: () => false,
      refrescarPerfil: vi.fn(),
    };

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(AuthContext.Provider, { value: mockAuth }, children);

    const { result } = renderHook(() => usePuedeCerrarRecuperacion(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('usa SimulatedSessionContext como fallback cuando no hay AuthContext autenticado', () => {
    const mockSim = {
      usuarioActivo: { id: 'sim-1', esAdmin: false },
      hasPermission: (p: string) => p === 'recuperacion:cerrar',
    } as unknown as SimulatedSessionContextValue;

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(SimulatedSessionContext.Provider, { value: mockSim }, children);

    const { result } = renderHook(() => usePuedeCerrarRecuperacion(), { wrapper });
    expect(result.current).toBe(true);
  });
});
