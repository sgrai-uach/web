import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RolCard from '@/components/admin/roles-permisos/RolCard';
import type { RolItem } from '@/types/seguridad';

describe('RolCard - Protección de eliminación de rol Administrador', () => {
  const baseRol: RolItem = {
    id: '20000000-0000-4000-8000-000000000002',
    nombre: 'Supervisor',
    descripcion: 'Rol operativo',
    activo: true,
    esSistema: true,
    cantidadPermisos: 2,
    permisos: [],
    creadoEn: '2026-12-21T00:00:00.000Z',
    actualizadoEn: '2026-12-21T00:00:00.000Z',
  };

  it('no muestra botón eliminar para el rol Administrador incluso con puedeEliminar=true', () => {
    const adminRol: RolItem = {
      ...baseRol,
      id: '20000000-0000-4000-8000-000000000001',
      nombre: 'Administrador',
    };
    const onEliminar = vi.fn();

    render(
      <RolCard
        rol={adminRol}
        onSeleccionar={vi.fn()}
        puedeEliminar={true}
        onEliminar={onEliminar}
      />
    );

    expect(screen.queryByRole('button', { name: /Eliminar rol Administrador/i })).not.toBeInTheDocument();
  });

  it('muestra botón eliminar para otros roles (incluidos roles de sistema no Administrador) cuando puedeEliminar=true', () => {
    const onEliminar = vi.fn();

    render(
      <RolCard
        rol={baseRol}
        onSeleccionar={vi.fn()}
        puedeEliminar={true}
        onEliminar={onEliminar}
      />
    );

    const btn = screen.getByRole('button', { name: /Eliminar rol Supervisor/i });
    fireEvent.click(btn);
    expect(onEliminar).toHaveBeenCalledWith(baseRol);
  });
});
