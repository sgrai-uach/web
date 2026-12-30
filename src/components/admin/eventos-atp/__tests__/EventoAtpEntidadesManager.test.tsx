import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import EventoAtpEntidadesManager from '../EventoAtpEntidadesManager';
import type { EventoAtpDetalleCompleto, TipoEntidadVinculable } from '@/types/eventoAtp';

const vinculosBase: EventoAtpDetalleCompleto['vinculos'] = {
  incidentes: [
    {
      id: 'inc-v-1',
      codigo: 'INC-V-01',
      nombre: 'INUNDACION',
      estado: 'EN_ATENCION',
      creadoEn: '2026-05-01T10:00:00Z',
    },
  ],
  eventosPrevencion: [],
  recuperaciones: [],
  eventosAsistenciaSocial: [],
};

const candidatosBase = {
  INCIDENTE: [
    {
      id: 'inc-d-1',
      codigo: 'INC-D-01',
      nombre: 'CAIDA_ARBOL',
      estado: 'REPORTADO',
      eventoAtpId: null,
    },
    {
      id: 'inc-d-2',
      codigo: 'INC-D-02',
      nombre: 'ANEGAMIENTO',
      estado: 'REPORTADO',
      eventoAtpId: 'atp-otro',
    },
  ],
  EVENTO_PREVENCION: [],
  RECUPERACION: [],
  EVENTO_ASISTENCIA_SOCIAL: [],
};

describe('EventoAtpEntidadesManager', () => {
  it('separa estrictamente entidades vinculadas de disponibles y permite filtrar por origen y búsqueda', () => {
    const onCategoriaChange = vi.fn();

    render(
      <EventoAtpEntidadesManager
        eventoAtpId="atp-1"
        esAtpActivo
        puedeVincular
        procesando={false}
        vinculos={vinculosBase}
        candidatos={candidatosBase}
        categoriaActiva="INCIDENTE"
        onCategoriaChange={onCategoriaChange}
        onVincularLote={vi.fn().mockResolvedValue(true)}
        onDesvincularLote={vi.fn().mockResolvedValue(true)}
      />
    );

    const panelVinculadas = screen.getByTestId('panel-entidades-vinculadas');
    const panelDisponibles = screen.getByTestId('panel-entidades-disponibles');

    expect(panelVinculadas).toHaveTextContent('INC-V-01');
    expect(panelVinculadas).not.toHaveTextContent('INC-D-01');
    expect(panelDisponibles).toHaveTextContent('INC-D-01');
    expect(panelDisponibles).toHaveTextContent('INC-D-02');
    expect(panelDisponibles).not.toHaveTextContent('INC-V-01');

    // Los botones de lote viven en el footer de su respectivo panel (Opción B)
    expect(
      within(panelVinculadas).getByRole('button', {
        name: /Desvincular seleccionados \(0\)/i,
      })
    ).toBeInTheDocument();
    expect(
      within(panelDisponibles).getByRole('button', {
        name: /Vincular seleccionados \(0\)/i,
      })
    ).toBeInTheDocument();

    // Filtrar solo "En otro evento ATP"
    fireEvent.click(screen.getByRole('button', { name: /En otro evento ATP/i }));
    expect(panelDisponibles).not.toHaveTextContent('INC-D-01');
    expect(panelDisponibles).toHaveTextContent('INC-D-02');

    // Volver a "Todas" y buscar por código
    fireEvent.click(screen.getByRole('button', { name: /Todas/i }));
    fireEvent.change(
      screen.getByLabelText('Filtrar disponibles'),
      { target: { value: 'INC-D-01' } }
    );
    expect(panelDisponibles).toHaveTextContent('INC-D-01');
  });

  it('permite vincular y desvincular individualmente por fila', async () => {
    const onVincularLote = vi.fn().mockResolvedValue(true);
    const onDesvincularLote = vi.fn().mockResolvedValue(true);

    render(
      <EventoAtpEntidadesManager
        eventoAtpId="atp-1"
        esAtpActivo
        puedeVincular
        procesando={false}
        vinculos={vinculosBase}
        candidatos={candidatosBase}
        categoriaActiva={'INCIDENTE' as TipoEntidadVinculable}
        onCategoriaChange={vi.fn()}
        onVincularLote={onVincularLote}
        onDesvincularLote={onDesvincularLote}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Vincular INC-D-01' }));
    await waitFor(() =>
      expect(onVincularLote).toHaveBeenCalledWith({ incidenteIds: ['inc-d-1'] })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Desvincular INC-V-01' }));
    await waitFor(() =>
      expect(onDesvincularLote).toHaveBeenCalledWith({ incidenteIds: ['inc-v-1'] })
    );
  });

  it('oculta panel de disponibles y barra de lote cuando puedeVincular es false', () => {
    render(
      <EventoAtpEntidadesManager
        eventoAtpId="atp-1"
        esAtpActivo
        puedeVincular={false}
        procesando={false}
        vinculos={vinculosBase}
        candidatos={candidatosBase}
        categoriaActiva="INCIDENTE"
        onCategoriaChange={vi.fn()}
        onVincularLote={vi.fn().mockResolvedValue(true)}
        onDesvincularLote={vi.fn().mockResolvedValue(true)}
      />
    );

    expect(screen.getByTestId('panel-entidades-vinculadas')).toBeInTheDocument();
    expect(screen.queryByTestId('panel-entidades-disponibles')).not.toBeInTheDocument();
    expect(screen.queryByTestId('atp-desvincular-lote-footer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('atp-vincular-lote-footer')).not.toBeInTheDocument();
  });
});
