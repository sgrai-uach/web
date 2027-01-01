import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MisionTimeline } from '../MisionTimeline';
import * as misionesService from '@/services/misionesService';
import * as socketClient from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import { obtenerVarianteChipHito } from '@/lib/utils/misionHitosUtils';
import type { MisionHitoTimelineItem } from '@/types/misiones';

vi.mock('next/dynamic', () => ({
  default: () => {
    const MockMiniMapa = ({
      latitud,
      longitud,
      codigo,
    }: {
      latitud: number;
      longitud: number;
      codigo: string;
    }) => (
      <div
        data-testid="mock-hito-minimapa"
        data-lat={latitud}
        data-lng={longitud}
        data-codigo={codigo}
      />
    );
    return MockMiniMapa;
  },
}));

let socketListeners: Record<string, ((...args: unknown[]) => void)[]> = {};
let nextRoomJoinAck: { ok: boolean; error?: string } = { ok: true };

const mockSocket = {
  connected: true,
  connect: vi.fn(),
  emit: vi.fn((_event: string, _room: unknown, maybeAck?: unknown) => {
    if (typeof maybeAck === 'function') {
      (maybeAck as (ack: { ok: boolean; error?: string }) => void)(nextRoomJoinAck);
    }
  }),
  on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (!socketListeners[event]) socketListeners[event] = [];
    socketListeners[event].push(handler);
  }),
  off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (socketListeners[event]) {
      socketListeners[event] = socketListeners[event].filter((h) => h !== handler);
    }
  }),
};

vi.mock('@/lib/socket/client', () => ({
  getSocket: vi.fn(() => mockSocket),
}));

function crearHitoMock(
  overrides: Partial<MisionHitoTimelineItem> = {}
): MisionHitoTimelineItem {
  return {
    id: 'hito-1',
    misionId: 'mision-hu23-1',
    hito: 'DESPACHADA',
    etiqueta: 'Despacho',
    descripcion: 'Misión despachada desde Centro de Mando.',
    registradoPorId: 'u-enc-1',
    registradoPor: {
      id: 'u-enc-1',
      nombre: 'María González',
      email: 'maria.gonzalez@valdivia.cl',
      rolNombre: 'Encargado',
    },
    latitud: null,
    longitud: null,
    tieneCoordenadas: false,
    metadatos: null,
    creadoEn: '2026-11-30T23:45:00.000Z',
    fechaLocal: '30-11-2026',
    horaLocal: '20:45:00',
    fechaHoraChile: '30-11-2026 20:45:00',
    zonaHoraria: 'America/Santiago',
    ...overrides,
  };
}

