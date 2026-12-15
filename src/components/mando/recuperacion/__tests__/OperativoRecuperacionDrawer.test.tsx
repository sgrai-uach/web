import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { OperativoRecuperacionDrawer } from '../OperativoRecuperacionDrawer';
import * as recuperacionService from '@/services/recuperacionService';
import * as eventosAtpService from '@/services/eventosAtpService';
import * as permisoHook from '@/hooks/usePuedeVincularEventoAtp';
import * as permisoCerrarHook from '@/hooks/usePuedeCerrarRecuperacion';
import { getSocket } from '@/lib/socket/client';
import type { OperativoRecuperacionDetalle } from '@/types/recuperacion';
import type { ResultadoVinculacion } from '@/types/eventoAtp';

vi.mock('@/lib/socket/client', () => {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
  const mockSocket = {
    connected: true,
    connect: vi.fn(),
    emit: vi.fn(),
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(handler);
      return mockSocket;
    }),
    off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((h) => h !== handler);
      }
      return mockSocket;
    }),
    _trigger: (event: string, payload?: unknown) => {
      if (listeners[event]) {
        listeners[event].forEach((cb) => cb(payload));
      }
    },
    _clear: () => {
      Object.keys(listeners).forEach((k) => delete listeners[k]);
    },
  };
  return { getSocket: () => mockSocket };
});

const mockShowError = vi.fn();

vi.mock('@/components/ui/Toast', () => ({
  useOptionalToast: () => ({
    showError: mockShowError,
  }),
}));

const mockDetalle: OperativoRecuperacionDetalle = {
  id: 'op-1',
  codigo: 'REC-2026-0001',
  nombre: 'Entrega de Zinc',
  descripcion: 'Operativo en sector Collico',
  sector: 'Collico',
  direccionTexto: null,
  prioridad: 'ALTA',
  contactoNombre: null,
  contactoTelefono: null,
  latitud: -39.8,
  longitud: -73.2,
  estado: 'EN_EJECUCION',
  familiasAfectadas: 3,
  delegacion: { id: 'd1', codigo: 'DEL_NORTE', nombre: 'Delegación Norte' },
  creadoPor: { id: 'u1', nombre: 'Juan Pérez' },
  mision: {
    id: 'm1',
    codigo: 'MIS-2026-0001',
    titulo: 'Entrega',
    estado: 'EN_CURSO',
    tipoMision: 'RECUPERACION',
  },
  patrulla: { id: 'p1', nombre: 'Patrulla Alfa', estado: 'EN_RECUPERACION' },
  recursos: [{ recursoId: 'r1', nombre: 'Planchas de Zinc', cantidadAsignada: 20 }],
  cantidadInsumosAsignados: 20,
  totalTiposInsumos: 1,
  historial: [
    {
      id: 'h1',
      tipo: 'CREACION',
      titulo: 'Operativo registrado',
      descripcion: 'Creado en sistema',
      registradoPor: { id: 'u1', nombre: 'Juan Pérez' },
      creadoEn: '2026-11-24T12:00:00.000Z',
    },
  ],
  creadoEn: '2026-11-24T12:00:00.000Z',
  actualizadoEn: '2026-11-24T12:00:00.000Z',
  fechaCierre: null,
  observacionesCierre: null,
};

