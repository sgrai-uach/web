import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Select, type SelectOption } from '../Select';

describe('Select (Combobox institucional Flat UI con Portal)', () => {
  it('en modo searchable="auto" no muestra buscador con 6 o menos opciones seleccionables', () => {
    const options: SelectOption[] = [
      { value: '', label: '-- Seleccionar --' },
      { value: '1', label: 'Opción 1' },
      { value: '2', label: 'Opción 2' },
      { value: '3', label: 'Opción 3' },
      { value: '4', label: 'Opción 4' },
      { value: '5', label: 'Opción 5' },
      { value: '6', label: 'Opción 6' },
    ];

    render(<Select id="sel-corto" label="Prioridad" options={options} value="" onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: '-- Seleccionar --' }));
    expect(screen.getByRole('listbox', { name: 'Prioridad' })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Buscar en Prioridad/i)).not.toBeInTheDocument();
  });

  it('en modo searchable="auto" activa buscador automáticamente con más de 6 opciones', () => {
    const options: SelectOption[] = [
      { value: '', label: '-- Seleccionar --' },
      ...Array.from({ length: 7 }, (_, i) => ({ value: String(i + 1), label: `Recurso ${i + 1}` })),
    ];

    render(<Select id="sel-largo" label="Inventario" options={options} value="" onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: '-- Seleccionar --' }));
    expect(screen.getByLabelText(/Buscar en Inventario/i)).toBeInTheDocument();
  });

  it('con searchable={true} muestra buscador incluso con 2 opciones y filtra sin tildes ni orden exacto', () => {
    const selectedValues: string[] = [];
    const handleChange = vi.fn((e: React.ChangeEvent<HTMLSelectElement>) => {
      selectedValues.push(e.target.value);
    });
    const options: SelectOption[] = [
      { value: '', label: '-- Seleccionar recurso --' },
      {
        value: 'rec-1',
        label: 'Frazadas Térmicas Polar',
        description: 'Disp: 8',
        badges: [{ label: 'Bajo stock', tone: 'warning' }],
      },
      {
        value: 'rec-2',
        label: 'Camioneta Cuadrilla H41 Alfa',
        description: 'Disp: 1',
        badges: [{ label: 'Individual', tone: 'info' }],
        searchText: 'Patente H41-A1',
      },
    ];

    render(
      <Select
        id="sel-rec"
        label="Recurso adicional"
        searchable
        options={options}
        value=""
        onChange={handleChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '-- Seleccionar recurso --' }));

    const listbox = screen.getByRole('listbox', { name: 'Recurso adicional' });
    expect(within(listbox).getByText('Bajo stock')).toBeInTheDocument();
    expect(within(listbox).getByText('Disp: 8')).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Buscar en Recurso adicional/i);
    fireEvent.change(searchInput, { target: { value: 'polar frazadas termicas' } });

    expect(within(listbox).getByText('Frazadas Térmicas Polar')).toBeInTheDocument();
    expect(within(listbox).queryByText('Camioneta Cuadrilla H41 Alfa')).not.toBeInTheDocument();
    expect(within(listbox).queryByText('-- Seleccionar recurso --')).not.toBeInTheDocument();

    fireEvent.click(within(listbox).getByText('Frazadas Térmicas Polar'));
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(selectedValues).toEqual(['rec-1']);
  });

  it('soporta navegación por teclado (ArrowDown, Enter, Escape) y salta opciones disabled', () => {
    const selectedValues: string[] = [];
    const handleChange = vi.fn((e: React.ChangeEvent<HTMLSelectElement>) => {
      selectedValues.push(e.target.value);
    });
    const options: SelectOption[] = [
      { value: 'a', label: 'Alfa' },
      { value: 'b', label: 'Beta', disabled: true },
      { value: 'c', label: 'Gamma' },
    ];

    render(
      <Select
        id="sel-kb"
        label="Unidad"
        searchable
        options={options}
        value="a"
        onChange={handleChange}
      />
    );

    const trigger = screen.getByRole('button', { name: 'Alfa' });
    fireEvent.click(trigger);

    const searchInput = screen.getByLabelText(/Buscar en Unidad/i);
    fireEvent.keyDown(searchInput, { key: 'ArrowDown' });
    fireEvent.keyDown(searchInput, { key: 'Enter' });

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(selectedValues).toEqual(['c']);

    fireEvent.click(trigger);
    expect(screen.getByRole('listbox', { name: 'Unidad' })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText(/Buscar en Unidad/i), { key: 'Escape' });
    expect(screen.queryByRole('listbox', { name: 'Unidad' })).not.toBeInTheDocument();
  });

  it('permite limpiar selección cuando clearable={true}', () => {
    const selectedValues: string[] = [];
    const handleChange = vi.fn((e: React.ChangeEvent<HTMLSelectElement>) => {
      selectedValues.push(e.target.value);
    });
    const options: SelectOption[] = [
      { value: '', label: '-- Ninguno --' },
      { value: '1', label: 'Elemento Uno' },
    ];

    render(
      <Select
        id="sel-clear"
        label="Elemento"
        clearable
        options={options}
        value="1"
        onChange={handleChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar selección' }));
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(selectedValues).toEqual(['']);
  });

  it('mantiene compatibilidad con fireEvent.change sobre el select oculto y children JSX', () => {
    const handleChange = vi.fn();

    render(
      <Select id="sel-compat" label="Cuadrilla" value="" onChange={handleChange}>
        <option value="">-- Seleccionar --</option>
        <option value="cuad-1">{'Cuadrilla Norte'} ({'6'} integrantes)</option>
      </Select>
    );

    const hiddenSelect = screen.getByRole('combobox', { name: 'Cuadrilla' });
    fireEvent.change(hiddenSelect, { target: { value: 'cuad-1' } });
    expect(handleChange).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: '-- Seleccionar --' }));
    const listbox = screen.getByRole('listbox', { name: 'Cuadrilla' });
    expect(within(listbox).getByText('Cuadrilla Norte (6 integrantes)')).toBeInTheDocument();
  });

  it('no colisiona con getByLabelText sobre el select nativo sincronizado', () => {
    const handleChange = vi.fn();
    render(
      <Select
        id="sel-unique"
        label="Evento ATP"
        clearable
        searchable
        value="atp-1"
        onChange={handleChange}
        options={[
          { value: '', label: 'Ninguno' },
          { value: 'atp-1', label: 'Temporal Julio' },
        ]}
      />
    );

    const uniqueControl = screen.getByLabelText(/Evento ATP/i);
    expect(uniqueControl.tagName).toBe('SELECT');
  });

  it('detiene la propagación de Escape en captura para no cerrar un Modal padre', () => {
    const windowEscapeListener = vi.fn();
    window.addEventListener('keydown', windowEscapeListener);

    try {
      render(
        <Select
          id="sel-esc"
          label="Recurso"
          searchable
          value=""
          onChange={vi.fn()}
          options={[
            { value: '', label: '-- Seleccionar --' },
            { value: 'r1', label: 'Frazada' },
          ]}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: '-- Seleccionar --' }));
      expect(screen.getByRole('listbox', { name: 'Recurso' })).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'Escape' });

      expect(screen.queryByRole('listbox', { name: 'Recurso' })).not.toBeInTheDocument();
      expect(windowEscapeListener).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('keydown', windowEscapeListener);
    }
  });
});
