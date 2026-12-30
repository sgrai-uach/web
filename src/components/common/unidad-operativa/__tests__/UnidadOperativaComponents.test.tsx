import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  UnidadMisionActivaBanner,
  UnidadResponsableCard,
  UnidadIntegrantesSection,
  UnidadRecursosSection,
  UnidadDrawerFooterActions,
} from '../index';

describe('Componentes compartidos common/unidad-operativa', () => {
  it('UnidadMisionActivaBanner muestra datos de misión e incidente y ejecuta callback', () => {
    const onSelectIncidente = vi.fn();
    const onNavigateAction = vi.fn();

    render(
      <UnidadMisionActivaBanner
        title="Misión en Curso"
        codigo="MIS-100"
        tituloMision="Despeje vial"
        tiempoTranscurridoTexto="25 min"
        incidente={{
          id: 'inc-1',
          codigo: 'INC-100',
          tipo: 'CAIDA_ARBOL',
          direccion: 'Av. Alemania 120',
        }}
        onSelectIncidente={onSelectIncidente}
        onNavigateAction={onNavigateAction}
      />
    );

    expect(screen.getByText('Misión en Curso')).toBeInTheDocument();
    expect(screen.getByText('MIS-100: Despeje vial')).toBeInTheDocument();
    expect(screen.getByText(/Av\. Alemania 120/)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('btn-ver-incidente-mision'));
    expect(onNavigateAction).toHaveBeenCalledTimes(1);
    expect(onSelectIncidente).toHaveBeenCalledWith('inc-1');
  });

  it('UnidadResponsableCard y UnidadIntegrantesSection formatean RUT y teléfono', () => {
    render(
      <>
        <UnidadResponsableCard
          title="Responsable"
          nombre="Ana Torres"
          email="ana@valdivia.cl"
          rut="12345678-5"
          telefono="+56987654321"
        />
        <UnidadIntegrantesSection
          title="Integrantes"
          emptyText="Sin integrantes"
          integrantes={[
            {
              id: 'i1',
              nombre: 'Ana Torres',
              cargo: 'Líder',
              rut: '12345678-5',
              telefono: '+56987654321',
              destacado: true,
            },
          ]}
        />
      </>
    );

    expect(screen.getByText('ana@valdivia.cl')).toBeInTheDocument();
    expect(screen.getAllByText(/12\.345\.678-5/).length).toBeGreaterThanOrEqual(1);
    const links = screen.getAllByRole('link', { name: /\+56 9 8765 4321/ });
    expect(links[0]).toHaveAttribute('href', 'tel:+56987654321');
  });

  it('UnidadRecursosSection y UnidadDrawerFooterActions mantienen orden y estado vacío', () => {
    const onEditar = vi.fn();
    const onDesactivar = vi.fn();

    const { rerender } = render(
      <>
        <UnidadRecursosSection
          title="Equipamiento"
          recursos={[]}
          emptyText="Sin equipamiento"
        />
        <UnidadDrawerFooterActions
          puedeDesactivar
          onDesactivar={onDesactivar}
          desactivarDisabled
          puedeEditar
          onEditar={onEditar}
        />
      </>
    );

    expect(screen.getByText('Sin equipamiento')).toBeInTheDocument();
    const botones = screen.getAllByRole('button');
    expect(botones[0]).toHaveTextContent('Desactivar');
    expect(botones[0]).toBeDisabled();
    expect(botones[1]).toHaveTextContent('Editar');
    expect(botones[1]).not.toBeDisabled();

    rerender(
      <UnidadRecursosSection
        title="Equipamiento"
        recursos={[
          {
            id: 'r1',
            nombre: 'Motosierra Stihl',
            tipoLabel: 'Activo Individual',
            badgeLabel: '1 unidad',
            especificaciones: { marca: 'Stihl', serie: 'MS-250' },
          },
        ]}
        emptyText="Sin equipamiento"
      />
    );

    expect(screen.getByText('Motosierra Stihl')).toBeInTheDocument();
    expect(screen.getByTestId('especificaciones-container')).toBeInTheDocument();
  });
});
