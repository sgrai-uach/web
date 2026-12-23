import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRegistrarEmpleado } from '../useRegistrarEmpleado';
import { useEmpleadoForm } from '../useEmpleadoForm';
import { empleadosService } from '@/services/empleadosService';
import type { CatalogosResponse, EmpleadoUsuario } from '@/types/empleados';

const mockCatalogos: CatalogosResponse = {
  roles: [
    { id: 'rol-enc', codigo: 'ENCARGADO', nombre: 'Encargado de Operaciones', esGlobal: true },
    { id: 'rol-lider', codigo: 'LIDER_CUADRANTE', nombre: 'Líder de Cuadrante', esGlobal: false },
  ],
  cuadrantes: [
    { id: '30000000-0000-4000-8000-000000000001', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
  ],
  especialidades: [],
  cargos: [],
};

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    catalogos: mockCatalogos,
    cargando: false,
  }),
}));

describe('Reglas de rol global (esGlobal) en alta y edición de empleados', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('useRegistrarEmpleado permite crear un funcionario con rol global enviando cuadrante_id: null', async () => {
    const createSpy = vi
      .spyOn(empleadosService, 'createEmpleado')
      .mockResolvedValueOnce({ usuario_id: 'u-1' } as unknown as EmpleadoUsuario);

    const { result } = renderHook(() =>
      useRegistrarEmpleado({ initialCatalogos: mockCatalogos })
    );

    act(() => {
      result.current.setRut('12345678-5');
      result.current.setNombres('Ana');
      result.current.setApellidos('Gómez');
      result.current.setEmail('ana.gomez@valdivia.cl');
      result.current.setTelefono('+56912345678');
      result.current.setPassword('Valdivia2026!');
      result.current.setRolId('rol-enc');
    });

    await act(async () => {
      await result.current.handleSubmit();
    });

    expect(result.current.esRolGlobal).toBe(true);
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        rol_id: 'rol-enc',
        cuadrante_id: null,
      })
    );
  });

  it('useEmpleadoForm exige seleccionar cuadrante al cambiar un funcionario de rol global a no global', async () => {
    const updateSpy = vi
      .spyOn(empleadosService, 'updateEmpleado')
      .mockResolvedValueOnce({} as unknown as EmpleadoUsuario);

    const empleadoGlobal: EmpleadoUsuario = {
      usuario_id: 'u-enc',
      rut: '33333333-3',
      nombres: 'Encargado',
      apellidos: 'Operaciones',
      email: 'encargado@valdivia.cl',
      telefono: '+56912345678',
      usuario_activo: true,
      fecha_ingreso: '2026-01-01',
      fecha_salida: null,
      rol_id: 'rol-enc',
      rol_codigo: 'ENCARGADO',
      rol_nombre: 'Encargado de Operaciones',
      cuadrante_id: null,
      cuadrante_codigo: null,
      cuadrante_nombre: null,
      es_personal: false,
      personal_id: null,
      especialidad: null,
      cargo: null,
      estado_operativo: 'disponible',
      disponible_terreno: null,
      observaciones: null,
    };

    const { result } = renderHook(() =>
      useEmpleadoForm({ usuario: empleadoGlobal, onEmpleadoActualizado: vi.fn() })
    );

    act(() => {
      result.current.setRolId('rol-lider');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent);
    });

    expect(updateSpy).not.toHaveBeenCalled();
    expect(result.current.errorMsg).toContain('cuadrante');

    act(() => {
      result.current.setCuadranteId('30000000-0000-4000-8000-000000000001');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent);
    });

    expect(updateSpy).toHaveBeenCalledWith(
      'u-enc',
      expect.objectContaining({
        rol_id: 'rol-lider',
        cuadrante_id: '30000000-0000-4000-8000-000000000001',
      })
    );
  });
});
