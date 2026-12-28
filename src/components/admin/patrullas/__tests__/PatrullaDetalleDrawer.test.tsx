import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PatrullaDetalleDrawer } from '../PatrullaDetalleDrawer';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';

const mockPatrullaBase: PatrullaVerificadoraDTO = {
  id: 'pat-1',
  codigo: 'PAT-01',
  nombre: 'Patrulla Alfa',
  estado: 'DISPONIBLE',
  activo: true,
  cuadrante: { id: 'c1', codigo: 'C-01', nombre: 'Centro' },
  vehiculo: {
    id: 'veh-1',
    nombre: 'Camioneta 4x4 Municipal',
    detalles: { patente: 'ABCD-12' },
  },
  lider: { id: 'usr-2', nombre: 'María López', rut: '12345678-5' },
  integrantes: [
    {
      id: 'int-1',
      usuarioId: 'usr-1',
      nombre: 'Juan Pérez',
      rut: '11111111-1',
      cargo: 'Operador Terreno',
      telefono: '+56912345678',
    },
    {
      id: 'int-2',
      usuarioId: 'usr-2',
      nombre: 'María López',
      rut: '12345678-5',
      cargo: 'Jefa de Patrulla',
      telefono: '+56987654321',
    },
  ],
  misionActiva: null,
  creadoEn: '2026-05-01T10:00:00Z',
  actualizadoEn: '2026-05-10T14:30:00Z',
};

describe('PatrullaDetalleDrawer (sobre DetailDrawer común)', () => {
  it('no renderiza nada cuando patrulla es null', () => {
    render(<PatrullaDetalleDrawer patrulla={null} onClose={vi.fn()} />);
    expect(screen.queryByTestId('patrulla-detalle-drawer')).toBeNull();
  });

  it('muestra estado en cabecera, ordena al Líder primero y formatea teléfono con enlace tel:', () => {
    render(
      <PatrullaDetalleDrawer
        patrulla={mockPatrullaBase}
        onClose={vi.fn()}
        onEditar={vi.fn()}
        onDesactivar={vi.fn()}
        puedeEditar
        puedeDesactivar
      />
    );

    expect(screen.getByTestId('patrulla-detalle-drawer')).toBeInTheDocument();
    expect(screen.getByTestId('drawer-estado-badge')).toHaveTextContent('Disponible');
    expect(screen.getByText(/Cuadrante Centro · Código: PAT-01/)).toBeInTheDocument();
    expect(screen.queryByText('Asignación Territorial')).toBeNull();
    expect(screen.getByText(/Camioneta 4x4 Municipal — Patente: ABCD-12/)).toBeInTheDocument();

    const integrantes = screen.getAllByText(/María López|Juan Pérez/);
    expect(integrantes[0].textContent).toContain('María López');
    expect(screen.getByText('Líder')).toBeInTheDocument();
    expect(screen.getByText('Integrante')).toBeInTheDocument();

    const telLink = screen.getByRole('link', { name: /\+56 9 8765 4321/ });
    expect(telLink).toHaveAttribute('href', 'tel:+56987654321');
    expect(screen.getByTestId('drawer-actualizado-en')).toBeInTheDocument();
  });

  it('muestra misión activa en banda contextual y bloquea edición/desactivación cuando no está DISPONIBLE', () => {
    const patrullaEnMision: PatrullaVerificadoraDTO = {
      ...mockPatrullaBase,
      estado: 'EN_VERIFICACION',
      misionActiva: {
        id: 'mis-1',
        codigo: 'MIS-2026-0099',
        titulo: 'Verificación anegamiento sector Las Ánimas',
        estado: 'EN_CURSO',
        incidenteDireccion: 'Av. Pedro Aguirre Cerda 540',
      },
    };

    render(
      <PatrullaDetalleDrawer
        patrulla={patrullaEnMision}
        onClose={vi.fn()}
        onEditar={vi.fn()}
        onDesactivar={vi.fn()}
        puedeEditar
        puedeDesactivar
      />
    );

    expect(screen.getByTestId('drawer-estado-badge')).toHaveTextContent('En Verificación');
    expect(screen.getByText(/Misión Táctica en Curso: MIS-2026-0099/)).toBeInTheDocument();
    expect(screen.getByText(/Av\. Pedro Aguirre Cerda 540/)).toBeInTheDocument();
    expect(screen.getByTestId('btn-drawer-editar-patrulla')).toBeDisabled();
    expect(screen.getByTestId('btn-drawer-desactivar-patrulla')).toBeDisabled();
  });

  it('cierra el drawer al presionar Escape o hacer clic en el botón de cierre del header y no duplica botón en footer', () => {
    const onClose = vi.fn();
    render(<PatrullaDetalleDrawer patrulla={mockPatrullaBase} onClose={onClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Cerrar ficha de patrulla/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('button', { name: /^Cerrar Ficha$/i })).toBeNull();
  });
});
