import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EventoAtpVinculoSection } from '../EventoAtpVinculoSection';

vi.mock('../VinculoEventoAtpPanel', () => ({
  VinculoEventoAtpPanel: (props: {
    tipoEntidad: string;
    entidadId: string;
    eventoAtpId: string | null;
    readOnly?: boolean;
    ocultarTitulo?: boolean;
  }) => (
    <div
      data-testid="mock-vinculo-atp-panel"
      data-tipo={props.tipoEntidad}
      data-entidad={props.entidadId}
      data-ocultar-titulo={String(Boolean(props.ocultarTitulo))}
      data-readonly={String(Boolean(props.readOnly))}
    />
  ),
}));

describe('EventoAtpVinculoSection', () => {
  it('renderiza la sección estándar con título único "Evento ATP" y ocultarTitulo=true', () => {
    render(
      <EventoAtpVinculoSection
        tipoEntidad="EVENTO_PREVENCION"
        entidadId="prev-1"
        eventoAtpId="atp-1"
        testId="sec-atp"
      />
    );

    expect(screen.getByTestId('sec-atp')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Evento ATP' })).toBeInTheDocument();
    const inner = screen.getByTestId('mock-vinculo-atp-panel');
    expect(inner).toHaveAttribute('data-tipo', 'EVENTO_PREVENCION');
    expect(inner).toHaveAttribute('data-entidad', 'prev-1');
    expect(inner).toHaveAttribute('data-ocultar-titulo', 'true');
  });

  it('propaga readOnly al panel interno', () => {
    render(
      <EventoAtpVinculoSection
        tipoEntidad="RECUPERACION"
        entidadId="rec-1"
        eventoAtpId={null}
        readOnly
      />
    );

    expect(screen.getByTestId('mock-vinculo-atp-panel')).toHaveAttribute(
      'data-readonly',
      'true'
    );
  });
});
