import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CrearRolModal from '../CrearRolModal';
import RolDetalleInfo from '../drawer/RolDetalleInfo';
import * as seguridadService from '@/services/seguridadService';

const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({
    showSuccess: mockShowSuccess,
    showError: mockShowError,
  }),
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    cuadrantes: [
      { id: '30000000-0000-4000-8000-000000000001', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
      { id: '30000000-0000-4000-8000-000000000002', codigo: 'CUA_SUR', nombre: 'Cuadrante Sur' },
    ],
  }),
}));

describe('Alcance Global de Roles (CrearRolModal y RolDetalleInfo)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(seguridadService, 'obtenerCatalogoPermisos').mockResolvedValue([]);
  });

  it('CrearRolModal envía esGlobal: true cuando se marca la opción de Rol global', async () => {
    const onConfirmar = vi.fn().mockResolvedValue(true);

    render(
      <CrearRolModal
        abierto={true}
        guardando={false}
        usuarioId="u-admin"
        onCerrar={vi.fn()}
        onConfirmar={onConfirmar}
      />
    );

    fireEvent.change(screen.getByLabelText(/Nombre del Rol/i), {
      target: { value: 'Coordinador Comunal' },
    });
    fireEvent.click(screen.getByLabelText(/Rol global/i));
    fireEvent.click(screen.getByRole('button', { name: /Crear Rol/i }));

    await waitFor(() => {
      expect(onConfirmar).toHaveBeenCalledWith(
        expect.objectContaining({
          nombre: 'Coordinador Comunal',
          esGlobal: true,
        })
      );
    });
  });

  it('RolDetalleInfo permite cambiar un rol personalizado de Global a Por Cuadrante manejando 409 con cuadranteIdPorDefecto', async () => {
    const onRolActualizado = vi.fn();
    const error409 = Object.assign(new Error('Usuarios sin cuadrante'), {
      status: 409,
      usuariosSinCuadrante: 2,
    });

    const patchSpy = vi
      .spyOn(seguridadService, 'actualizarAlcanceRol')
      .mockRejectedValueOnce(error409)
      .mockResolvedValueOnce({
        message: 'OK',
        usuariosActualizados: 2,
        data: {
          id: 'rol-custom-1',
          nombre: 'Coordinador',
          descripcion: null,
          activo: true,
          esSistema: false,
          esGlobal: false,
          cantidadPermisos: 0,
          permisos: [],
          creadoEn: new Date().toISOString(),
          actualizadoEn: new Date().toISOString(),
        },
      });

    render(
      <RolDetalleInfo
        rol={{
          id: 'rol-custom-1',
          nombre: 'Coordinador',
          descripcion: null,
          activo: true,
          esSistema: false,
          esGlobal: true,
          cantidadPermisos: 0,
          permisos: [],
          creadoEn: new Date().toISOString(),
          actualizadoEn: new Date().toISOString(),
        }}
        onRolActualizado={onRolActualizado}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Cambiar a Por Cuadrante/i }));

    await waitFor(() => {
      expect(screen.getByLabelText('Cuadrante por defecto')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('Cuadrante por defecto'), {
      target: { value: '30000000-0000-4000-8000-000000000001' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Asignar y Cambiar/i }));

    await waitFor(() => {
      expect(patchSpy).toHaveBeenLastCalledWith('rol-custom-1', {
        esGlobal: false,
        cuadranteIdPorDefecto: '30000000-0000-4000-8000-000000000001',
      });
      expect(onRolActualizado).toHaveBeenCalledTimes(1);
    });
  });
});
