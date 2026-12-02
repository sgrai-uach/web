import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useEventosAsistenciaSocial } from '../useEventosAsistenciaSocial';
import { getSocket } from '@/lib/socket/client';
import * as asistenciaSocialService from '@/services/asistenciaSocialService';
import type { EventoAsistenciaSocialItem } from '@/types/asistenciaSocial';

vi.mock('@/lib/socket/client', () => {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};

  const mockSocket = {
    connected: false,
    connect: vi.fn(() => {
      mockSocket.connected = true;
    }),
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

  return {
    getSocket: () => mockSocket,
  };
});

describe('useEventosAsistenciaSocial', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const socket = getSocket() as unknown as { _clear: () => void };
    socket._clear();
  });

  const mockItem: EventoAsistenciaSocialItem = {
    id: '70000000-0000-4000-8000-000000000001',
    codigo: 'AS-2026-0001',
    descripcion: 'Anegamiento patio',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    personasAfectadas: 3,
    familiasAfectadas: 1,
    direccionTexto: 'Calle Los Alerces 1420',
    latitud: -39.8234,
    longitud: -73.2189,
    prioridad: 'ALTA',
    estado: 'PENDIENTE',
    contactoNombre: 'María',
    contactoTelefono: null,
    contactoRut: null,
    delegacionId: null,
    delegacionNombre: null,
    incidenteId: null,
    eventoAtpId: null,
    asistenteSocialId: null,
    asistenteSocialNombre: null,
    creadoPor: { id: 'user-1', nombre: 'Encargado' },
    creadoEn: new Date().toISOString(),
    actualizadoEn: new Date().toISOString(),
  };

  it('debe cargar la lista de eventos inicialmente', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockItem],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'PENDIENTE' })
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    expect(result.current.eventos).toHaveLength(1);
    expect(result.current.eventos[0].codigo).toBe('AS-2026-0001');
  });

  it('debe propagar el filtro eventoAtpId al servicio y recargar al cambiar', async () => {
    const spy = vi
      .spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')
      .mockResolvedValue({
        data: [mockItem],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

    const { result, rerender } = renderHook(
      ({ eventoAtpId }: { eventoAtpId?: string }) =>
        useEventosAsistenciaSocial({
          pagina: 1,
          limite: 10,
          estado: 'PENDIENTE',
          eventoAtpId,
        }),
      { initialProps: { eventoAtpId: '50000000-0000-4000-8000-000000000001' } }
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));

    expect(spy).toHaveBeenLastCalledWith(
      expect.objectContaining({ eventoAtpId: '50000000-0000-4000-8000-000000000001' }),
      undefined
    );

    rerender({ eventoAtpId: '50000000-0000-4000-8000-000000000002' });

    await waitFor(() =>
      expect(spy).toHaveBeenLastCalledWith(
        expect.objectContaining({ eventoAtpId: '50000000-0000-4000-8000-000000000002' }),
        undefined
      )
    );
  });

  it('debe agregar reactivamente un nuevo evento cuando se recibe por Socket.io', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockItem],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'PENDIENTE' })
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    const nuevoEvento: EventoAsistenciaSocialItem = {
      ...mockItem,
      id: '70000000-0000-4000-8000-000000000002',
      codigo: 'AS-2026-0002',
      descripcion: 'Derrumbe ladera menor',
    };

    act(() => {
      socket._trigger('asistencia_social:creada', nuevoEvento);
    });

    expect(result.current.eventos).toHaveLength(2);
    expect(result.current.eventos[0].codigo).toBe('AS-2026-0002');
  });

  it('H60: suscribe salas operativas y recarga la bandeja al recibir evento_atp:vinculado', async () => {
    const spy = vi
      .spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')
      .mockResolvedValue({
        data: [mockItem],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

    const { result, unmount } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'PENDIENTE' })
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });
    expect(spy).toHaveBeenCalledTimes(1);

    const socket = getSocket() as unknown as {
      emit: ReturnType<typeof vi.fn>;
      _trigger: (event: string, payload?: unknown) => void;
    };

    expect(socket.emit).toHaveBeenCalledWith('join', 'encargado');
    expect(socket.emit).toHaveBeenCalledWith('unirse', 'sala:encargados');
    expect(socket.emit).toHaveBeenCalledWith('join', 'asistente_social');
    expect(socket.emit).toHaveBeenCalledWith('unirse', 'asistente_social');

    await act(async () => {
      socket._trigger('evento_atp:vinculado', {
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
      });
    });

    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });

    unmount();
    expect(socket.emit).toHaveBeenCalledWith('leave', 'encargado');
    expect(socket.emit).toHaveBeenCalledWith('salir', 'sala:encargados');
  });

  it('debe actualizar reactivamente un caso al recibir asistencia_social:actualizada', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [{ ...mockItem, estado: 'EN_EVALUACION_FIBE' }],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10 })
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    act(() => {
      socket._trigger('asistencia_social:actualizada', {
        ...mockItem,
        estado: 'FINALIZADO',
        fechaCierre: '2026-11-20T15:30:00.000Z',
        observacionesCierre: 'Se entrega kit de emergencia.',
      });
    });

    expect(result.current.eventos).toHaveLength(1);
    expect(result.current.eventos[0].estado).toBe('FINALIZADO');
    expect(result.current.eventos[0].observacionesCierre).toBe(
      'Se entrega kit de emergencia.'
    );
  });
});
