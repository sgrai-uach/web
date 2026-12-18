import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalCerrarEventoPrevencion } from '../ModalCerrarEventoPrevencion';
import * as prevencionService from '@/services/prevencionService';
import type {
  CerrarEventoPrevencionData,
  EventoPrevencionCierreResumen,
} from '@/types/evento-prevencion';

const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();

vi.mock('@/components/ui/Toast', () => ({
  useOptionalToast: () => ({
    showSuccess: mockShowSuccess,
    showError: mockShowError,
    showWarning: vi.fn(),
    showInfo: vi.fn(),
    showToast: vi.fn(),
    removeToast: vi.fn(),
  }),
}));

const eventoBase: EventoPrevencionCierreResumen = {
  id: '80000000-0000-4000-8000-000000000001',
  codigo: 'PREV-2026-0001',
  nombre: 'Limpieza de sumideros en Angachilla',
  sector: 'Angachilla',
  estado: 'EN_EJECUCION',
  patrulla: {
    id: '50000000-0000-4000-8000-000000000001',
    nombre: 'Patrulla Alfa',
    estado: 'EN_PREVENCION',
  },
  cuadrilla: {
    id: '70000000-0000-4000-8000-000000000001',
    nombre: 'Cuadrilla Mitigación Sur',
    estado: 'EN_MISION',
  },
  recursos: [
    {
      recursoId: '00000000-0000-4000-8000-000000000001',
      nombre: 'Sacos de Arena',
      esIndividual: false,
      cantidadAsignada: 10,
    },
    {
      recursoId: '00000000-0000-4000-8000-000000000009',
      nombre: 'Camioneta Municipal',
      esIndividual: true,
      cantidadAsignada: 1,
    },
  ],
};

const respuestaExitosa: CerrarEventoPrevencionData = {
  evento: {
    id: eventoBase.id,
    codigo: eventoBase.codigo,
    nombre: eventoBase.nombre,
    descripcion: 'Despeje preventivo',
    sector: eventoBase.sector ?? null,
    direccionTexto: null,
    prioridad: 'ALTA',
    estado: 'COMPLETADA',
    latitud: -39.8456,
    longitud: -73.2389,
    puntoCritico: null,
    delegacion: null,
    mision: null,
    patrulla: null,
    recursos: [],
    fechaEstimadaFin: null,
    fechaCierre: '2026-12-09T15:00:00.000Z',
    observacionesCierre: 'Se completó la limpieza de sumideros y el dragado del canal.',
    cerradoPorId: '00000000-0000-4000-8000-000000000003',
    eventoAtpId: null,
    creadoPorId: '00000000-0000-4000-8000-000000000003',
    actualizadoPorId: '00000000-0000-4000-8000-000000000003',
    creadoEn: '2026-12-01T10:00:00.000Z',
    actualizadoEn: '2026-12-09T15:00:00.000Z',
  },
  recursosRestituidos: [
    {
      recursoId: '00000000-0000-4000-8000-000000000001',
      nombre: 'Sacos de Arena',
      esIndividual: false,
      cantidadAsignada: 10,
      cantidadConsumida: 7,
      cantidadDevuelta: 3,
      cantidadInventario: 43,
      cantidadEnUso: 0,
      estadoRecurso: 'DISPONIBLE',
    },
    {
      recursoId: '00000000-0000-4000-8000-000000000009',
      nombre: 'Camioneta Municipal',
      esIndividual: true,
      cantidadAsignada: 1,
      cantidadConsumida: 0,
      cantidadDevuelta: 1,
      cantidadInventario: 1,
      cantidadEnUso: 0,
      estadoRecurso: 'DISPONIBLE',
    },
  ],
  misionesCerradas: [],
  patrullaLiberada: {
    id: '50000000-0000-4000-8000-000000000001',
    nombre: 'Patrulla Alfa',
    estado: 'DISPONIBLE',
  },
  patrullasLiberadas: [
    {
      id: '50000000-0000-4000-8000-000000000001',
      nombre: 'Patrulla Alfa',
      estado: 'DISPONIBLE',
    },
  ],
  cuadrillasLiberadas: [
    {
      id: '70000000-0000-4000-8000-000000000001',
      nombre: 'Cuadrilla Mitigación Sur',
      estado: 'DISPONIBLE',
    },
  ],
};

