import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from '@testing-library/react';
import EventoAtpEditarForm from '../EventoAtpEditarForm';
import { isoADatetimeLocal } from '@/lib/validations/eventoAtp';
import * as eventosAtpService from '@/services/eventosAtpService';
import * as useCatalogosModule from '@/hooks/useCatalogos';
import type {
  EventoAtpDetalle,
  EventoAtpDetalleCompleto,
} from '@/types/eventoAtp';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();
vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({
    showSuccess: mockShowSuccess,
    showError: mockShowError,
  }),
}));

const delegaciones = [
  {
    id: '30000000-0000-4000-8000-000000000001',
    codigo: 'DEL_NORTE',
    nombre: 'Delegación Municipal Norte',
  },
  {
    id: '30000000-0000-4000-8000-000000000002',
    codigo: 'DEL_SUR',
    nombre: 'Delegación Municipal Sur',
  },
];

const evento: EventoAtpDetalleCompleto = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion:
    'Sistema frontal con precipitaciones intensas y vientos moderados a fuertes durante 48 horas.',
  tipoAmenaza: 'METEOROLOGICA',
  nivelAlerta: 'AMARILLA',
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO',
  delegaciones: [delegaciones[0]],
  creadoPorId: '00000000-0000-4000-8000-000000000001',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  vinculos: {
    incidentes: [],
    eventosPrevencion: [],
    recuperaciones: [],
    eventosAsistenciaSocial: [],
  },
  totalVinculados: 0,
};

const eventoActualizado: EventoAtpDetalle = {
  id: evento.id,
  codigo: evento.codigo,
  nombre: 'Sistema Frontal Actualizado',
  descripcion: evento.descripcion,
  tipoAmenaza: evento.tipoAmenaza,
  nivelAlerta: 'ROJA',
  fechaInicio: evento.fechaInicio,
  fechaTermino: evento.fechaTermino,
  estado: 'ACTIVO',
  delegaciones: evento.delegaciones,
  creadoPorId: evento.creadoPorId,
  creadoEn: evento.creadoEn,
  actualizadoEn: '2026-05-05T19:00:00.000Z',
};

