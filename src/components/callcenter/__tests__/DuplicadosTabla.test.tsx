import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DuplicadosTabla from '../DuplicadosTabla';
import type { DuplicadoItem } from '@/types/incidente-manual';

const MOCK_DUPLICADOS: DuplicadoItem[] = [
  {
    id: 'inc-2',
    codigo: 'INC-2026-0002',
    tipoAfectacion: 'Inundación',
    estado: 'EN_ATENCION',
    distanciaMetros: 120,
    creadoEn: '2026-12-25T10:00:00Z',
  },
  {
    id: 'inc-1',
    codigo: 'INC-2026-0001',
    tipoAfectacion: 'Caída de árbol',
    estado: 'REPORTADO',
    distanciaMetros: 45,
    creadoEn: '2026-12-25T11:00:00Z',
  },
];

describe('DuplicadosTabla', () => {
  it('renderiza los duplicados ordenados inicialmente por distancia y permite reordenar por código', () => {
    render(<DuplicadosTabla coincidencias={MOCK_DUPLICADOS} />);

    const filasInicial = screen.getAllByRole('row').slice(1);
    expect(filasInicial[0]).toHaveTextContent('INC-2026-0001');
    expect(filasInicial[1]).toHaveTextContent('INC-2026-0002');

    fireEvent.click(screen.getByRole('button', { name: 'Código' }));

    const filasPorCodigoAsc = screen.getAllByRole('row').slice(1);
    expect(filasPorCodigoAsc[0]).toHaveTextContent('INC-2026-0001');

    fireEvent.click(screen.getByRole('button', { name: 'Código' }));

    const filasPorCodigoDesc = screen.getAllByRole('row').slice(1);
    expect(filasPorCodigoDesc[0]).toHaveTextContent('INC-2026-0002');
    expect(filasPorCodigoDesc[1]).toHaveTextContent('INC-2026-0001');
  });
});
