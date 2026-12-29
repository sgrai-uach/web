import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CuadrillasTabla from '../CuadrillasTabla';
import type { CuadrillaItem } from '@/types/cuadrilla';

describe('CuadrillasTabla (H81)', () => {
  const mockCuadrillas: CuadrillaItem[] = [
    {
      id: 'cuadrilla-1',
      nombre: 'Cuadrilla Vías y Despeje',
      estado: 'DISPONIBLE',
      cuadrante: { id: 'del-1', nombre: 'Norte' },
      delegado: { id: 'u-1', nombre: 'Carlos Delegado', email: 'carlos@valdivia.cl', rut: '15.111.222-3' },
      recursos: [
        {
          id: 'rec-1',
          recursoId: 'r-1',
          nombre: 'Camioneta 4x4',
          cantidadAsignada: 1,
          esIndividual: true,
        },
      ],
      trabajadores: [
        {
          id: 'trab-1',
          personalId: 'p-1',
          usuarioId: 'u-2',
          nombre: 'Pedro Obrero',
          cargo: 'Motosierrista',
          especialidad: 'Poda',
          asignadoEn: '2026-10-24T12:00:00.000Z',
        },
      ],
      creadoEn: '2026-10-24T12:00:00.000Z',
    },
    {
      id: 'cuadrilla-2',
      nombre: 'Cuadrilla Costa en Terreno',
      estado: 'EN_MISION',
      cuadrante: { id: 'del-2', nombre: 'Costa' },
      delegado: { id: 'u-3', nombre: 'Matías Oyarzún', email: 'matias@valdivia.cl', rut: '18.123.789-4' },
      recursos: [],
      trabajadores: [],
      creadoEn: '2026-10-25T08:00:00.000Z',
    },
  ];

  it('debe renderizar las cuadrillas con su nombre, delegado y badges de estado', () => {
    render(
      <CuadrillasTabla
        cuadrillas={mockCuadrillas}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={vi.fn()}
        puedeEditar={true}
      />
    );

    expect(screen.getByText('Cuadrilla Vías y Despeje')).toBeDefined();
    expect(screen.getByText('Carlos Delegado')).toBeDefined();
    expect(screen.getByText('Disponible')).toBeDefined();

    expect(screen.getByText('Cuadrilla Costa en Terreno')).toBeDefined();
    expect(screen.getByText('Matías Oyarzún')).toBeDefined();
    expect(screen.getByText('En misión')).toBeDefined();
  });

  it('debe bloquear y deshabilitar el botón de editar ante cuadrillas en estado EN_MISION', () => {
    const onEditar = vi.fn();
    render(
      <CuadrillasTabla
        cuadrillas={mockCuadrillas}
        cargando={false}
        onEditarCuadrilla={onEditar}
        onVerDetalle={vi.fn()}
        puedeEditar={true}
      />
    );

    const botonesEditar = screen.getAllByRole('button', { name: /editar/i });
    expect(botonesEditar).toHaveLength(2);

    // Primer botón (DISPONIBLE): habilitado
    expect(botonesEditar[0]).not.toBeDisabled();
    fireEvent.click(botonesEditar[0]);
    expect(onEditar).toHaveBeenCalledWith(mockCuadrillas[0]);

    // Segundo botón (EN_MISION): deshabilitado
    expect(botonesEditar[1]).toBeDisabled();
    fireEvent.click(botonesEditar[1]);
    expect(onEditar).toHaveBeenCalledTimes(1); // No vuelve a ejecutarse
  });

  it('debe permitir invocar el visor de detalle al hacer clic en Detalle', () => {
    const onDetalle = vi.fn();
    render(
      <CuadrillasTabla
        cuadrillas={mockCuadrillas}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={onDetalle}
        puedeEditar={true}
      />
    );

    const botonesDetalle = screen.getAllByRole('button', { name: /detalle/i });
    fireEvent.click(botonesDetalle[0]);
    expect(onDetalle).toHaveBeenCalledWith(mockCuadrillas[0]);
  });

  it('debe abrir el drawer al hacer clic sobre la fila completa (CA-3)', () => {
    const onDetalle = vi.fn();
    render(
      <CuadrillasTabla
        cuadrillas={mockCuadrillas}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={onDetalle}
        puedeEditar={true}
      />
    );

    const fila = screen.getByText('Cuadrilla Vías y Despeje').closest('tr');
    expect(fila).not.toBeNull();
    fireEvent.click(fila as HTMLElement);
    expect(onDetalle).toHaveBeenCalledWith(mockCuadrillas[0]);
  });

  it('no debe propagar el clic de los botones de acción hacia la fila', () => {
    const onDetalle = vi.fn();
    const onEditar = vi.fn();
    render(
      <CuadrillasTabla
        cuadrillas={[mockCuadrillas[0]]}
        cargando={false}
        onEditarCuadrilla={onEditar}
        onVerDetalle={onDetalle}
        puedeEditar={true}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /editar/i }));
    expect(onEditar).toHaveBeenCalledTimes(1);
    expect(onDetalle).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /detalle/i }));
    expect(onDetalle).toHaveBeenCalledTimes(1);
  });

  it('debe renderizar el badge No disponible con etiqueta neutra', () => {
    const cuadrillaNoDisponible: CuadrillaItem = {
      ...mockCuadrillas[0],
      id: 'cuadrilla-3',
      nombre: 'Cuadrilla en Mantención',
      estado: 'NO_DISPONIBLE',
    };

    render(
      <CuadrillasTabla
        cuadrillas={[cuadrillaNoDisponible]}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={vi.fn()}
        puedeEditar={true}
      />
    );

    expect(screen.getByText('No disponible')).toBeDefined();
    expect(screen.queryByText('NO DISPONIBLE')).toBeNull();
  });

  it('debe mostrar el botón Limpiar filtros en el estado vacío con filtros activos', () => {
    const onLimpiar = vi.fn();
    render(
      <CuadrillasTabla
        cuadrillas={[]}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={vi.fn()}
        puedeEditar={true}
        tieneFiltrosActivos={true}
        onLimpiarFiltros={onLimpiar}
      />
    );

    const boton = screen.getByRole('button', { name: /limpiar filtros/i });
    fireEvent.click(boton);
    expect(onLimpiar).toHaveBeenCalledTimes(1);
  });

  it('debe renderizar la acción Desactivar cuando puedeEliminar es true', () => {
    const onDesactivar = vi.fn();
    render(
      <CuadrillasTabla
        cuadrillas={mockCuadrillas}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={vi.fn()}
        onDesactivarCuadrilla={onDesactivar}
        puedeEditar={true}
        puedeEliminar={true}
      />
    );

    const botonesDesactivar = screen.getAllByRole('button', { name: /desactivar/i });
    expect(botonesDesactivar).toHaveLength(2);

    // Primer botón (DISPONIBLE): habilitado
    expect(botonesDesactivar[0]).not.toBeDisabled();
    fireEvent.click(botonesDesactivar[0]);
    expect(onDesactivar).toHaveBeenCalledWith(mockCuadrillas[0]);

    // Segundo botón (EN_MISION): deshabilitado
    expect(botonesDesactivar[1]).toBeDisabled();
    fireEvent.click(botonesDesactivar[1]);
    expect(onDesactivar).toHaveBeenCalledTimes(1); // No vuelve a ejecutarse
  });

  it('no debe renderizar el botón Desactivar cuando puedeEliminar es false', () => {
    render(
      <CuadrillasTabla
        cuadrillas={mockCuadrillas}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={vi.fn()}
        onDesactivarCuadrilla={vi.fn()}
        puedeEditar={true}
        puedeEliminar={false}
      />
    );

    expect(screen.queryByRole('button', { name: /desactivar/i })).not.toBeInTheDocument();
  });

  it('debe renderizar Sin cuadrante y Sin delegado asignado cuando cuadrante y delegado son null', () => {
    const cuadrillaSinRelaciones: CuadrillaItem = {
      ...mockCuadrillas[0],
      id: 'cuadrilla-null-rels',
      nombre: 'Cuadrilla Sin Cuadrante',
      cuadrante: null,
      delegado: null,
    };

    render(
      <CuadrillasTabla
        cuadrillas={[cuadrillaSinRelaciones]}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={vi.fn()}
        puedeEditar={true}
      />
    );

    expect(screen.getByText('Cuadrilla Sin Cuadrante')).toBeDefined();
    expect(screen.getByText('Sin cuadrante')).toBeDefined();
    expect(screen.getByText('Sin delegado asignado')).toBeDefined();
  });

  it('dispara onVerDetalle una sola vez al hacer clic en el nombre y soporta Enter en la fila', () => {
    const onDetalle = vi.fn();
    render(
      <CuadrillasTabla
        cuadrillas={[mockCuadrillas[0]]}
        cargando={false}
        onEditarCuadrilla={vi.fn()}
        onVerDetalle={onDetalle}
        puedeEditar={true}
      />
    );

    fireEvent.click(screen.getByText('Cuadrilla Vías y Despeje'));
    expect(onDetalle).toHaveBeenCalledTimes(1);

    const fila = screen.getByText('Cuadrilla Vías y Despeje').closest('tr') as HTMLElement;
    fireEvent.keyDown(fila, { key: 'Enter' });
    expect(onDetalle).toHaveBeenCalledTimes(2);
  });
});
