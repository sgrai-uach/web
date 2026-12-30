import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SortableTableHeader from '../SortableTableHeader';

describe('SortableTableHeader', () => {
  it('renderiza texto plano cuando no se entrega onSort', () => {
    render(
      <table>
        <thead>
          <tr>
            <SortableTableHeader label="Código" field="codigo" />
          </tr>
        </thead>
      </table>
    );

    expect(screen.getByText('Código')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('muestra aria-sort="none" cuando la columna está inactiva y llama onSort al hacer clic', () => {
    const onSort = vi.fn();

    render(
      <table>
        <thead>
          <tr>
            <SortableTableHeader
              label="Código"
              field="codigo"
              activeField="creadoEn"
              direction="desc"
              onSort={onSort}
            />
          </tr>
        </thead>
      </table>
    );

    const btn = screen.getByRole('button', { name: 'Código' });
    expect(btn.closest('th')).toHaveAttribute('aria-sort', 'none');

    fireEvent.click(btn);
    expect(onSort).toHaveBeenCalledWith('codigo');
  });

  it('refleja aria-sort ascending y descending cuando la columna está activa', () => {
    const onSort = vi.fn();
    const { rerender } = render(
      <table>
        <thead>
          <tr>
            <SortableTableHeader
              label="Fecha"
              field="creadoEn"
              activeField="creadoEn"
              direction="asc"
              onSort={onSort}
            />
          </tr>
        </thead>
      </table>
    );

    expect(screen.getByRole('button', { name: 'Fecha' }).closest('th')).toHaveAttribute(
      'aria-sort',
      'ascending'
    );

    rerender(
      <table>
        <thead>
          <tr>
            <SortableTableHeader
              label="Fecha"
              field="creadoEn"
              activeField="creadoEn"
              direction="desc"
              onSort={onSort}
            />
          </tr>
        </thead>
      </table>
    );

    expect(screen.getByRole('button', { name: 'Fecha' }).closest('th')).toHaveAttribute(
      'aria-sort',
      'descending'
    );
  });
});
