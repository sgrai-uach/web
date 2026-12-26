import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import TableRowActions from '../TableRowActions';

describe('TableRowActions', () => {
  it('renderiza botones icono en modo icon con aria-label, title y espaciadores placeholder', () => {
    const onEditar = vi.fn();
    const onEliminar = vi.fn();

    const { container } = render(
      <TableRowActions
        mode="icon"
        actions={[
          {
            id: 'editar',
            label: 'Editar',
            ariaLabel: 'Editar registro 1',
            title: 'Editar registro 1',
            icon: <Pencil size={15} />,
            tone: 'primary',
            onClick: onEditar,
          },
          {
            id: 'espaciador',
            label: 'Estado',
            placeholder: true,
          },
          {
            id: 'eliminar',
            label: 'Eliminar',
            ariaLabel: 'Eliminar registro 1',
            icon: <Trash2 size={15} />,
            tone: 'danger',
            onClick: onEliminar,
          },
        ]}
      />
    );

    const btnEditar = screen.getByRole('button', { name: 'Editar registro 1' });
    expect(btnEditar).toHaveAttribute('title', 'Editar registro 1');
    expect(btnEditar.textContent).toBe('');

    const placeholders = container.querySelectorAll('span[aria-hidden="true"]');
    expect(placeholders.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(btnEditar);
    expect(onEditar).toHaveBeenCalledTimes(1);
  });

  it('detiene propagación al hacer clic sobre acciones dentro de una fila interactiva', () => {
    const onRowClick = vi.fn();
    const onActionClick = vi.fn();

    render(
      <table>
        <tbody>
          <tr onClick={onRowClick}>
            <td>
              <TableRowActions
                mode="labeled"
                actions={[
                  {
                    id: 'detalle',
                    label: 'Ver detalle',
                    icon: <Eye size={14} />,
                    onClick: onActionClick,
                  },
                ]}
              />
            </td>
          </tr>
        </tbody>
      </table>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ver detalle' }));
    expect(onActionClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('renderiza enlaces cuando se provee href habilitado y botón deshabilitado cuando disabled es true', () => {
    render(
      <TableRowActions
        mode="icon"
        actions={[
          {
            id: 'ver',
            label: 'Ver',
            ariaLabel: 'Ver detalle link',
            icon: <Eye size={15} />,
            href: '/ejemplo/1',
          },
          {
            id: 'editar',
            label: 'Editar',
            ariaLabel: 'Editar bloqueado',
            title: 'No disponible',
            icon: <Pencil size={15} />,
            disabled: true,
          },
        ]}
      />
    );

    expect(screen.getByRole('link', { name: 'Ver detalle link' })).toHaveAttribute(
      'href',
      '/ejemplo/1'
    );
    const btnDisabled = screen.getByRole('button', { name: 'Editar bloqueado' });
    expect(btnDisabled).toBeDisabled();
  });
});
