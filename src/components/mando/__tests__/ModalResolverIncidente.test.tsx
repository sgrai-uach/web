import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalResolverIncidente, type IncidenteResoluble } from '../ModalResolverIncidente';
import * as incidentesService from '@/services/incidentesService';

vi.mock('@/services/incidentesService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/incidentesService')>();
  return {
    ...actual,
    resolverIncidente: vi.fn(),
  };
});

const incidenteBase: IncidenteResoluble = {
  id: 'inc-h86-modal',
  codigo: 'INC-2026-0086',
  direccion: 'Av. Alemania 780',
  misiones: [
    {
      id: 'm-1',
      codigo: 'MIS-1',
      estado: 'COMPLETADA',
      tipoMision: 'ATENCION_CUADRILLA',
    },
    {
      id: 'm-2',
      codigo: 'MIS-2',
      estado: 'CANCELADA',
      tipoMision: 'ATENCION_CUADRILLA',
    },
    {
      id: 'm-3',
      codigo: 'MIS-3',
      estado: 'RECHAZADA',
      tipoMision: 'ATENCION_CUADRILLA',
    },
    {
      id: 'm-4',
      codigo: 'MIS-4',
      estado: 'EN_CURSO',
      tipoMision: 'ATENCION_CUADRILLA',
    },
  ],
};

describe('ModalResolverIncidente (HU-86)', () => {
  const onClose = vi.fn();
  const onSuccess = vi.fn();
  const onConflicto = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza estados de misión formateados y con variante semántica por estado', () => {
    render(
      <ModalResolverIncidente
        isOpen
        onClose={onClose}
        incidente={incidenteBase}
        onSuccess={onSuccess}
        onConflicto={onConflicto}
      />
    );

    const chipCompletada = screen.getByText('MIS-1 · Completada');
    const chipCancelada = screen.getByText('MIS-2 · Cancelada');
    const chipRechazada = screen.getByText('MIS-3 · Rechazada');
    expect(chipCompletada.parentElement?.className).toContain('success');
    expect(chipCancelada.parentElement?.className).toContain('danger');
    expect(chipRechazada.parentElement?.className).toContain('danger');

    expect(screen.getByText('MIS-4 — En curso')).toBeDefined();
    expect(screen.queryByText(/MIS-1 · COMPLETADA/)).toBeNull();
    expect(screen.queryByText(/MIS-2 · CANCELADA/)).toBeNull();
  });

  it('bloquea el cierre mientras la petición está en vuelo', async () => {
    let resolver!: (value: incidentesService.ResultadoResolucionIncidente) => void;
    const promesa = new Promise<incidentesService.ResultadoResolucionIncidente>((resolve) => {
      resolver = resolve;
    });
    vi.mocked(incidentesService.resolverIncidente).mockReturnValueOnce(promesa);

    render(
      <ModalResolverIncidente
        isOpen
        onClose={onClose}
        incidente={incidenteBase}
        onSuccess={onSuccess}
        onConflicto={onConflicto}
      />
    );

    const btnConfirmar = screen.getByRole('button', { name: /Confirmar y Resolver/i });
    fireEvent.click(btnConfirmar);

    await waitFor(() => {
      expect(btnConfirmar).toBeDisabled();
    });
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();

    resolver({
      exito: true,
      datos: {
        id: 'inc-h86-modal',
        codigo: 'INC-2026-0086',
        estado: 'RESUELTO',
        fechaCierre: '2026-12-01T17:25:00.000Z',
        actualizadoEn: '2026-12-01T17:25:00.000Z',
      },
      mensaje: 'OK',
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it('muestra el error 409 con misiones abiertas y notifica el conflicto', async () => {
    vi.mocked(incidentesService.resolverIncidente).mockResolvedValueOnce({
      exito: false,
      codigoError: 409,
      mensaje: 'Existen misiones tácticas abiertas.',
      misionesAbiertas: [
        {
          id: 'm-4',
          codigo: 'MIS-4',
          estado: 'EN_CURSO',
          tipoMision: 'ATENCION_CUADRILLA',
        },
      ],
    });

    render(
      <ModalResolverIncidente
        isOpen
        onClose={onClose}
        incidente={incidenteBase}
        onSuccess={onSuccess}
        onConflicto={onConflicto}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Confirmar y Resolver/i }));

    await waitFor(() => {
      expect(screen.getAllByText('Existen misiones tácticas abiertas.').length).toBeGreaterThan(0);
    });
    expect(screen.getByText('MIS-4 — En curso')).toBeDefined();
    expect(onConflicto).toHaveBeenCalledWith(
      [expect.objectContaining({ codigo: 'MIS-4', estado: 'EN_CURSO' })],
      'Existen misiones tácticas abiertas.'
    );
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('maneja 409 sin misiones abiertas y errores 403/404 mostrando el mensaje del backend', async () => {
    vi.mocked(incidentesService.resolverIncidente)
      .mockResolvedValueOnce({
        exito: false,
        codigoError: 409,
        mensaje: 'El incidente no registra misiones efectivas.',
        misionesAbiertas: [],
      })
      .mockResolvedValueOnce({
        exito: false,
        codigoError: 403,
        mensaje: 'No cuenta con el permiso requerido: incidentes:kanban',
      })
      .mockResolvedValueOnce({
        exito: false,
        codigoError: 404,
        mensaje: 'No se encontró ningún incidente con el identificador proporcionado.',
      });

    const { rerender } = render(
      <ModalResolverIncidente
        isOpen
        onClose={onClose}
        incidente={incidenteBase}
        onSuccess={onSuccess}
        onConflicto={onConflicto}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Confirmar y Resolver/i }));
    await waitFor(() => {
      expect(screen.getByText('El incidente no registra misiones efectivas.')).toBeDefined();
    });
    expect(onConflicto).toHaveBeenCalledWith([], 'El incidente no registra misiones efectivas.');

    rerender(
      <ModalResolverIncidente
        isOpen
        onClose={onClose}
        incidente={{
          id: 'inc-403',
          codigo: 'INC-2026-0403',
          misiones: incidenteBase.misiones,
        }}
        onSuccess={onSuccess}
        onConflicto={onConflicto}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y Resolver/i }));
    await waitFor(() => {
      expect(
        screen.getByText('No cuenta con el permiso requerido: incidentes:kanban')
      ).toBeDefined();
    });

    rerender(
      <ModalResolverIncidente
        isOpen
        onClose={onClose}
        incidente={{
          id: 'inc-404',
          codigo: 'INC-2026-0404',
          misiones: incidenteBase.misiones,
        }}
        onSuccess={onSuccess}
        onConflicto={onConflicto}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Confirmar y Resolver/i }));
    await waitFor(() => {
      expect(
        screen.getByText('No se encontró ningún incidente con el identificador proporcionado.')
      ).toBeDefined();
    });
  });
});
