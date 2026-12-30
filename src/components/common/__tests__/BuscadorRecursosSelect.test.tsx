import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BuscadorRecursosSelect, type RecursoOpcionItem } from '../BuscadorRecursosSelect';

describe('BuscadorRecursosSelect', () => {
  const mockRecursos: RecursoOpcionItem[] = [
    {
      id: 'rec-camioneta',
      nombre: 'Camioneta Toyota Hilux 4x4 Patrulla Norte',
      cantidadDisponible: 1,
      cantidadInventario: 1,
      cantidadEnUso: 0,
      esIndividual: true,
      estado: 'DISPONIBLE',
    },
    {
      id: 'rec-motosierra',
      nombre: 'Motosierra Stihl MS 382 Profesional',
      cantidadDisponible: 4,
      cantidadInventario: 5,
      cantidadEnUso: 1,
      esIndividual: false,
      estado: 'DISPONIBLE',
    },
    {
      id: 'rec-sacos',
      nombre: 'Sacos de Arena de Contención Fluvial',
      cantidadDisponible: 190,
      cantidadInventario: 200,
      cantidadEnUso: 10,
      esIndividual: false,
      estado: 'DISPONIBLE',
    },
    {
      id: 'rec-camion-taller',
      nombre: 'Camión Aljibe Mercedes Benz',
      cantidadDisponible: 0,
      cantidadInventario: 1,
      cantidadEnUso: 0,
      esIndividual: true,
      estado: 'EN_MANTENCION',
    },
    {
      id: 'rec-sin-stock',
      nombre: 'Generador Eléctrico 5kVA',
      cantidadDisponible: 0,
      cantidadInventario: 2,
      cantidadEnUso: 2,
      esIndividual: false,
      estado: 'DISPONIBLE',
    },
  ];

  it('debe renderizar el input buscador con su placeholder y etiqueta accesible', () => {
    render(
      <BuscadorRecursosSelect
        recursos={mockRecursos}
        value=""
        onChange={vi.fn()}
        placeholder="Buscar insumos..."
        ariaLabel="Buscador de insumos"
      />
    );

    const input = screen.getByLabelText('Buscador de insumos');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Buscar insumos...');
  });

  it('debe desplegar la lista de opciones al enfocar el input y deduplicar por id', () => {
    render(
      <BuscadorRecursosSelect
        recursos={[...mockRecursos, mockRecursos[0]]}
        value=""
        onChange={vi.fn()}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByText(/Camioneta Toyota Hilux 4x4 Patrulla Norte/i)).toHaveLength(1);
    expect(screen.getByText(/Motosierra Stihl MS 382 Profesional/i)).toBeInTheDocument();
    expect(screen.getByText(/Sacos de Arena de Contención Fluvial/i)).toBeInTheDocument();
  });

  it('debe filtrar en tiempo real los recursos según el texto ingresado', () => {
    render(
      <BuscadorRecursosSelect
        recursos={mockRecursos}
        value=""
        onChange={vi.fn()}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'motosierra' } });

    expect(screen.getByText(/Motosierra Stihl MS 382 Profesional/i)).toBeInTheDocument();
    expect(screen.queryByText(/Camioneta Toyota Hilux/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Sacos de Arena/i)).not.toBeInTheDocument();
  });

  it('debe mostrar mensaje cuando no hay resultados que coincidan con la búsqueda', () => {
    render(
      <BuscadorRecursosSelect
        recursos={mockRecursos}
        value=""
        onChange={vi.fn()}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'helicoptero' } });

    expect(screen.getByText(/No se encontraron insumos que coincidan con "helicoptero"/i)).toBeInTheDocument();
  });

  it('debe llamar onChange con el ID del recurso al hacer clic en una opción disponible', () => {
    const handleChange = vi.fn();
    render(
      <BuscadorRecursosSelect
        recursos={mockRecursos}
        value=""
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);

    const opcionSacos = screen.getByText(/Sacos de Arena de Contención Fluvial/i);
    fireEvent.click(opcionSacos);

    expect(handleChange).toHaveBeenCalledWith('rec-sacos');
  });

  it('no debe permitir seleccionar recursos en mantención o sin stock', () => {
    const handleChange = vi.fn();
    render(
      <BuscadorRecursosSelect
        recursos={mockRecursos}
        value=""
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);

    const opcionTaller = screen.getByText(/Camión Aljibe Mercedes Benz/i);
    fireEvent.click(opcionTaller);
    expect(handleChange).not.toHaveBeenCalled();

    const opcionSinStock = screen.getByText(/Generador Eléctrico 5kVA/i);
    fireEvent.click(opcionSinStock);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('debe permitir limpiar la selección y cerrar con Escape', () => {
    const handleChange = vi.fn();
    render(
      <BuscadorRecursosSelect
        recursos={mockRecursos}
        value="rec-sacos"
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    const clearButton = screen.getByLabelText(/Quitar selección de insumo/i);
    fireEvent.click(clearButton);
    expect(handleChange).toHaveBeenCalledWith('');
  });

  it('no debe seleccionar un recurso deshabilitado al escribir su nombre exacto en el input', () => {
    const handleChange = vi.fn();
    render(
      <BuscadorRecursosSelect
        recursos={mockRecursos}
        value=""
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: 'Camión Aljibe Mercedes Benz' } });
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('no debe permitir seleccionar un activo individual en estado ASIGNADO o NO_DISPONIBLE', () => {
    const handleChange = vi.fn();
    const recursosConEstados: RecursoOpcionItem[] = [
      ...mockRecursos,
      {
        id: 'rec-asignado',
        nombre: 'Bomba Sumergible Honda',
        cantidadDisponible: 0,
        cantidadInventario: 1,
        cantidadEnUso: 1,
        esIndividual: true,
        estado: 'ASIGNADO',
      },
      {
        id: 'rec-no-disp',
        nombre: 'Camioneta F-150',
        cantidadDisponible: 0,
        cantidadInventario: 1,
        cantidadEnUso: 0,
        esIndividual: true,
        estado: 'NO_DISPONIBLE',
      },
    ];

    render(
      <BuscadorRecursosSelect
        recursos={recursosConEstados}
        value=""
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);

    fireEvent.click(screen.getByText(/Bomba Sumergible Honda/i));
    fireEvent.click(screen.getByText(/Camioneta F-150/i));
    expect(handleChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'Bomba Sumergible Honda' } });
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('debe bloquear individuales con cantidadEnUso >= 1 y recursos a granel en EN_MANTENCION o NO_DISPONIBLE (BUG-H33-WEB-05)', () => {
    const handleChange = vi.fn();
    const recursosRegla36: RecursoOpcionItem[] = [
      {
        id: 'rec-ind-en-uso',
        nombre: 'Radio Portátil VHF',
        cantidadDisponible: 0,
        cantidadInventario: 1,
        cantidadEnUso: 1,
        esIndividual: true,
        estado: 'DISPONIBLE',
      },
      {
        id: 'rec-granel-mant',
        nombre: 'Polietileno Rollo 50m',
        cantidadDisponible: 10,
        cantidadInventario: 10,
        cantidadEnUso: 0,
        esIndividual: false,
        estado: 'EN_MANTENCION',
      },
      {
        id: 'rec-granel-nodisp',
        nombre: 'Sal Industrial',
        cantidadDisponible: 25,
        cantidadInventario: 25,
        cantidadEnUso: 0,
        esIndividual: false,
        estado: 'NO_DISPONIBLE',
      },
    ];

    render(
      <BuscadorRecursosSelect
        recursos={recursosRegla36}
        value=""
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);

    fireEvent.click(screen.getByText(/Radio Portátil VHF/i));
    fireEvent.click(screen.getByText(/Polietileno Rollo 50m/i));
    fireEvent.click(screen.getByText(/Sal Industrial/i));
    expect(handleChange).not.toHaveBeenCalled();
    expect(screen.getByText('Asignado')).toBeInTheDocument();
    expect(screen.getByText('En Mantención')).toBeInTheDocument();
    expect(screen.getByText('No Disponible')).toBeInTheDocument();
  });

  it('permite buscar por patente o número de serie almacenados en detalles y los muestra como metadato', () => {
    const recursosConDetalles = [
      {
        id: 'rec-cam',
        nombre: 'Camioneta Municipal Alfa',
        esIndividual: true,
        cantidadDisponible: 1,
        estado: 'DISPONIBLE',
        detalles: { patente: 'KJLW-44', marca: 'Toyota', modelo: 'Hilux' },
      },
      {
        id: 'rec-mb',
        nombre: 'Motobomba Portátil',
        esIndividual: true,
        cantidadDisponible: 1,
        estado: 'DISPONIBLE',
        detalles: { numeroSerie: 'SER-7781', marca: 'Honda' },
      },
    ];

    render(
      <BuscadorRecursosSelect
        recursos={recursosConDetalles}
        value=""
        onChange={vi.fn()}
      />
    );

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'kjlw-44' } });

    expect(screen.getByText('Camioneta Municipal Alfa')).toBeInTheDocument();
    expect(screen.getByText('Patente: KJLW-44')).toBeInTheDocument();
    expect(screen.queryByText('Motobomba Portátil')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'ser-7781' } });
    expect(screen.getByText('Motobomba Portátil')).toBeInTheDocument();
    expect(screen.getByText('Serie: SER-7781')).toBeInTheDocument();
  });
});
