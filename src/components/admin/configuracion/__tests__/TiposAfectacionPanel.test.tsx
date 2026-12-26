import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TiposAfectacionPanel from '../TiposAfectacionPanel';
import type { TipoAfectacionConfigItem } from '@/types/sistema';

const MOCK_TIPOS: TipoAfectacionConfigItem[] = [
  {
    id: 'tipo-1',
    nombre: 'Inundación',
    descripcion: 'Anegamiento de calles o viviendas',
    activo: true,
    creadoEn: '2026-01-01T10:00:00Z',
    actualizadoEn: '2026-01-01T10:00:00Z',
  },
  {
    id: 'tipo-2',
    nombre: 'Caída de árbol',
    descripcion: 'Ramas o árboles sobre calzada',
    activo: false,
    creadoEn: '2026-01-02T10:00:00Z',
    actualizadoEn: '2026-01-02T10:00:00Z',
  },
];

describe('TiposAfectacionPanel', () => {
  it('filtra por búsqueda y estado usando FilterBar', () => {
    render(
      <TiposAfectacionPanel
        tipos={MOCK_TIPOS}
        cargando={false}
        puedeEditar={true}
        onCrear={vi.fn().mockResolvedValue(true)}
        onActualizar={vi.fn().mockResolvedValue(true)}
        onEliminar={vi.fn().mockResolvedValue(true)}
      />
    );

    expect(screen.getByText('Inundación')).toBeInTheDocument();
    expect(screen.getByText('Caída de árbol')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nuevo Tipo/i })).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    fireEvent.click(screen.getByRole('button', { name: 'Inactivos' }));

    expect(screen.queryByText('Inundación')).not.toBeInTheDocument();
    expect(screen.getByText('Caída de árbol')).toBeInTheDocument();
  });

  it('ordena los tipos de afectación por nombre al hacer clic en SortableTableHeader', () => {
    render(
      <TiposAfectacionPanel
        tipos={MOCK_TIPOS}
        cargando={false}
        puedeEditar={true}
        onCrear={vi.fn().mockResolvedValue(true)}
        onActualizar={vi.fn().mockResolvedValue(true)}
        onEliminar={vi.fn().mockResolvedValue(true)}
      />
    );

    const filasAsc = screen.getAllByRole('row').slice(1);
    expect(filasAsc[0]).toHaveTextContent('Caída de árbol');
    expect(filasAsc[1]).toHaveTextContent('Inundación');

    fireEvent.click(screen.getByRole('button', { name: 'Nombre' }));

    const filasDesc = screen.getAllByRole('row').slice(1);
    expect(filasDesc[0]).toHaveTextContent('Inundación');
    expect(filasDesc[1]).toHaveTextContent('Caída de árbol');
  });

  it('solicita confirmación antes de eliminar o desactivar un tipo de afectación', async () => {
    const onActualizar = vi.fn().mockResolvedValue(true);
    const onEliminar = vi.fn().mockResolvedValue(true);

    render(
      <TiposAfectacionPanel
        tipos={MOCK_TIPOS}
        cargando={false}
        puedeEditar={true}
        onCrear={vi.fn().mockResolvedValue(true)}
        onActualizar={onActualizar}
        onEliminar={onEliminar}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Desactivar Inundación' }));
    expect(onActualizar).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent(/Confirmar desactivación/i);

    fireEvent.click(screen.getByRole('button', { name: /Confirmar Desactivación/i }));
    await waitFor(() => {
      expect(onActualizar).toHaveBeenCalledWith('tipo-1', { activo: false });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Inundación' }));
    expect(onEliminar).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent(/Confirmar eliminación/i);

    fireEvent.click(screen.getByRole('button', { name: /Eliminar Tipo/i }));
    await waitFor(() => {
      expect(onEliminar).toHaveBeenCalledWith('tipo-1');
    });
  });
});
