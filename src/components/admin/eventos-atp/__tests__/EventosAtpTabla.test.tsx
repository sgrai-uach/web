import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import EventosAtpTabla from '../EventosAtpTabla';
import type { EventoAtpResumen } from '@/types/eventoAtp';

const eventoBase: EventoAtpResumen = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion: 'Sistema frontal con precipitaciones intensas.',
  tipoAmenaza: 'METEOROLOGICA',
  nivelAlerta: 'ROJA',
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO',
  cuadrantes: [
    {
      id: '30000000-0000-4000-8000-000000000001',
      codigo: 'CUA_NORTE',
      nombre: 'Cuadrante Norte',
    },
  ],
  creadoPorId: '00000000-0000-4000-8000-000000000001',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  totalVinculados: 14,
};

describe('EventosAtpTabla (H62)', () => {
  it('muestra las columnas requeridas y el badge temático de alerta', () => {
    render(
      <EventosAtpTabla
        eventos={[eventoBase]}
        basePath="/gestion/admin/eventos-atp"
        onSeleccionar={vi.fn()}
      />
    );

    expect(screen.getByText('ATP-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('Sistema Frontal Mayo 2026')).toBeInTheDocument();
    expect(screen.getByText(/Meteorológica/i)).toBeInTheDocument();
    expect(screen.getByText('Alerta Roja')).toBeInTheDocument();
    expect(screen.getByText('Cuadrante Norte')).toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
    const tabla = screen.getByRole('table', {
      name: 'Listado de Eventos de Alerta Temprana Preventiva',
    });
    expect(tabla.querySelector('caption')).toBeNull();
  });

  it('muestra alcance comunal cuando no hay cuadrantes', () => {
    render(
      <EventosAtpTabla
        eventos={[{ ...eventoBase, cuadrantes: [] }]}
        basePath="/admin/eventos-atp"
        onSeleccionar={vi.fn()}
      />
    );

    expect(screen.getByText('Comunal centralizado')).toBeInTheDocument();
  });

  it('abre el resumen al hacer clic o presionar Enter sobre la fila', () => {
    const onSeleccionar = vi.fn();
    render(
      <EventosAtpTabla
        eventos={[eventoBase]}
        basePath="/admin/eventos-atp"
        onSeleccionar={onSeleccionar}
      />
    );

    const fila = screen.getByRole('row', {
      name: /Ver resumen del Evento ATP ATP-2026-0001/i,
    });

    fireEvent.click(fila);
    fireEvent.keyDown(fila, { key: 'Enter' });
    fireEvent.keyDown(fila, { key: ' ' });

    expect(onSeleccionar).toHaveBeenCalledTimes(3);
  });

  it('muestra la acción de eliminación solo cuando se provee y no abre el drawer', () => {
    const onSeleccionar = vi.fn();
    const onEliminar = vi.fn();

    render(
      <EventosAtpTabla
        eventos={[eventoBase]}
        basePath="/admin/eventos-atp"
        onSeleccionar={onSeleccionar}
        onEliminar={onEliminar}
      />
    );

    const boton = screen.getByRole('button', {
      name: /Eliminar el Evento ATP ATP-2026-0001/i,
    });

    fireEvent.click(boton);

    expect(onEliminar).toHaveBeenCalledWith(eventoBase);
    expect(onSeleccionar).not.toHaveBeenCalled();
  });

  it('oculta la acción de eliminación cuando no se provee el callback', () => {
    render(
      <EventosAtpTabla
        eventos={[eventoBase]}
        basePath="/admin/eventos-atp"
        onSeleccionar={vi.fn()}
      />
    );

    expect(
      screen.queryByRole('button', { name: /Eliminar el Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('conserva el enlace al detalle completo sin abrir el drawer', () => {
    const onSeleccionar = vi.fn();
    render(
      <EventosAtpTabla
        eventos={[eventoBase]}
        basePath="/admin/eventos-atp"
        onSeleccionar={onSeleccionar}
      />
    );

    const enlace = screen.getByRole('link', {
      name: /Ver detalle completo/i,
    });
    expect(enlace).toHaveAttribute(
      'href',
      `/admin/eventos-atp/${eventoBase.id}`
    );

    fireEvent.click(enlace);
    expect(onSeleccionar).not.toHaveBeenCalled();
  });

  it('muestra la acción Editar para eventos activos cuando el usuario puede editar', () => {
    const onSeleccionar = vi.fn();
    render(
      <EventosAtpTabla
        eventos={[eventoBase]}
        basePath="/gestion/admin/eventos-atp"
        puedeEditar
        onSeleccionar={onSeleccionar}
      />
    );

    const enlace = screen.getByTestId(
      `btn-editar-evento-atp-${eventoBase.id}`
    );
    expect(enlace).toHaveAttribute(
      'href',
      `/gestion/admin/eventos-atp/${eventoBase.id}/editar`
    );
    fireEvent.click(enlace);
    expect(onSeleccionar).not.toHaveBeenCalled();
  });

  it('muestra Editar deshabilitado en gris para eventos finalizados', () => {
    render(
      <EventosAtpTabla
        eventos={[{ ...eventoBase, estado: 'FINALIZADO' }]}
        basePath="/gestion/admin/eventos-atp"
        puedeEditar
        onSeleccionar={vi.fn()}
      />
    );

    const btnEditar = screen.getByTestId(`btn-editar-evento-atp-${eventoBase.id}`);
    expect(btnEditar).toBeInTheDocument();
    expect(btnEditar).toBeDisabled();
  });
});
