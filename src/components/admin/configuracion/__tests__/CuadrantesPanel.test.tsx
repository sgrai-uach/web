import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CuadrantesPanel from '../CuadrantesPanel';
import type { CuadranteConfigItem } from '@/types/sistema';

const PENTAGONO_VALIDO = [
  { latitud: -39.8, longitud: -73.25 },
  { latitud: -39.8, longitud: -73.22 },
  { latitud: -39.815, longitud: -73.21 },
  { latitud: -39.83, longitud: -73.22 },
  { latitud: -39.83, longitud: -73.25 },
];

vi.mock('../CuadrantePolygonEditorMap', () => ({
  default: function MockEditorMap({
    coordenadas,
    onChangeCoordenadas,
  }: {
    coordenadas: Array<{ latitud: number; longitud: number }>;
    onChangeCoordenadas: (coords: Array<{ latitud: number; longitud: number }>) => void;
  }) {
    return (
      <div data-testid="mock-polygon-editor">
        <span>Pines: {coordenadas.length}</span>
        <button
          type="button"
          onClick={() => {
            const nextPt = PENTAGONO_VALIDO[coordenadas.length % PENTAGONO_VALIDO.length];
            onChangeCoordenadas([...coordenadas, nextPt]);
          }}
        >
          Simular Pin Mapa
        </button>
      </div>
    );
  },
}));

const MOCK_CUADRANTES: CuadranteConfigItem[] = [
  {
    id: '30000000-0000-4000-8000-000000000001',
    codigo: 'CUA_NORTE',
    nombre: 'Cuadrante Norte',
    descripcion: 'Las Ánimas',
    color: '#0072B2',
    textura: 'DIAGONAL_DER',
    activo: true,
    coordenadas: [
      { latitud: -39.8, longitud: -73.25 },
      { latitud: -39.8, longitud: -73.22 },
      { latitud: -39.82, longitud: -73.22 },
      { latitud: -39.82, longitud: -73.25 },
    ],
    totalReferencias: 2,
    creadoEn: '2026-12-21T11:00:00.000Z',
  },
];

describe('CuadrantesPanel', () => {
  it('renderiza la lista de cuadrantes y permite crear con >= 4 coordenadas (incluyendo > 4)', async () => {
    const onCrear = vi.fn().mockResolvedValue(true);
    const onActualizar = vi.fn().mockResolvedValue(true);
    const onEliminar = vi.fn().mockResolvedValue(true);

    render(
      <CuadrantesPanel
        cuadrantes={MOCK_CUADRANTES}
        cargando={false}
        puedeEditar={true}
        onCrear={onCrear}
        onActualizar={onActualizar}
        onEliminar={onEliminar}
      />
    );

    expect(screen.getByText('Cuadrante Norte')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Nuevo Cuadrante/i }));

    fireEvent.change(screen.getByLabelText(/Nombre \*/i), {
      target: { value: 'Cuadrante Oriente' },
    });

    const btnCrear = screen.getByRole('button', { name: /Crear Cuadrante/i });
    expect(btnCrear).toBeDisabled();

    // Agregar 5 pines (sin límite máximo, >= 4 requerido)
    const btnPin = screen.getByRole('button', { name: /Simular Pin Mapa/i });
    fireEvent.click(btnPin);
    fireEvent.click(btnPin);
    fireEvent.click(btnPin);
    expect(btnCrear).toBeDisabled();

    fireEvent.click(btnPin);
    fireEvent.click(btnPin);
    expect(btnCrear).not.toBeDisabled();

    fireEvent.click(btnCrear);

    await waitFor(() => {
      expect(onCrear).toHaveBeenCalledTimes(1);
    });
    expect(onCrear.mock.calls[0][0].coordenadas).toHaveLength(5);
    expect(onCrear.mock.calls[0][0].codigo).toBe('CUA_ORIENTE');
  });

  it('solicita confirmación antes de eliminar un cuadrante', () => {
    const onCrear = vi.fn().mockResolvedValue(true);
    const onActualizar = vi.fn().mockResolvedValue(true);
    const onEliminar = vi.fn().mockResolvedValue(true);

    render(
      <CuadrantesPanel
        cuadrantes={MOCK_CUADRANTES}
        cargando={false}
        puedeEditar={true}
        onCrear={onCrear}
        onActualizar={onActualizar}
        onEliminar={onEliminar}
      />
    );

    const btnEliminar = screen.getByRole('button', { name: /Eliminar Cuadrante Norte/i });
    expect(btnEliminar).toBeInTheDocument();
    fireEvent.click(btnEliminar);
    expect(onEliminar).not.toHaveBeenCalled();
  });

  it('ordena los cuadrantes por código y nombre usando SortableTableHeader', () => {
    const cuadrantesOrdenTest: CuadranteConfigItem[] = [
      {
        ...MOCK_CUADRANTES[0],
        id: 'cua-sur',
        codigo: 'CUA_SUR',
        nombre: 'Cuadrante Sur',
      },
      {
        ...MOCK_CUADRANTES[0],
        id: 'cua-costa',
        codigo: 'CUA_COSTA',
        nombre: 'Cuadrante Costa',
      },
    ];

    render(
      <CuadrantesPanel
        cuadrantes={cuadrantesOrdenTest}
        cargando={false}
        puedeEditar={true}
        onCrear={vi.fn().mockResolvedValue(true)}
        onActualizar={vi.fn().mockResolvedValue(true)}
        onEliminar={vi.fn().mockResolvedValue(true)}
      />
    );

    const filasAntes = screen.getAllByRole('row').slice(1);
    expect(filasAntes[0]).toHaveTextContent('CUA_COSTA');
    expect(filasAntes[1]).toHaveTextContent('CUA_SUR');

    fireEvent.click(screen.getByRole('button', { name: 'Código' }));

    const filasDespues = screen.getAllByRole('row').slice(1);
    expect(filasDespues[0]).toHaveTextContent('CUA_SUR');
    expect(filasDespues[1]).toHaveTextContent('CUA_COSTA');

    fireEvent.click(screen.getByRole('button', { name: 'Nombre' }));

    const filasPorNombre = screen.getAllByRole('row').slice(1);
    expect(filasPorNombre[0]).toHaveTextContent('Cuadrante Costa');
    expect(filasPorNombre[1]).toHaveTextContent('Cuadrante Sur');
  });

  it('solicita confirmación antes de desactivar un cuadrante', async () => {
    const onActualizar = vi.fn().mockResolvedValue(true);

    render(
      <CuadrantesPanel
        cuadrantes={MOCK_CUADRANTES}
        cargando={false}
        puedeEditar={true}
        onCrear={vi.fn().mockResolvedValue(true)}
        onActualizar={onActualizar}
        onEliminar={vi.fn().mockResolvedValue(true)}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Desactivar Cuadrante Norte/i }));
    expect(onActualizar).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent(/Confirmar desactivación/i);

    fireEvent.click(screen.getByRole('button', { name: /Confirmar Desactivación/i }));
    await waitFor(() => {
      expect(onActualizar).toHaveBeenCalledWith(MOCK_CUADRANTES[0].id, { activo: false });
    });
  });
});
