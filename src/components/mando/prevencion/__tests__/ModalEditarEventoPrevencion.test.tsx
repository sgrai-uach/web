import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalEditarEventoPrevencion } from '../ModalEditarEventoPrevencion';
import * as prevencionService from '@/services/prevencionService';
import * as recursosService from '@/services/recursosService';
import type { EventoPrevencionListItemDTO, EventoPrevencionDTO } from '@/types/evento-prevencion';

const mockShowToast = vi.fn();

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({ showToast: mockShowToast }),
  useOptionalToast: () => ({ showToast: mockShowToast }),
}));

vi.mock('@/services/recursosService', () => ({
  getRecursos: vi.fn(),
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
    vi.mocked(recursosService.getRecursos).mockResolvedValue({
      data: [
        {
          id: 'rec-1',
          codigo: 'REC-001',
          nombre: 'Sacos de Arena 25kg',
          tipo: 'INSUMO',
          estado: 'DISPONIBLE',
          esIndividual: false,
          cantidadInventario: 50,
          cantidadEnUso: 10,
          cantidadDisponible: 40,
        },
        {
          id: 'rec-2',
          codigo: 'REC-002',
          nombre: 'Motobomba Portátil',
          tipo: 'MAQUINARIA',
          estado: 'DISPONIBLE',
          esIndividual: true,
          cantidadInventario: 1,
          cantidadEnUso: 0,
          cantidadDisponible: 1,
        },
        {
          id: 'rec-3',
          codigo: 'REC-003',
          nombre: 'Camioneta en Mantención',
          tipo: 'VEHICULO',
          estado: 'EN_MANTENCION',
          esIndividual: true,
          cantidadInventario: 1,
          cantidadEnUso: 0,
          cantidadDisponible: 0,
        },
        {
          id: 'rec-4',
          codigo: 'REC-004',
          nombre: 'Generador No Disponible',
          tipo: 'EQUIPO',
          estado: 'NO_DISPONIBLE',
          esIndividual: true,
          cantidadInventario: 1,
          cantidadEnUso: 0,
          cantidadDisponible: 0,
        },
      ] as unknown as Awaited<ReturnType<typeof recursosService.getRecursos>>['data'],
      meta: { total: 4, pagina: 1, limite: 100, totalPaginas: 1 },
    });
  });

  it('debe precargar valores, filtrar indisponibles y mostrar estado legible', async () => {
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
    expect(screen.getByDisplayValue('10')).toBeInTheDocument();
    expect(screen.getByText(/Estado actual: En ejecución/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(recursosService.getRecursos).toHaveBeenCalled();
    });

    expect(screen.queryByText(/Camioneta en Mantención/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Generador No Disponible/i)).not.toBeInTheDocument();
  });

  it('debe mostrar error en cliente si se intenta guardar sin modificar ningún campo', async () => {
    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(recursosService.getRecursos).toHaveBeenCalled();
    });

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

    await waitFor(() => {
      expect(recursosService.getRecursos).toHaveBeenCalled();
    });

    const textarea = screen.getByLabelText(/Descripción de Tareas Planificadas/i);
    fireEvent.change(textarea, { target: { value: 'abc' } });

    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    expect(
      await screen.findByText(/La descripción de tareas debe tener al menos 5 caracteres/i)
    ).toBeInTheDocument();
    expect(prevencionService.editarEventoPrevencion).not.toHaveBeenCalled();
  });

  it('debe permitir editar/limpiar fechaEstimadaFin y enviarla como null o ISO 8601', async () => {
    const onClose = vi.fn();
    vi.mocked(prevencionService.editarEventoPrevencion).mockResolvedValueOnce({
      ...mockEvento,
      fechaEstimadaFin: null,
    } as unknown as EventoPrevencionDTO);

    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={onClose}
      />
    );

    await waitFor(() => {
      expect(recursosService.getRecursos).toHaveBeenCalled();
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Limpiar fecha estimada de finalización/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    await waitFor(() => {
      expect(prevencionService.editarEventoPrevencion).toHaveBeenCalledWith('ev-123', {
        fechaEstimadaFin: null,
      });
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('debe permitir alta/baja/edición libre de cantidad, bloquear esIndividual en 1 y detectar duplicados', async () => {
    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Motobomba Portátil/i)).toBeInTheDocument();
    });

    const inputCant0 = screen.getAllByLabelText(/Cantidad de recurso/i)[0];
    fireEvent.change(inputCant0, { target: { value: '' } });
    expect(inputCant0).toHaveValue('');
    fireEvent.change(inputCant0, { target: { value: '2.5' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));
    expect(
      await screen.findByText(/Ingrese una cantidad entera mayor o igual a 1/i)
    ).toBeInTheDocument();

    fireEvent.change(inputCant0, { target: { value: '15' } });

    // Agregar segunda fila y seleccionar recurso duplicado (rec-1)
    fireEvent.click(screen.getByRole('button', { name: /Agregar Recurso/i }));
    const selects = screen.getAllByLabelText(/Recurso material/i);
    fireEvent.change(selects[1], { target: { value: 'rec-1' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));
    expect(
      await screen.findByText(/No puede asignar el mismo recurso material más de una vez/i)
    ).toBeInTheDocument();

    // Seleccionar activo individual (rec-2) -> bloquea cantidad en 1
    fireEvent.change(selects[1], { target: { value: 'rec-2' } });
    const inputsCant = screen.getAllByLabelText(/Cantidad de recurso/i);
    expect(inputsCant[1]).toHaveValue('1');
    expect(inputsCant[1]).toBeDisabled();
  });

  it('debe mostrar errores 400 anidados por fila (recursos.0.cantidad)', async () => {
    vi.mocked(prevencionService.editarEventoPrevencion).mockRejectedValueOnce(
      new prevencionService.PrevencionServiceError('Error de validación en recursos.', {
        statusCode: 400,
        fieldErrors: {
          'recursos.0.cantidad': 'La cantidad solicitada supera el límite operativo.',
        },
      })
    );

    render(
      <ModalEditarEventoPrevencion
        isOpen={true}
        evento={mockEvento}
        onClose={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(recursosService.getRecursos).toHaveBeenCalled();
    });

    const inputCant0 = screen.getAllByLabelText(/Cantidad de recurso/i)[0];
    fireEvent.change(inputCant0, { target: { value: '25' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Cambios/i }));

    expect(
      await screen.findByText('La cantidad solicitada supera el límite operativo.')
    ).toBeInTheDocument();
  });

  it('debe bloquear controles tras 409 ESTADO_BLOQUEADO y prevenir doble envío', async () => {
    const onClose = vi.fn();
    let resolverPromesa: ((v: EventoPrevencionDTO) => void) | undefined;
    vi.mocked(prevencionService.editarEventoPrevencion)
      .mockImplementationOnce(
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

    await waitFor(() => {
      expect(recursosService.getRecursos).toHaveBeenCalled();
    });

    fireEvent.change(screen.getByLabelText(/Descripción de Tareas Planificadas/i), {
      target: { value: 'Actualización de tareas urgentes.' },
    });

    const btnGuardar = screen.getByRole('button', { name: /Guardar Cambios/i });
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
    expect(btnGuardar).toBeDefined();
  });
});