describe('ModalCerrarEventoPrevencion (H78)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('inicia todas las cantidades consumidas en 0 y calcula la restitución en tiempo real', () => {
    render(
      <ModalCerrarEventoPrevencion
        isOpen={true}
        evento={eventoBase}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const inputSacos = screen.getByLabelText(
      'Cantidad consumida de Sacos de Arena'
    ) as HTMLInputElement;
    const inputCamioneta = screen.getByLabelText(
      'Cantidad consumida de Camioneta Municipal'
    ) as HTMLInputElement;

    expect(inputSacos.value).toBe('0');
    expect(inputCamioneta.value).toBe('0');
    expect(inputCamioneta).toBeDisabled();
    expect(screen.getByText(/A restituir a bodega:/i)).toBeInTheDocument();

    fireEvent.change(inputSacos, { target: { value: '7' } });

    expect(screen.getByText('3 un.')).toBeInTheDocument();
  });

  it('impide enviar si el resumen tiene menos de 10 caracteres', async () => {
    const cerrarSpy = vi.spyOn(prevencionService, 'cerrarEventoPrevencion');

    render(
      <ModalCerrarEventoPrevencion
        isOpen={true}
        evento={eventoBase}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const textarea = screen.getByLabelText('Resumen de obras concluidas');
    fireEvent.change(textarea, { target: { value: 'Corto' } });
    fireEvent.submit(textarea.closest('form')!);

    await waitFor(() => {
      expect(
        screen.getByText(/al menos 10 caracteres/i)
      ).toBeInTheDocument();
    });
    expect(cerrarSpy).not.toHaveBeenCalled();
  });

  it('impide enviar si el consumo supera la cantidad asignada', async () => {
    const cerrarSpy = vi.spyOn(prevencionService, 'cerrarEventoPrevencion');

    render(
      <ModalCerrarEventoPrevencion
        isOpen={true}
        evento={eventoBase}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('Resumen de obras concluidas'), {
      target: { value: 'Se completaron todas las faenas de mitigación.' },
    });
    fireEvent.change(screen.getByLabelText('Cantidad consumida de Sacos de Arena'), {
      target: { value: '11' },
    });
    fireEvent.submit(screen.getByLabelText('Resumen de obras concluidas').closest('form')!);

    await waitFor(() => {
      expect(
        screen.getByText(/No puede superar las 10 unidades asignadas/i)
      ).toBeInTheDocument();
    });
    expect(cerrarSpy).not.toHaveBeenCalled();
  });

  it('llama al servicio, muestra toast con unidades restituidas y unidades liberadas', async () => {
    const respuestaApi = {
      message: 'Evento de prevención finalizado exitosamente.',
      data: respuestaExitosa,
    };
    const cerrarSpy = vi
      .spyOn(prevencionService, 'cerrarEventoPrevencion')
      .mockResolvedValueOnce(respuestaApi);
    const onSuccess = vi.fn();
    const onClose = vi.fn();

    render(
      <ModalCerrarEventoPrevencion
        isOpen={true}
        evento={eventoBase}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    );

    fireEvent.change(screen.getByLabelText('Resumen de obras concluidas'), {
      target: {
        value: 'Se completó la limpieza de sumideros y el dragado del canal.',
      },
    });
    fireEvent.change(screen.getByLabelText('Cantidad consumida de Sacos de Arena'), {
      target: { value: '7' },
    });
    fireEvent.submit(screen.getByLabelText('Resumen de obras concluidas').closest('form')!);

    await waitFor(() => {
      expect(cerrarSpy).toHaveBeenCalledWith(
        eventoBase.id,
        {
          resumenCierre: 'Se completó la limpieza de sumideros y el dragado del canal.',
          consumos: [
            {
              recursoId: '00000000-0000-4000-8000-000000000001',
              cantidadConsumida: 7,
            },
            {
              recursoId: '00000000-0000-4000-8000-000000000009',
              cantidadConsumida: 0,
            },
          ],
        },
        undefined
      );
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(respuestaExitosa);
      expect(onClose).toHaveBeenCalled();
    });
    expect(mockShowSuccess).toHaveBeenCalledWith(
      expect.stringContaining('Se restituyeron 4 unidades'),
      'Mitigación Concluida'
    );
    expect(mockShowSuccess).toHaveBeenCalledWith(
      expect.stringContaining('Patrulla "Patrulla Alfa" liberada a DISPONIBLE'),
      'Mitigación Concluida'
    );
  });

  it('muestra error y bloquea el reintento ante 409 de estado', async () => {
    vi.spyOn(prevencionService, 'cerrarEventoPrevencion').mockRejectedValueOnce(
      new prevencionService.PrevencionServiceError(
        'Solo es posible finalizar un evento de prevención en estado EN_EJECUCION.',
        { statusCode: 409, tipoConflicto: 'ESTADO_BLOQUEADO' }
      )
    );
    const onConflictoEstado = vi.fn();

    render(
      <ModalCerrarEventoPrevencion
        isOpen={true}
        evento={eventoBase}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
        onConflictoEstado={onConflictoEstado}
      />
    );

    fireEvent.change(screen.getByLabelText('Resumen de obras concluidas'), {
      target: { value: 'Se completó la limpieza de sumideros.' },
    });
    fireEvent.submit(screen.getByLabelText('Resumen de obras concluidas').closest('form')!);

    await waitFor(() => {
      expect(onConflictoEstado).toHaveBeenCalled();
    });
    expect(
      screen.getByText(/estado EN_EJECUCION/i)
    ).toBeInTheDocument();
    expect(mockShowError).toHaveBeenCalled();

    const boton = screen.getByRole('button', {
      name: /Confirmar y Finalizar Mitigación/i,
    });
    expect(boton).toBeDisabled();
  });

  it('consolida recursos duplicados por recursoId en una sola fila y un solo consumo', async () => {
    const recursoId = '00000000-0000-4000-8000-000000000001';
    const eventoDuplicado: EventoPrevencionCierreResumen = {
      ...eventoBase,
      recursos: [
        { recursoId, nombre: 'Sacos de Arena', esIndividual: false, cantidadAsignada: 5 },
        { recursoId, nombre: 'Sacos de Arena', esIndividual: false, cantidadAsignada: 5 },
      ],
    };
    const respuestaApi = {
      message: 'Evento de prevención finalizado exitosamente.',
      data: {
        ...respuestaExitosa,
        recursosRestituidos: [
          {
            recursoId,
            nombre: 'Sacos de Arena',
            esIndividual: false,
            cantidadAsignada: 10,
            cantidadConsumida: 3,
            cantidadDevuelta: 7,
            cantidadInventario: 50,
            cantidadEnUso: 0,
            estadoRecurso: 'DISPONIBLE',
          },
        ],
      },
    };
    const cerrarSpy = vi
      .spyOn(prevencionService, 'cerrarEventoPrevencion')
      .mockResolvedValueOnce(respuestaApi);

    render(
      <ModalCerrarEventoPrevencion
        isOpen={true}
        evento={eventoDuplicado}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const inputs = screen.getAllByLabelText('Cantidad consumida de Sacos de Arena');
    expect(inputs).toHaveLength(1);
    expect(inputs[0]).toHaveAttribute('max', '10');

    fireEvent.change(inputs[0], { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText('Resumen de obras concluidas'), {
      target: { value: 'Se completó la limpieza de sumideros en el sector.' },
    });
    fireEvent.submit(screen.getByLabelText('Resumen de obras concluidas').closest('form')!);

    await waitFor(() => {
      expect(cerrarSpy).toHaveBeenCalledWith(
        eventoDuplicado.id,
        {
          resumenCierre: 'Se completó la limpieza de sumideros en el sector.',
          consumos: [{ recursoId, cantidadConsumida: 3 }],
        },
        undefined
      );
    });
  });

  it('muestra error ante 404 y notifica onNotFound', async () => {
    vi.spyOn(prevencionService, 'cerrarEventoPrevencion').mockRejectedValueOnce(
      new prevencionService.PrevencionServiceError('Evento no encontrado.', {
        statusCode: 404,
      })
    );
    const onNotFound = vi.fn();

    render(
      <ModalCerrarEventoPrevencion
        isOpen={true}
        evento={eventoBase}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
        onNotFound={onNotFound}
      />
    );

    fireEvent.change(screen.getByLabelText('Resumen de obras concluidas'), {
      target: { value: 'Se completó la limpieza de sumideros.' },
    });
    fireEvent.submit(screen.getByLabelText('Resumen de obras concluidas').closest('form')!);

    await waitFor(() => {
      expect(onNotFound).toHaveBeenCalled();
    });
  });
});
