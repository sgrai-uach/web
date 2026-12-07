import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalEditarEventoPrevencion } from '../ModalEditarEventoPrevencion';
import * as prevencionService from '@/services/prevencionService';
import type { EventoPrevencionListItemDTO, EventoPrevencionDTO } from '@/types/evento-prevencion';

const mockShowToast = vi.fn();

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({ showToast: mockShowToast }),
  useOptionalToast: () => ({ showToast: mockShowToast }),
}));

vi.mock('@/services/prevencionService', async (importOriginal) => {
  const actual = await importOriginal<typeof prevencionService>();
  return {
    ...actual,
    editarEventoPrevencion: vi.fn(),
  };
});

describe('ModalEditarEventoPrevencion (H77)', () => {
  const mockEvento: EventoPrevencionListItemDTO = {
    id: 'ev-123',
    codigo: 'PREV-2026-0001',
    nombre: 'Limpieza de colectores en Angachilla',
    descripcion: 'Inspección y limpieza de sumideros previos al frente de lluvia.',
    sector: 'Angachilla',
    direccionTexto: 'Av. Simpson 1200',
    prioridad: 'ALTA',
    estado: 'EN_EJECUCION',
    latitud: -39.8456,
    longitud: -73.2389,
    delegacion: { id: 'del-sur', codigo: 'SUR', nombre: 'Delegación Sur' },
    puntoCritico: null,
    patrulla: { id: 'pat-1', nombre: 'Patrulla Sur', estado: 'EN_PREVENCION' },
    cuadrilla: null,
    mision: null,
    recursos: [
      {
        recursoId: 'rec-1',
        nombre: 'Sacos de Arena 25kg',
        cantidadAsignada: 10,
      },
    ],
    fechaEstimadaFin: '2026-11-26T20:00:00.000Z',
    creadoPorId: 'user-1',
    actualizadoPorId: null,
    creadoEn: '2026-11-19T10:00:00.000Z',
    actualizadoEn: '2026-11-19T10:00:00.000Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('debe precargar valores, mostrar estado legible y el aviso informativo HU-33', () => {
    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByDisplayValue('Limpieza de colectores en Angachilla')).toBeInTheDocument();
    expect(
      screen.getByDisplayValue('Inspección y limpieza de sumideros previos al frente de lluvia.')
    ).toBeInTheDocument();
    expect(screen.getByText(/Estado actual: En ejecución/i)).toBeInTheDocument();
    expect(
      screen.getByText(/La asignación y ajuste de recursos materiales se gestiona desde el flujo de misión y patrulla/i)
    ).toBeInTheDocument();
  });

  it('debe mostrar error en cliente si se intenta guardar sin modificar ningún campo', async () => {
    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    expect(
      await screen.findByText(/Debe modificar al menos un campo antes de guardar los cambios/i)
    ).toBeInTheDocument();
    expect(prevencionService.editarEventoPrevencion).not.toHaveBeenCalled();
  });

  it('debe validar con Zod la longitud mínima de la descripción de tareas', async () => {
    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={vi.fn()}
      />
    );

    const textarea = screen.getByLabelText(/Descripción de Tareas Planificadas/i);
    fireEvent.change(textarea, { target: { value: 'abc' } });

    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    expect(
      await screen.findByText(/La descripción de tareas debe tener al menos 5 caracteres/i)
    ).toBeInTheDocument();
    expect(prevencionService.editarEventoPrevencion).not.toHaveBeenCalled();
  });

  it('debe permitir editar nombre, prioridad, descripción y limpiar fechaEstimadaFin como null', async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();
    const mockActualizado = {
      ...mockEvento,
      nombre: 'Limpieza urgente de colectores',
      prioridad: 'CRITICA',
      descripcion: 'Despeje inmediato antes del frente meteorológico.',
      fechaEstimadaFin: null,
    } as unknown as EventoPrevencionDTO;

    vi.mocked(prevencionService.editarEventoPrevencion).mockResolvedValueOnce(mockActualizado);

    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    );

    fireEvent.change(screen.getByLabelText(/Nombre del Evento Preventivo/i), {
      target: { value: 'Limpieza urgente de colectores' },
    });
    fireEvent.change(screen.getByLabelText(/Prioridad Operativa/i), {
      target: { value: 'CRITICA' },
    });
    fireEvent.change(screen.getByLabelText(/Descripción de Tareas Planificadas/i), {
      target: { value: 'Despeje inmediato antes del frente meteorológico.' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Limpiar fecha estimada de finalización/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    await waitFor(() => {
      expect(prevencionService.editarEventoPrevencion).toHaveBeenCalledWith('ev-123', {
        nombre: 'Limpieza urgente de colectores',
        prioridad: 'CRITICA',
        descripcion: 'Despeje inmediato antes del frente meteorológico.',
        fechaEstimadaFin: null,
      });
    });

    expect(mockShowToast).toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalledWith(mockActualizado);
    expect(onClose).toHaveBeenCalled();
  });

  it('debe enviar fechaEstimadaFin en formato ISO 8601 al modificar el selector de fecha', async () => {
    const onClose = vi.fn();
    vi.mocked(prevencionService.editarEventoPrevencion).mockResolvedValueOnce(
      mockEvento as unknown as EventoPrevencionDTO
    );

    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={{ ...mockEvento, fechaEstimadaFin: null }}
        onClose={onClose}
      />
    );

    const dateInput = screen.getByLabelText(/Fecha y hora estimada de término/i);
    fireEvent.change(dateInput, { target: { value: '2026-12-10T15:30' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    await waitFor(() => {
      expect(prevencionService.editarEventoPrevencion).toHaveBeenCalledWith('ev-123', {
        fechaEstimadaFin: new Date('2026-12-10T15:30').toISOString(),
      });
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('debe bloquear controles tras 409 ESTADO_BLOQUEADO y prevenir doble envío', async () => {
    const onClose = vi.fn();
    let resolverPromesa: ((v: EventoPrevencionDTO) => void) | undefined;
    vi.mocked(prevencionService.editarEventoPrevencion).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolverPromesa = resolve;
        })
    );

    const { rerender } = render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={onClose}
      />
    );

    fireEvent.change(screen.getByLabelText(/Descripción de Tareas Planificadas/i), {
      target: { value: 'Actualización de tareas urgentes.' },
    });

    const form = document.getElementById('form-editar-evento-prevencion') as HTMLFormElement;
    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(prevencionService.editarEventoPrevencion).toHaveBeenCalledTimes(1);

    resolverPromesa?.(mockEvento as unknown as EventoPrevencionDTO);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });

    // Probar bloqueo post-409 ESTADO_BLOQUEADO
    vi.mocked(prevencionService.editarEventoPrevencion).mockRejectedValueOnce(
      new prevencionService.PrevencionServiceError(
        'No se puede editar un evento de prevención en estado COMPLETADA.',
        {
          statusCode: 409,
          tipoConflicto: 'ESTADO_BLOQUEADO',
        }
      )
    );

    rerender(
      <ModalEditarEventoPrevencion
        key="reopen-409"
        isOpen={true}
        evento={mockEvento}
        onClose={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Descripción de Tareas Planificadas/i), {
      target: { value: 'Otro intento de edición en evento cerrado.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    expect(
      await screen.findByText('No se puede editar un evento de prevención en estado COMPLETADA.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Guardar Cambios/i })).toBeDisabled();
    expect(screen.getByLabelText(/Descripción de Tareas Planificadas/i)).toBeDisabled();
  });
});
