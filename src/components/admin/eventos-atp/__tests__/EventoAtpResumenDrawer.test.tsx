import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import EventoAtpResumenDrawer from '../EventoAtpResumenDrawer';
import * as eventosAtpService from '@/services/eventosAtpService';
import type { EventoAtpResumen } from '@/types/eventoAtp';

const mockUsePuedeExportarSenapred = vi.fn(() => false);
vi.mock('@/hooks/usePuedeExportarSenapred', () => ({
  usePuedeExportarSenapred: () => mockUsePuedeExportarSenapred(),
}));

const evento: EventoAtpResumen = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion: 'Sistema frontal con precipitaciones intensas.',
  tipoAmenaza: 'METEOROLOGICA',
  nivelAlerta: 'AMARILLA',
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO',
  cuadrantes: [],
  creadoPorId: '00000000-0000-4000-8000-000000000001',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  totalVinculados: 14,
};

describe('EventoAtpResumenDrawer (H62)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePuedeExportarSenapred.mockReturnValue(false);
    vi.spyOn(
      eventosAtpService,
      'obtenerResumenEventoAtp'
    ).mockResolvedValue({
      exito: true,
      mensaje: 'ok',
      datos: {
        ...evento,
        contadores: {
          incidentes: 8,
          eventosPrevencion: 3,
          recuperaciones: 2,
          eventosAsistenciaSocial: 1,
          total: 14,
        },
      },
    });
  });

  it('carga y muestra los contadores agregados del evento', async () => {
    render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
      />
    );

    expect(
      screen.getByRole('heading', { name: 'ATP-2026-0001' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Comunal centralizado')
    ).toBeInTheDocument();

    expect(await screen.findByTestId('contador-incidentes')).toHaveTextContent(
      '8'
    );
    expect(await screen.findByTestId('contador-prevencion')).toHaveTextContent(
      '3'
    );
    expect(
      await screen.findByTestId('contador-recuperaciones')
    ).toHaveTextContent('2');
    expect(
      await screen.findByTestId('contador-asistencia-social')
    ).toHaveTextContent('1');
    expect(await screen.findByTestId('contador-total')).toHaveTextContent('14');
    expect(eventosAtpService.obtenerResumenEventoAtp).toHaveBeenCalledWith(
      evento.id
    );
  });

  it('no muestra datos ni contadores del evento anterior al cambiar de fila', async () => {
    const eventoB: EventoAtpResumen = {
      ...evento,
      id: '50000000-0000-4000-8000-000000000002',
      codigo: 'ATP-2026-0002',
      nombre: 'Marejadas Costa',
    };

    let resolverB: ((value: Awaited<ReturnType<typeof eventosAtpService.obtenerResumenEventoAtp>>) => void) | undefined;

    vi.mocked(eventosAtpService.obtenerResumenEventoAtp)
      .mockResolvedValueOnce({
        exito: true,
        mensaje: 'ok',
        datos: {
          ...evento,
          contadores: {
            incidentes: 8,
            eventosPrevencion: 3,
            recuperaciones: 2,
            eventosAsistenciaSocial: 1,
            total: 14,
          },
        },
      })
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolverB = resolve;
        })
      );

    const { rerender } = render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/admin/eventos-atp"
      />
    );

    expect(await screen.findByTestId('contador-total')).toHaveTextContent('14');

    rerender(
      <EventoAtpResumenDrawer
        evento={eventoB}
        isOpen
        onClose={vi.fn()}
        basePath="/admin/eventos-atp"
      />
    );

    // Mientras carga B no deben quedar visibles los contadores de A.
    expect(screen.queryByTestId('contador-total')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ATP-2026-0002' })).toBeInTheDocument();

    resolverB?.({
      exito: true,
      mensaje: 'ok',
      datos: {
        ...eventoB,
        contadores: {
          incidentes: 1,
          eventosPrevencion: 0,
          recuperaciones: 0,
          eventosAsistenciaSocial: 0,
          total: 1,
        },
      },
    });

    expect(await screen.findByTestId('contador-total')).toHaveTextContent('1');
  });

  it('conserva el enlace al detalle completo del Evento ATP', async () => {
    render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
      />
    );

    const enlace = screen.getByRole('link', {
      name: /Ver detalle completo/i,
    });
    expect(enlace).toHaveAttribute(
      'href',
      `/gestion/admin/eventos-atp/${evento.id}`
    );
    await screen.findByTestId('contador-total');
  });

  it('muestra el error y permite reintentar la carga del resumen', async () => {
    vi.mocked(eventosAtpService.obtenerResumenEventoAtp)
      .mockResolvedValueOnce({
        exito: false,
        mensaje: 'No fue posible obtener el resumen.',
      })
      .mockResolvedValueOnce({
        exito: true,
        mensaje: 'ok',
        datos: {
          ...evento,
          contadores: {
            incidentes: 0,
            eventosPrevencion: 0,
            recuperaciones: 0,
            eventosAsistenciaSocial: 0,
            total: 0,
          },
        },
      });

    render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/admin/eventos-atp"
      />
    );

    expect(
      await screen.findByText(/No fue posible obtener el resumen/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() =>
      expect(screen.getByTestId('contador-total')).toHaveTextContent('0')
    );
  });

  it('cierra el drawer con Escape', async () => {
    const onClose = vi.fn();

    render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={onClose}
        basePath="/admin/eventos-atp"
      />
    );

    await screen.findByTestId('contador-total');
    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onClose).toHaveBeenCalled();
  });

  it('no muestra contadores del evento anterior al abrir un evento distinto', async () => {
    const eventoB: EventoAtpResumen = {
      ...evento,
      id: '50000000-0000-4000-8000-000000000002',
      codigo: 'ATP-2026-0002',
      nombre: 'Evento B',
      totalVinculados: 2,
    };

    let resolverB: ((valor: Awaited<ReturnType<typeof eventosAtpService.obtenerResumenEventoAtp>>) => void) | undefined;

    vi.mocked(eventosAtpService.obtenerResumenEventoAtp).mockImplementation((id) => {
      if (id === eventoB.id) {
        return new Promise((resolve) => {
          resolverB = resolve;
        });
      }

      return Promise.resolve({
        exito: true,
        mensaje: 'ok',
        datos: {
          ...evento,
          contadores: {
            incidentes: 8,
            eventosPrevencion: 3,
            recuperaciones: 2,
            eventosAsistenciaSocial: 1,
            total: 14,
          },
        },
      });
    });

    const { rerender } = render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/admin/eventos-atp"
      />
    );

    await waitFor(() =>
      expect(screen.getByTestId('contador-total')).toHaveTextContent('14')
    );

    rerender(
      <EventoAtpResumenDrawer
        evento={eventoB}
        isOpen
        onClose={vi.fn()}
        basePath="/admin/eventos-atp"
      />
    );

    expect(screen.getByText('ATP-2026-0002')).toBeInTheDocument();
    expect(screen.queryByTestId('contador-total')).not.toBeInTheDocument();

    await act(async () => {
      await Promise.resolve();
    });

    await act(async () => {
      resolverB?.({
        exito: true,
        mensaje: 'ok',
        datos: {
          ...eventoB,
          contadores: {
            incidentes: 1,
            eventosPrevencion: 1,
            recuperaciones: 0,
            eventosAsistenciaSocial: 0,
            total: 2,
          },
        },
      });
    });

    await waitFor(() =>
      expect(screen.getByTestId('contador-total')).toHaveTextContent('2')
    );
  });

  it('cierra el drawer al hacer clic en el backdrop', async () => {
    const onClose = vi.fn();

    render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={onClose}
        basePath="/admin/eventos-atp"
      />
    );

    await screen.findByTestId('contador-total');
    await act(async () => {
      fireEvent.click(screen.getByTestId('evento-atp-resumen-drawer'));
    });

    expect(onClose).toHaveBeenCalled();
  });

  it('muestra Editar Evento ATP solo para eventos ACTIVO con permiso de edición', async () => {
    const { rerender } = render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
        puedeEditar
      />
    );

    await screen.findByTestId('contador-total');

    const enlaceEditar = screen.getByRole('link', {
      name: /Editar Evento ATP/i,
    });
    expect(enlaceEditar).toHaveAttribute(
      'href',
      `/gestion/admin/eventos-atp/${evento.id}/editar`
    );

    rerender(
      <EventoAtpResumenDrawer
        evento={{ ...evento, estado: 'FINALIZADO' }}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
        puedeEditar
      />
    );
    expect(
      screen.queryByRole('link', { name: /Editar Evento ATP/i })
    ).not.toBeInTheDocument();

    rerender(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
        puedeEditar={false}
      />
    );
    expect(
      screen.queryByRole('link', { name: /Editar Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('propaga el evento actualizado por props sobre el resumen previo y conserva los contadores', async () => {
    const { rerender } = render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
        puedeEditar
      />
    );

    expect(await screen.findByTestId('contador-total')).toHaveTextContent('14');
    expect(screen.getByText('Sistema Frontal Mayo 2026')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Editar Evento ATP/i })
    ).toBeInTheDocument();

    rerender(
      <EventoAtpResumenDrawer
        evento={{
          ...evento,
          nombre: 'Sistema Frontal Actualizado',
          nivelAlerta: 'ROJA',
          estado: 'FINALIZADO',
          actualizadoEn: '2026-05-05T19:00:00.000Z',
        }}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
        puedeEditar
      />
    );

    expect(screen.getByText('Sistema Frontal Actualizado')).toBeInTheDocument();
    expect(screen.queryByText('Sistema Frontal Mayo 2026')).not.toBeInTheDocument();
    expect(screen.getByText('Finalizado')).toBeInTheDocument();
    expect(screen.getByText('Alerta Roja')).toBeInTheDocument();
    expect(screen.getByTestId('contador-total')).toHaveTextContent('14');
    expect(
      screen.queryByRole('link', { name: /Editar Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('muestra el botón Generar Informe ALFA con href correcto solo cuando usePuedeExportarSenapred() es true (BUG-H46-WEB-09)', async () => {
    mockUsePuedeExportarSenapred.mockReturnValue(false);
    const { rerender } = render(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
      />
    );
    await screen.findByTestId('contador-total');
    expect(screen.queryByRole('link', { name: /Generar Informe ALFA/i })).toBeNull();

    mockUsePuedeExportarSenapred.mockReturnValue(true);
    rerender(
      <EventoAtpResumenDrawer
        evento={evento}
        isOpen
        onClose={vi.fn()}
        basePath="/gestion/admin/eventos-atp"
      />
    );
    const enlaceAlfa = screen.getByRole('link', { name: /Generar Informe ALFA/i });
    expect(enlaceAlfa).toHaveAttribute(
      'href',
      `/gestion/reportes?eventoAtpId=${evento.id}`
    );
    expect(screen.queryByRole('button', { name: /^Cerrar$/i })).toBeNull();
  });
});
