import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PatrullasTabla } from '../PatrullasTabla';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';

const mockPatrullas: PatrullaVerificadoraDTO[] = [
  {
    id: 'pat-1',
    codigo: 'PV-COSTA-01',
    nombre: 'Patrulla Costa 1',
    estado: 'DISPONIBLE',
    cuadrante: { id: 'c1', nombre: 'Costa', codigo: 'CUA_COSTA' },
    lider: {
      id: 'u1',
      nombre: 'María López',
      email: 'maria@valdivia.cl',
      rut: '12345678-5',
      telefono: '+56912345678',
    },
    vehiculo: {
      id: 'v1',
      nombre: 'Camioneta 4x4',
      detalles: { patente: 'ABCD-12' },
      estado: 'DISPONIBLE',
    },
    integrantes: [
      { id: 'i1', nombre: 'María López' },
      { id: 'i2', nombre: 'Juan Pérez' },
    ],
    misionActiva: null,
  },
  {
    id: 'pat-2',
    codigo: 'PV-SUR-02',
    nombre: 'Patrulla Sur 2',
    estado: 'EN_VERIFICACION',
    cuadrante: { id: 'c2', nombre: 'Sur', codigo: 'CUA_SUR' },
    integrantes: [],
    misionActiva: {
      id: 'mis-99',
      codigo: 'MIS-2026-0099',
      titulo: 'Verificar anegamiento',
      tipoMision: 'VERIFICACION',
      estado: 'EN_CURSO',
      prioridad: 'ALTA',
      incidenteId: 'inc-55',
      incidenteCodigo: 'INC-2026-0055',
    },
  },
];

describe('PatrullasTabla', () => {
  it('renderiza columnas estándar, ordenamiento y bloquea edición/desactivación en misión activa', () => {
    const onVerDetalle = vi.fn();
    const onEditar = vi.fn();
    const onDesactivar = vi.fn();
    const onOrdenar = vi.fn();

    render(
      <PatrullasTabla
        patrullas={mockPatrullas}
        onVerDetalle={onVerDetalle}
        onEditar={onEditar}
        puedeEditar
        onDesactivar={onDesactivar}
        puedeDesactivar
        ordenarPor="nombre"
        orden="asc"
        onOrdenar={onOrdenar}
      />
    );

    expect(screen.getByTestId('patrullas-tabla')).toBeInTheDocument();
    expect(screen.getByText('Patrulla Costa 1')).toBeInTheDocument();
    expect(screen.getByText('Código: PV-COSTA-01')).toBeInTheDocument();
    expect(screen.getByText('Camioneta 4x4 (ABCD-12)')).toBeInTheDocument();
    expect(screen.getByText('Despliegue pedestre')).toBeInTheDocument();

    expect(screen.getByTestId('btn-editar-patrulla-pat-1')).not.toBeDisabled();
    expect(screen.getByTestId('btn-editar-patrulla-pat-2')).toBeDisabled();
    expect(screen.getByTestId('btn-desactivar-patrulla-pat-2')).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Patrulla Verificadora/i }));
    expect(onOrdenar).toHaveBeenCalledWith('nombre');

    fireEvent.click(screen.getByTestId('patrulla-row-pat-1'));
    expect(onVerDetalle).toHaveBeenCalledWith(mockPatrullas[0]);
  });

  it('los enlaces de misión e incidente no propagan el click a la fila', () => {
    const onVerDetalle = vi.fn();
    const onSelectMision = vi.fn();
    const onSelectIncidente = vi.fn();

    render(
      <PatrullasTabla
        patrullas={mockPatrullas}
        compact
        onVerDetalle={onVerDetalle}
        onSelectMision={onSelectMision}
        onSelectIncidente={onSelectIncidente}
      />
    );

    fireEvent.click(screen.getByTestId('link-mision-MIS-2026-0099'));
    expect(onSelectMision).toHaveBeenCalledWith('mis-99');
    expect(onVerDetalle).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('link-incidente-INC-2026-0055'));
    expect(onSelectIncidente).toHaveBeenCalledWith('inc-55');
    expect(onVerDetalle).not.toHaveBeenCalled();
  });

  it('no muestra el título intermedio de la misión entre el chip de estado y los chips de misión/incidente', () => {
    const onVerDetalle = vi.fn();

    render(
      <PatrullasTabla
        patrullas={mockPatrullas}
        onVerDetalle={onVerDetalle}
      />
    );

    expect(screen.getByTestId('badge-estado-en_verificacion')).toHaveTextContent('En Verificación');
    expect(screen.getByTestId('link-mision-MIS-2026-0099')).toBeInTheDocument();
    expect(screen.getByTestId('link-incidente-INC-2026-0055')).toBeInTheDocument();
    expect(screen.queryByText('Verificar anegamiento')).not.toBeInTheDocument();

    fireEvent.keyDown(screen.getByTestId('patrulla-row-pat-1'), { key: 'Enter' });
    expect(onVerDetalle).toHaveBeenCalledWith(mockPatrullas[0]);
  });
});
