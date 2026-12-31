import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePuedeCerrarPrevencion } from '../usePuedeCerrarPrevencion';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import {
  SimulatedSessionContext,
  type SimulatedSessionContextValue,
} from '@/context/SimulatedSessionContext';

describe('usePuedeCerrarPrevencion (H78 - Fail-Closed)', () => {
  it('retorna false cuando se renderiza fuera de los proveedores de sesión', () => {
    const { result } = renderHook(() => usePuedeCerrarPrevencion());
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

    const { result } = renderHook(() => usePuedeCerrarPrevencion(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('retorna true si AuthContext autenticado tiene permiso prevencion:eventos:cerrar', () => {
    const mockAuth: AuthContextValue = {
      usuario: {
        id: 'u1',
        rut: '11111111-1',
        nombre: 'Encargado',
        email: 'encargado@valdivia.cl',
        rolId: 'r1',
        rolNombre: 'Encargado',
        rolCodigo: 'ENCARGADO',
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['prevencion:eventos:cerrar'],
      },
      token: 'jwt-token',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: (codigo) => codigo === 'prevencion:eventos:cerrar',
      tieneAlgunPermiso: (codigos) => codigos.includes('prevencion:eventos:cerrar'),
      refrescarPerfil: vi.fn(),
    };

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(AuthContext.Provider, { value: mockAuth }, children);

    const { result } = renderHook(() => usePuedeCerrarPrevencion(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('retorna true si el rol ADMIN posee prevencion:eventos:cerrar en permisos[]', () => {
    const mockAuth: AuthContextValue = {
      usuario: {
        id: 'u-admin',
        rut: '99999999-9',
        nombre: 'Administrador',
        email: 'admin@valdivia.cl',
        rolId: 'r0',
        rolNombre: 'Administrador',
        rolCodigo: 'ADMIN',
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['prevencion:eventos:cerrar'],
      },
      token: 'jwt-token',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: (p) => p === 'prevencion:eventos:cerrar',
      tieneAlgunPermiso: (ps) => ps.includes('prevencion:eventos:cerrar'),
      refrescarPerfil: vi.fn(),
    };

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(AuthContext.Provider, { value: mockAuth }, children);

    const { result } = renderHook(() => usePuedeCerrarPrevencion(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('retorna false si AuthContext autenticado no tiene permiso prevencion:eventos:cerrar', () => {
    const mockAuth: AuthContextValue = {
      usuario: {
        id: 'u2',
        rut: '22222222-2',
        nombre: 'Supervisor',
        email: 'supervisor@valdivia.cl',
        rolId: 'r2',
        rolNombre: 'Supervisor',
        rolCodigo: 'SUPERVISOR',
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: ['prevencion:eventos:leer'],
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

    const { result } = renderHook(() => usePuedeCerrarPrevencion(), { wrapper });
    expect(result.current).toBe(false);
  });

  it('usa SimulatedSessionContext como fallback cuando no hay AuthContext autenticado', () => {
    const mockSim = {
      usuarioActivo: { id: 'sim-1', esAdmin: false },
      hasPermission: (p: string) => p === 'prevencion:eventos:cerrar',
    } as unknown as SimulatedSessionContextValue;

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(SimulatedSessionContext.Provider, { value: mockSim }, children);

    const { result } = renderHook(() => usePuedeCerrarPrevencion(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('retorna false en simulación si el usuario no es admin ni posee el permiso', () => {
    const mockSim = {
      usuarioActivo: { id: 'sim-2', esAdmin: false },
      hasPermission: () => false,
    } as unknown as SimulatedSessionContextValue;

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(SimulatedSessionContext.Provider, { value: mockSim }, children);

    const { result } = renderHook(() => usePuedeCerrarPrevencion(), { wrapper });
    expect(result.current).toBe(false);
  });
});
