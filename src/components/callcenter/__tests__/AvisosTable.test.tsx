import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AvisosTable from '../AvisosTable';
import type { AvisoItem } from '@/types/avisos';

const mockAviso: AvisoItem = {
  id: 'aviso-1',
  codigo: 'AV-2026-0001',
  estado: 'PENDIENTE',
  origenReporte: 'WEB',
  tipoPreliminarId: 'tipo-1',
  tipoPreliminarNombre: 'Anegamiento de calzada',
  descripcion: 'Agua acumulada en esquina principal',
  latitud: -39.8142,
  longitud: -73.2459,
  direccionTexto: 'Av. Picarte 1200',
  cuadranteId: 'cua-1',
  cuadranteNombre: 'Norte',
  minutosEnEspera: 12,
  creadoEn: '2026-12-29T12:00:00.000Z',
};

describe('AvisosTable — Fila clickeable en Call Center', () => {
  const baseProps = {
    avisos: [mockAviso],
    cargando: false,
    paginaActual: 1,
    totalPaginas: 1,
    totalItems: 1,
    limite: 10,
    onCambiarPagina: vi.fn(),
    onCambiarLimite: vi.fn(),
  };

  it('abre el detalle al hacer clic en cualquier parte de la fila del aviso', () => {
    const onSeleccionarAviso = vi.fn();
    render(<AvisosTable {...baseProps} onSeleccionarAviso={onSeleccionarAviso} />);

    fireEvent.click(screen.getByText('Agua acumulada en esquina principal'));
    expect(onSeleccionarAviso).toHaveBeenCalledTimes(1);
    expect(onSeleccionarAviso).toHaveBeenCalledWith(mockAviso);
  });

  it('abre el detalle al presionar Enter o Space sobre la fila', () => {
    const onSeleccionarAviso = vi.fn();
    render(<AvisosTable {...baseProps} onSeleccionarAviso={onSeleccionarAviso} />);

    const fila = screen.getByTestId('aviso-row-aviso-1');
    fireEvent.keyDown(fila, { key: 'Enter' });
    fireEvent.keyDown(fila, { key: ' ' });

    expect(onSeleccionarAviso).toHaveBeenCalledTimes(2);
    expect(onSeleccionarAviso).toHaveBeenNthCalledWith(1, mockAviso);
    expect(onSeleccionarAviso).toHaveBeenNthCalledWith(2, mockAviso);
  });

  it('no dispara doble evento al hacer clic en el botón "Revisar Aviso"', () => {
    const onSeleccionarAviso = vi.fn();
    render(<AvisosTable {...baseProps} onSeleccionarAviso={onSeleccionarAviso} />);

    fireEvent.click(screen.getByRole('button', { name: /Revisar Aviso/i }));
    expect(onSeleccionarAviso).toHaveBeenCalledTimes(1);
    expect(onSeleccionarAviso).toHaveBeenCalledWith(mockAviso);
  });
});
