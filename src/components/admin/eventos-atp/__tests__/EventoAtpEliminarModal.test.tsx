import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import EventoAtpEliminarModal from '../EventoAtpEliminarModal';
import * as eventosAtpService from '@/services/eventosAtpService';
import type { EventoAtpEliminable } from '@/types/eventoAtp';

vi.mock('@/services/eventosAtpService', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/services/eventosAtpService')>();
  return {
    ...actual,
    eliminarEventoAtp: vi.fn(),
  };
});

const evento: EventoAtpEliminable = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  estado: 'ACTIVO',
};

const payloadEliminado = {
  id: evento.id,
  codigo: evento.codigo,
  nombre: evento.nombre,
  activo: false as const,
  eliminadoPorId: '00000000-0000-4000-8000-000000000001',
  eliminadoEn: '2026-12-04T15:30:00.000Z',
};

describe('EventoAtpEliminarModal (H63)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra la advertencia de baja lógica y el resumen del evento', () => {
    render(
      <EventoAtpEliminarModal
        isOpen
        evento={evento}
        onClose={vi.fn()}
        onEliminado={vi.fn()}
      />
    );

    expect(
      screen.getByText(/Baja lógica con protección de vínculos/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/ATP-2026-0001/i)).toBeInTheDocument();
    expect(screen.getByText(/Activo/i)).toBeInTheDocument();
  });

  it('confirma la baja, notifica el payload eliminado y cierra el modal', async () => {
    const onEliminado = vi.fn();
    const onClose = vi.fn();
    vi.mocked(eventosAtpService.eliminarEventoAtp).mockResolvedValueOnce(
      payloadEliminado
    );

    render(
      <EventoAtpEliminarModal
        isOpen
        evento={evento}
        onClose={onClose}
        onEliminado={onEliminado}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    );

    await waitFor(() => {
      expect(eventosAtpService.eliminarEventoAtp).toHaveBeenCalledWith(
        evento.id
      );
      expect(onEliminado).toHaveBeenCalledWith(payloadEliminado);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it('bloquea los botones mientras se procesa la petición', async () => {
    let resolver: ((value: typeof payloadEliminado) => void) | undefined;
    vi.mocked(eventosAtpService.eliminarEventoAtp).mockReturnValueOnce(
      new Promise((resolve) => {
        resolver = resolve;
      })
    );

    render(
      <EventoAtpEliminarModal
        isOpen
        evento={evento}
        onClose={vi.fn()}
        onEliminado={vi.fn()}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    );

    expect(
      screen.getByRole('button', { name: /Eliminando/i })
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: /Cancelar/i })
    ).toBeDisabled();

    resolver?.(payloadEliminado);
    await waitFor(() =>
      expect(eventosAtpService.eliminarEventoAtp).toHaveBeenCalled()
    );
  });

  it('muestra el 409 con las entidades vinculadas agrupadas y bloquea la confirmación', async () => {
    const dependencias = {
      incidentes: [
        {
          id: 'a0000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-0001',
          nombre: 'Inundación',
          estado: 'EN_ATENCION',
        },
      ],
      eventosPrevencion: [
        {
          id: 'b0000000-0000-4000-8000-000000000001',
          codigo: 'PREV-2026-0001',
          nombre: 'Limpieza de sumideros',
          estado: 'PLANIFICADA',
        },
      ],
      recuperaciones: [
        {
          id: 'c0000000-0000-4000-8000-000000000001',
          codigo: 'REC-2026-0001',
          nombre: 'Despeje de vías',
          estado: 'COMPLETADA',
        },
      ],
      eventosAsistenciaSocial: [
        {
          id: 'e0000000-0000-4000-8000-000000000001',
          codigo: 'AS-2026-0001',
          nombre: 'Vivienda afectada',
          estado: 'ENTREGADA',
        },
      ],
      misiones: [
        {
          id: 'd0000000-0000-4000-8000-000000000001',
          codigo: 'MIS-2026-0001',
          nombre: 'Atención de emergencia',
          estado: 'EN_CURSO',
          tipoMision: 'ATENCION_CUADRILLA',
        },
      ],
      totales: {
        incidentes: 1,
        eventosPrevencion: 1,
        recuperaciones: 1,
        eventosAsistenciaSocial: 1,
        misiones: 1,
        total: 5,
      },
    };

    vi.mocked(eventosAtpService.eliminarEventoAtp).mockRejectedValueOnce(
      new eventosAtpService.EventoAtpServiceError({
        message:
          "No es posible dar de baja el Evento ATP 'ATP-2026-0001' porque mantiene entidades vinculadas.",
        statusCode: 409,
        dependenciasActivas: dependencias,
      })
    );

    render(
      <EventoAtpEliminarModal
        isOpen
        evento={evento}
        onClose={vi.fn()}
        onEliminado={vi.fn()}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    );

    expect(
      await screen.findByText(/Entidades vinculadas impiden la baja/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId('dependencias-incidentes')).toHaveTextContent(
      'INC-2026-0001'
    );
    expect(screen.getByTestId('dependencias-prevencion')).toHaveTextContent(
      'PREV-2026-0001'
    );
    expect(
      screen.getByTestId('dependencias-recuperaciones')
    ).toHaveTextContent('REC-2026-0001');
    expect(
      screen.getByTestId('dependencias-asistencia-social')
    ).toHaveTextContent('AS-2026-0001');
    expect(screen.getByTestId('dependencias-misiones')).toHaveTextContent(
      'MIS-2026-0001'
    );
    expect(screen.getByText(/Total de entidades vinculadas: 5/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    ).toBeDisabled();
  });

  it('muestra un error institucional ante un 404', async () => {
    vi.mocked(eventosAtpService.eliminarEventoAtp).mockRejectedValueOnce(
      new eventosAtpService.EventoAtpServiceError({
        message: 'El Evento ATP no existe o ya fue dado de baja.',
        statusCode: 404,
      })
    );

    render(
      <EventoAtpEliminarModal
        isOpen
        evento={evento}
        onClose={vi.fn()}
        onEliminado={vi.fn()}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    );

    expect(
      await screen.findByText(/no existe o ya fue dado de baja/i)
    ).toBeInTheDocument();
  });

  it('cierra el modal al cancelar', () => {
    const onClose = vi.fn();

    render(
      <EventoAtpEliminarModal
        isOpen
        evento={evento}
        onClose={onClose}
        onEliminado={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Cancelar/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