describe('OperativoRecuperacionDrawer (HU-73)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (getSocket() as unknown as { _clear: () => void })._clear();
  });

  it('no debe repetir fetch ante cambios de referencia de onCerrar y debe cerrar con Escape', async () => {
    const spy = vi
      .spyOn(recuperacionService, 'obtenerDetalleOperativoRecuperacion')
      .mockResolvedValue(mockDetalle);
    const onCerrar1 = vi.fn();
    const onCerrar2 = vi.fn();

    const { rerender } = render(
      <OperativoRecuperacionDrawer operativoId="op-1" onCerrar={onCerrar1} />
    );

    expect(await screen.findByText('Planchas de Zinc')).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);

    rerender(<OperativoRecuperacionDrawer operativoId="op-1" onCerrar={onCerrar2} />);
    expect(spy).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCerrar2).toHaveBeenCalledTimes(1);
  });

  it('debe notificar toast y cerrar automáticamente ante 404 Not Found', async () => {
    vi.spyOn(recuperacionService, 'obtenerDetalleOperativoRecuperacion').mockRejectedValue(
      new recuperacionService.RecuperacionServiceError('No encontrado', { statusCode: 404 })
    );
    const onCerrar = vi.fn();

    render(<OperativoRecuperacionDrawer operativoId="op-404" onCerrar={onCerrar} />);

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith('No encontrado');
      expect(onCerrar).toHaveBeenCalledTimes(1);
    });
  });

  it('H60: integra VinculoEventoAtpPanel y recarga el detalle al recibir evento_atp:vinculado por WebSocket', async () => {
    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: eventoAtpId,
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          descripcion: 'Sistema frontal.',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          fechaInicio: '2026-05-01T10:00:00.000Z',
          fechaTermino: '2026-05-03T18:00:00.000Z',
          estado: 'ACTIVO',
          delegaciones: [],
          creadoPorId: '00000000-0000-4000-8000-000000000003',
          creadoEn: '2026-05-01T09:55:00.000Z',
          actualizadoEn: '2026-05-01T09:55:00.000Z',
          totalVinculados: 0,
        },
      ],
      mensaje: 'ok',
    });
    const vincularSpy = vi
      .spyOn(eventosAtpService, 'vincularEntidadesEventoAtp')
      .mockResolvedValue({
        eventoAtpId,
        accion: 'VINCULADO',
        entidades: {
          incidentes: [],
          eventosPrevencion: [],
          recuperaciones: [],
          eventosAsistenciaSocial: [],
        },
        reasignadas: [],
        noEncontradas: [],
        noDesvinculadas: [],
        vinculadoPorId: '00000000-0000-4000-8000-000000000003',
        ocurridoEn: '2026-05-01T10:00:00.000Z',
      } as ResultadoVinculacion);
    const detalleSpy = vi
      .spyOn(recuperacionService, 'obtenerDetalleOperativoRecuperacion')
      .mockResolvedValue({ ...mockDetalle, eventoAtpId: null });
    const onOperativoActualizado = vi.fn();

    render(
      <OperativoRecuperacionDrawer
        operativoId="op-1"
        onCerrar={vi.fn()}
        onOperativoActualizado={onOperativoActualizado}
      />
    );

    const select = await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    await waitFor(() =>
      expect(screen.getByText(/ATP-2026-0001 · Sistema Frontal/)).toBeInTheDocument()
    );
    expect(detalleSpy).toHaveBeenCalledTimes(1);

    fireEvent.change(select, { target: { value: eventoAtpId } });
    fireEvent.click(screen.getByRole('button', { name: /Vincular Evento ATP/i }));

    await waitFor(() => {
      expect(vincularSpy).toHaveBeenCalledWith(eventoAtpId, {
        recuperacionIds: ['op-1'],
      });
    });
    expect(onOperativoActualizado).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(detalleSpy).toHaveBeenCalledTimes(2));

    act(() => {
      (getSocket() as unknown as { _trigger: (ev: string, p?: unknown) => void })._trigger(
        'evento_atp:vinculado',
        { eventoAtpId }
      );
    });

    await waitFor(() => expect(detalleSpy).toHaveBeenCalledTimes(3));
  });

  it('debe cerrar automáticamente ModalCerrarOperativoRecuperacion si el detalle deja de estar EN_EJECUCION', async () => {
    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(permisoCerrarHook, 'usePuedeCerrarRecuperacion').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [],
      mensaje: 'ok',
    });
    const detalleSpy = vi
      .spyOn(recuperacionService, 'obtenerDetalleOperativoRecuperacion')
      .mockResolvedValueOnce({ ...mockDetalle, eventoAtpId })
      .mockResolvedValueOnce({ ...mockDetalle, eventoAtpId, estado: 'COMPLETADA' });

    render(<OperativoRecuperacionDrawer operativoId="op-1" onCerrar={vi.fn()} />);

    const botonDeclarar = await screen.findByRole('button', {
      name: /Declarar Concluido/i,
    });
    fireEvent.click(botonDeclarar);

    expect(
      await screen.findByRole('button', {
        name: /Confirmar y Declarar Concluido/i,
      })
    ).toBeInTheDocument();

    act(() => {
      (getSocket() as unknown as { _trigger: (ev: string, p?: unknown) => void })._trigger(
        'evento_atp:vinculado',
        { eventoAtpId }
      );
    });

    await waitFor(() => expect(detalleSpy).toHaveBeenCalledTimes(2));
    await waitFor(() => {
      expect(
        screen.queryByRole('button', {
          name: /Confirmar y Declarar Concluido/i,
        })
      ).not.toBeInTheDocument();
    });
  });
});