describe('EventoAtpEditarForm (H64)', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(useCatalogosModule, 'useCatalogos').mockReturnValue({
      catalogos: {
        roles: [],
        especialidades: [],
        cargos: [],
        delegaciones,
      },
      cargando: false,
      error: null,
    } as unknown as ReturnType<typeof useCatalogosModule.useCatalogos>);
  });

  it('precarga los datos actuales y muestra el código como solo lectura', () => {
    render(
      <EventoAtpEditarForm
        evento={evento}
        basePath="/admin/eventos-atp"
        onUpdated={vi.fn()}
      />
    );

    expect(screen.getByDisplayValue(evento.nombre)).toBeInTheDocument();
    expect(screen.getByDisplayValue(evento.descripcion)).toBeInTheDocument();
    expect(screen.getByDisplayValue(evento.codigo)).toBeDisabled();
    expect(screen.getByLabelText(/Fecha y hora de inicio/i)).toHaveValue(
      isoADatetimeLocal(evento.fechaInicio)
    );
    expect(screen.getByLabelText(/Fecha y hora estimada de término/i)).toHaveValue(
      isoADatetimeLocal(evento.fechaTermino)
    );
    expect(
      screen.getByLabelText(/Delegación Municipal Norte/i)
    ).toBeChecked();
  });

  it('envía los cambios de datos y nivel de alerta', async () => {
    const spy = vi
      .spyOn(eventosAtpService, 'actualizarEventoAtp')
      .mockResolvedValueOnce(eventoActualizado);
    const onUpdated = vi.fn();

    render(
      <EventoAtpEditarForm
        evento={evento}
        basePath="/admin/eventos-atp"
        onUpdated={onUpdated}
      />
    );

    fireEvent.change(screen.getByLabelText(/Nombre del evento/i), {
      target: { value: 'Sistema Frontal Actualizado' },
    });
    fireEvent.click(screen.getByLabelText(/Alerta Roja/i));
    fireEvent.click(screen.getByRole('button', { name: /Guardar cambios/i }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith(
        evento.id,
        expect.objectContaining({
          nombre: 'Sistema Frontal Actualizado',
          nivelAlerta: 'ROJA',
        })
      );
    });
    expect(onUpdated).toHaveBeenCalledWith(eventoActualizado);
    expect(mockShowSuccess).toHaveBeenCalled();
  });

  it('bloquea el envío si el término es anterior al inicio', async () => {
    const spy = vi.spyOn(eventosAtpService, 'actualizarEventoAtp');

    render(
      <EventoAtpEditarForm
        evento={evento}
        basePath="/admin/eventos-atp"
        onUpdated={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Fecha y hora estimada de término/i), {
      target: { value: '2026-04-30T10:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Guardar cambios/i }));

    expect(
      await screen.findByText(/debe ser mayor o igual a la fecha y hora de inicio/i)
    ).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it('solicita confirmación y fecha real de término al finalizar', async () => {
    const spy = vi
      .spyOn(eventosAtpService, 'actualizarEventoAtp')
      .mockResolvedValueOnce({
        ...eventoActualizado,
        estado: 'FINALIZADO',
        fechaTermino: '2026-05-05T18:00:00.000Z',
      });
    const onUpdated = vi.fn();

    render(
      <EventoAtpEditarForm
        evento={evento}
        basePath="/admin/eventos-atp"
        onUpdated={onUpdated}
      />
    );

    fireEvent.change(screen.getByLabelText(/Estado del evento/i), {
      target: { value: 'FINALIZADO' },
    });

    expect(
      screen.getByRole('dialog', { name: /Finalizar Evento ATP/i })
    ).toBeInTheDocument();

    const fechaReal = screen.getByLabelText(/Fecha y hora real de término/i);
    fireEvent.change(fechaReal, { target: { value: '' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Confirmar cierre/i })
    );

    expect(
      await screen.findByText(/Debe ingresar la fecha y hora real de término/i)
    ).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();

    fireEvent.change(fechaReal, { target: { value: '2026-05-05T18:00' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Confirmar cierre/i })
    );

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith(
        evento.id,
        expect.objectContaining({
          estado: 'FINALIZADO',
          fechaTermino: new Date('2026-05-05T18:00').toISOString(),
        })
      );
    });
    expect(onUpdated).toHaveBeenCalled();
  });

  it('revierte a ACTIVO si se cancela el modal de cierre', () => {
    render(
      <EventoAtpEditarForm
        evento={evento}
        basePath="/admin/eventos-atp"
        onUpdated={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Estado del evento/i), {
      target: { value: 'FINALIZADO' },
    });

    const dialog = screen.getByRole('dialog', { name: /Finalizar Evento ATP/i });
    fireEvent.click(within(dialog).getByRole('button', { name: /Cancelar/i }));

    expect(screen.getByLabelText(/Estado del evento/i)).toHaveValue('ACTIVO');
  });

  it('muestra el evento en solo lectura cuando ya está finalizado', () => {
    render(
      <EventoAtpEditarForm
        evento={{ ...evento, estado: 'FINALIZADO' }}
        basePath="/admin/eventos-atp"
        onUpdated={vi.fn()}
      />
    );

    expect(
      screen.getByText(/no admiten nuevas ediciones/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Guardar cambios/i })
    ).not.toBeInTheDocument();
  });

  it('muestra el error del servidor cuando el evento ya no es editable', async () => {
    vi.spyOn(eventosAtpService, 'actualizarEventoAtp').mockRejectedValueOnce(
      new eventosAtpService.EventoAtpServiceError({
        message: 'No es posible editar un Evento ATP en estado FINALIZADO.',
        statusCode: 409,
      })
    );

    render(
      <EventoAtpEditarForm
        evento={evento}
        basePath="/admin/eventos-atp"
        onUpdated={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Guardar cambios/i }));

    expect(
      await screen.findByText(/No es posible editar un Evento ATP/i)
    ).toBeInTheDocument();
    expect(mockShowError).toHaveBeenCalled();
  });
});