describe('Componente MisionTimeline (HU-23)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    socketListeners = {};
    nextRoomJoinAck = { ok: true };
    mockSocket.connected = true;
    vi.mocked(socketClient.getSocket).mockReturnValue(mockSocket as never);
  });

  it('muestra estado de carga mientras consulta GET /api/misiones/{id}/hitos', async () => {
    vi.spyOn(misionesService, 'obtenerHitosMision').mockImplementation(
      () => new Promise(() => {})
    );

    render(<MisionTimeline misionId="mision-hu23-1" />);

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId('mision-timeline-loading')).toBeInTheDocument();
  });

  it('renderiza hitos en orden cronológico ascendente (creadoEn ASC, id ASC) con formato chileno y responsable resuelto o nulo', async () => {
    const hitoTardio = crearHitoMock({
      id: 'hito-3',
      hito: 'LLEGADA_TERRENO',
      etiqueta: 'Llegada a Terreno',
      descripcion: 'Patrulla arriba al punto de emergencia.',
      registradoPorId: 'u-pat-1',
      registradoPor: {
        id: 'u-pat-1',
        nombre: 'Carlos Muñoz',
        email: 'carlos.munoz@valdivia.cl',
        rolNombre: 'Patrulla',
      },
      latitud: -39.819588,
      longitud: -73.245209,
      tieneCoordenadas: true,
      creadoEn: '2026-11-30T23:55:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:55:00',
      fechaHoraChile: '30-11-2026 20:55:00',
    });

    const hitoInicial = crearHitoMock({
      id: 'hito-1',
      hito: 'MISION_PLANIFICADA',
      etiqueta: 'Misión Planificada',
      descripcion: 'Misión creada automáticamente por sistema.',
      registradoPorId: null,
      registradoPor: null,
      latitud: null,
      longitud: null,
      tieneCoordenadas: false,
      creadoEn: '2026-11-30T23:40:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:40:00',
      fechaHoraChile: '30-11-2026 20:40:00',
    });

    const hitoEmpateB = crearHitoMock({
      id: 'hito-2b',
      hito: 'MISION_ACEPTADA',
      etiqueta: 'Misión Aceptada',
      descripcion: 'Misión aceptada desde dispositivo móvil.',
      creadoEn: '2026-11-30T23:45:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:45:00',
      fechaHoraChile: '30-11-2026 20:45:00',
    });

    const hitoEmpateA = crearHitoMock({
      id: 'hito-2a',
      hito: 'DESPACHADA',
      etiqueta: 'Despacho',
      descripcion: 'Despacho confirmado hacia patrulla.',
      creadoEn: '2026-11-30T23:45:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:45:00',
      fechaHoraChile: '30-11-2026 20:45:00',
    });

    // Se entregan desordenados para verificar orden ascendente por (creadoEn, id)
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [hitoTardio, hitoEmpateB, hitoInicial, hitoEmpateA],
      mensaje: 'OK',
    });

    render(<MisionTimeline misionId="mision-hu23-1" userId="u-enc-1" />);

    await waitFor(() => {
      expect(screen.getByTestId('mision-timeline-list')).toBeInTheDocument();
    });

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(4);
    expect(items[0].getAttribute('data-testid')).toBe('timeline-hito-hito-1');
    expect(items[1].getAttribute('data-testid')).toBe('timeline-hito-hito-2a');
    expect(items[2].getAttribute('data-testid')).toBe('timeline-hito-hito-2b');
    expect(items[3].getAttribute('data-testid')).toBe('timeline-hito-hito-3');

    // Formato horario chileno exacto (DD-MM-YYYY HH:mm:ss)
    expect(screen.getByTestId('timeline-hito-fecha-hito-1')).toHaveTextContent(
      '30-11-2026 20:40:00'
    );
    expect(screen.getByTestId('timeline-hito-fecha-hito-3')).toHaveTextContent(
      '30-11-2026 20:55:00'
    );
    expect(screen.getByText(/Hora local Chile \(America\/Santiago\)/i)).toBeInTheDocument();

    // Responsable nulo vs resuelto
    expect(screen.getByTestId('timeline-hito-responsable-hito-1')).toHaveTextContent(
      'Sistema / Registro automático'
    );
    expect(screen.getByTestId('timeline-hito-responsable-hito-3')).toHaveTextContent(
      'Carlos Muñoz'
    );
    expect(screen.getByTestId('timeline-hito-responsable-hito-3')).toHaveTextContent(
      '(Patrulla)'
    );

    // Sin emojis en el contenido renderizado
    const seccion = screen.getByTestId('mision-timeline-section');
    expect(/\p{Extended_Pictographic}/u.test(seccion.textContent || '')).toBe(false);
  });

  it('renderiza indicador GPS y botón "Ver en mapa" solo cuando tieneCoordenadas === true', async () => {
    const onVerEnMapa = vi.fn();
    const hitoConGps = crearHitoMock({
      id: 'hito-gps',
      hito: 'LLEGADA_TERRENO',
      etiqueta: 'Llegada a Terreno',
      latitud: -39.819588,
      longitud: -73.245209,
      tieneCoordenadas: true,
    });
    const hitoSinGps = crearHitoMock({
      id: 'hito-sin-gps',
      hito: 'DESPACHADA',
      etiqueta: 'Despacho',
      latitud: null,
      longitud: null,
      tieneCoordenadas: false,
      creadoEn: '2026-11-30T23:40:00.000Z',
    });

    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [hitoSinGps, hitoConGps],
      mensaje: 'OK',
    });

    render(<MisionTimeline misionId="mision-hu23-1" onVerEnMapa={onVerEnMapa} />);

    await waitFor(() => {
      expect(screen.getByTestId('timeline-hito-gps-hito-gps')).toBeInTheDocument();
    });

    expect(screen.queryByTestId('timeline-hito-gps-hito-sin-gps')).not.toBeInTheDocument();
    expect(screen.getByTestId('timeline-hito-gps-hito-gps')).toHaveTextContent(
      '-39.81959, -73.24521'
    );

    fireEvent.click(screen.getByTestId('timeline-hito-mapa-btn-hito-gps'));
    expect(onVerEnMapa).toHaveBeenCalledTimes(1);
    expect(onVerEnMapa).toHaveBeenCalledWith({
      hitoId: 'hito-gps',
      misionId: 'mision-hu23-1',
      etiqueta: 'Llegada a Terreno',
      descripcion: 'Misión despachada desde Centro de Mando.',
      fechaHoraChile: '30-11-2026 20:45:00',
      latitud: -39.819588,
      longitud: -73.245209,
    });
  });

  it('despliega mini-mapa inline de respaldo cuando no se pasa onVerEnMapa', async () => {
    const hitoConGps = crearHitoMock({
      id: 'hito-inline-gps',
      latitud: -39.8195,
      longitud: -73.2452,
      tieneCoordenadas: true,
    });

    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [hitoConGps],
      mensaje: 'OK',
    });

    render(<MisionTimeline misionId="mision-hu23-1" />);

    await waitFor(() => {
      expect(screen.getByTestId('timeline-hito-mapa-btn-hito-inline-gps')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('timeline-hito-mapa-btn-hito-inline-gps'));
    expect(screen.getByTestId('timeline-hito-minimapa-hito-inline-gps')).toBeInTheDocument();
  });

  it('maneja estado vacío (data: []) en español', async () => {
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [],
      mensaje: 'Sin hitos',
    });

    render(<MisionTimeline misionId="mision-hu23-1" />);

    await waitFor(() => {
      expect(screen.getByTestId('mision-timeline-empty')).toBeInTheDocument();
    });

    expect(screen.getByText('Sin hitos registrados aún')).toBeInTheDocument();
  });

  it('maneja estado de error en español y permite reintentar', async () => {
    const spy = vi
      .spyOn(misionesService, 'obtenerHitosMision')
      .mockResolvedValueOnce({
        exito: false,
        data: [],
        codigoError: 403,
        mensaje: 'No tienes permisos suficientes (misiones:leer) para visualizar la línea de tiempo de esta misión.',
      })
      .mockResolvedValueOnce({
        exito: true,
        data: [crearHitoMock({ id: 'hito-recuperado', etiqueta: 'Despacho' })],
        mensaje: 'OK',
      });

    render(<MisionTimeline misionId="mision-hu23-1" />);

    await waitFor(() => {
      expect(screen.getByTestId('mision-timeline-error')).toBeInTheDocument();
    });
    expect(screen.getByText(/misiones:leer/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() => {
      expect(screen.getByTestId('timeline-hito-hito-recuperado')).toBeInTheDocument();
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('se une a la sala mision:{misionId}, actualiza en vivo vía mision:hito_registrado, filtra otras misiones, deduplica por id y preserva orden ante concurrencia', async () => {
    const hitoInicial = crearHitoMock({
      id: 'h-10',
      hito: 'MISION_PLANIFICADA',
      etiqueta: 'Misión Planificada',
      creadoEn: '2026-11-30T23:40:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:40:00',
      fechaHoraChile: '30-11-2026 20:40:00',
    });

    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [hitoInicial],
      mensaje: 'OK',
    });

    const liberarSuscriptorExterno = suscribirSalasSocket(mockSocket as never, [
      { sala: 'encargado' },
      { sala: 'sala:encargados' },
    ]);

    const { unmount } = render(<MisionTimeline misionId="mision-hu23-1" />);

    await waitFor(() => {
      expect(screen.getByTestId('timeline-hito-h-10')).toBeInTheDocument();
    });

    expect(mockSocket.emit).toHaveBeenCalledWith(
      'join',
      'mision:mision-hu23-1',
      expect.any(Function)
    );
    expect(mockSocket.emit).toHaveBeenCalledWith(
      'unirse',
      'mision:mision-hu23-1',
      expect.any(Function)
    );
    await waitFor(() => {
      expect(screen.getByTestId('mision-timeline-live-badge')).toHaveTextContent('En vivo');
    });

    const hitoOtraMision = crearHitoMock({
      id: 'h-ajeno',
      misionId: 'otra-mision-999',
      etiqueta: 'Hito Ajeno',
      descripcion: 'No debe mostrarse',
    });

    const hitoTardio = crearHitoMock({
      id: 'h-30',
      hito: 'REPORTE_PARCIAL',
      etiqueta: 'Reporte Parcial',
      descripcion: 'Avance de despeje en terreno.',
      creadoEn: '2026-11-30T23:55:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:55:00',
      fechaHoraChile: '30-11-2026 20:55:00',
    });

    const hitoIntermedioDesordenado = crearHitoMock({
      id: 'h-20',
      hito: 'LLEGADA_TERRENO',
      etiqueta: 'Llegada a Terreno',
      descripcion: 'Cuadrilla arribó al sector.',
      latitud: -39.82,
      longitud: -73.24,
      tieneCoordenadas: true,
      creadoEn: '2026-11-30T23:48:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:48:00',
      fechaHoraChile: '30-11-2026 20:48:00',
    });

    // Emisiones concurrentes, fuera de orden, de otra misión y duplicadas por id
    act(() => {
      socketListeners['mision:hito_registrado']?.forEach((cb) => {
        cb(hitoOtraMision);
        cb(hitoTardio);
        cb(hitoIntermedioDesordenado);
        cb(hitoTardio); // Duplicado exacto por id
        cb({ ...hitoIntermedioDesordenado }); // Duplicado concurrente por id
      });
    });

    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(3);
    });

    expect(screen.queryByText('Hito Ajeno')).not.toBeInTheDocument();

    const itemsOrdenados = screen.getAllByRole('listitem');
    expect(itemsOrdenados[0].getAttribute('data-testid')).toBe('timeline-hito-h-10');
    expect(itemsOrdenados[1].getAttribute('data-testid')).toBe('timeline-hito-h-20');
    expect(itemsOrdenados[2].getAttribute('data-testid')).toBe('timeline-hito-h-30');
    expect(screen.getByTestId('timeline-hito-gps-h-20')).toBeInTheDocument();

    unmount();
    expect(mockSocket.emit).toHaveBeenCalledWith('leave', 'mision:mision-hu23-1');
    expect(mockSocket.emit).toHaveBeenCalledWith('salir', 'mision:mision-hu23-1');
    expect(mockSocket.emit).not.toHaveBeenCalledWith('salir', 'sala:encargados');
    liberarSuscriptorExterno();
    expect(mockSocket.emit).toHaveBeenCalledWith('salir', 'sala:encargados');
  });

  it('BUG-H23-WEB-02: oculta badge "En vivo" si el servidor rechaza ACK en sala mision:{id} o si falla la petición REST', async () => {
    nextRoomJoinAck = {
      ok: false,
      error: "Se requiere autenticación JWT para suscribirse a la sala 'mision:mision-hu23-ack'.",
    };

    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [crearHitoMock({ id: 'h-ack-1', misionId: 'mision-hu23-ack' })],
      mensaje: 'OK',
    });

    const { rerender } = render(<MisionTimeline misionId="mision-hu23-ack" />);

    await waitFor(() => {
      expect(screen.getByTestId('timeline-hito-h-ack-1')).toBeInTheDocument();
    });
    expect(screen.queryByTestId('mision-timeline-live-badge')).not.toBeInTheDocument();

    // Incluso con ACK válido, si REST retorna error (403/500), el badge En vivo no debe mostrarse
    nextRoomJoinAck = { ok: true };
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: false,
      data: [],
      codigoError: 403,
      mensaje: 'Sin permiso misiones:leer',
    });

    rerender(<MisionTimeline misionId="mision-hu23-err" />);
    await waitFor(() => {
      expect(screen.getByTestId('mision-timeline-error')).toBeInTheDocument();
    });
    expect(screen.queryByTestId('mision-timeline-live-badge')).not.toBeInTheDocument();
  });

  it('BUG-H23-WEB-04: asigna variantes semánticas correctas para PATRULLA_EN_TRANSITO, DESPLIEGUE_INICIO y CIERRE_MISION', () => {
    expect(obtenerVarianteChipHito('PATRULLA_EN_TRANSITO')).toBe('warning');
    expect(obtenerVarianteChipHito('DESPLIEGUE_INICIO')).toBe('warning');
    expect(obtenerVarianteChipHito('CIERRE_MISION')).toBe('success');
  });

  it('preserva un evento mision:hito_registrado recibido antes de completar la carga inicial REST', async () => {
    let resolverHitos!: (value: {
      exito: boolean;
      data: ReturnType<typeof crearHitoMock>[];
      mensaje: string;
    }) => void;

    vi.spyOn(misionesService, 'obtenerHitosMision').mockReturnValueOnce(
      new Promise((resolve) => {
        resolverHitos = resolve;
      }) as ReturnType<typeof misionesService.obtenerHitosMision>
    );

    render(<MisionTimeline misionId="mision-race-1" />);

    const hitoSocket = crearHitoMock({
      id: 'h-race-2',
      misionId: 'mision-race-1',
      hito: 'MISION_ACEPTADA',
      etiqueta: 'Asignación Aceptada por Cuadrilla',
      descripcion: 'Llegó por Socket antes de resolver REST.',
      creadoEn: '2026-11-30T23:45:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:45:00',
      fechaHoraChile: '30-11-2026 20:45:00',
    });

    act(() => {
      socketListeners['mision:hito_registrado']?.forEach((cb) => {
        cb(hitoSocket);
      });
    });

    const hitoRest = crearHitoMock({
      id: 'h-race-1',
      misionId: 'mision-race-1',
      hito: 'MISION_DESPACHADA',
      etiqueta: 'Despacho',
      descripcion: 'Hito inicial desde REST.',
      creadoEn: '2026-11-30T23:40:00.000Z',
      fechaLocal: '30-11-2026',
      horaLocal: '20:40:00',
      fechaHoraChile: '30-11-2026 20:40:00',
    });

    await act(async () => {
      resolverHitos({
        exito: true,
        data: [hitoRest],
        mensaje: 'OK',
      });
    });

    await waitFor(() => {
      expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    const itemsOrdenados = screen.getAllByRole('listitem');
    expect(itemsOrdenados[0].getAttribute('data-testid')).toBe('timeline-hito-h-race-1');
    expect(itemsOrdenados[1].getAttribute('data-testid')).toBe('timeline-hito-h-race-2');
    expect(screen.getByText('Asignación Aceptada por Cuadrilla')).toBeInTheDocument();
  });
});
