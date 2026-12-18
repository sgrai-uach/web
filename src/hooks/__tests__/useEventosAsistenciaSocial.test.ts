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

describe('HU-72 useEventosAsistenciaSocial', () => {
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

  it('ignora respuestas antiguas cuando cambian los filtros antes de resolver', async () => {
    type Respuesta = Awaited<
      ReturnType<typeof asistenciaSocialService.obtenerEventosAsistenciaSocial>
    >;
    let resolverAntigua: ((value: Respuesta) => void) | undefined;
    let resolverNueva: ((value: Respuesta) => void) | undefined;

    vi.spyOn(
      asistenciaSocialService,
      'obtenerEventosAsistenciaSocial'
    )
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolverAntigua = resolve;
        })
      )
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolverNueva = resolve;
        })
      );

    const { result, rerender } = renderHook(
      ({ eventoAtpId }: { eventoAtpId: string }) =>
        useEventosAsistenciaSocial({
          pagina: 1,
          limite: 10,
          estado: 'PENDIENTE',
          eventoAtpId,
        }),
      { initialProps: { eventoAtpId: 'ATP-A' } }
    );

    await waitFor(() =>
      expect(
        asistenciaSocialService.obtenerEventosAsistenciaSocial
      ).toHaveBeenCalledTimes(1)
    );

    rerender({ eventoAtpId: 'ATP-B' });

    await waitFor(() =>
      expect(
        asistenciaSocialService.obtenerEventosAsistenciaSocial
      ).toHaveBeenCalledTimes(2)
    );

    act(() => {
      resolverNueva?.({
        data: [{ ...mockItem, eventoAtpId: 'ATP-B' }],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });
    });

    await waitFor(() => {
      expect(result.current.eventos[0]?.eventoAtpId).toBe('ATP-B');
    });

    act(() => {
      resolverAntigua?.({
        data: [{ ...mockItem, eventoAtpId: 'ATP-A' }],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });
    });

    expect(result.current.eventos[0]?.eventoAtpId).toBe('ATP-B');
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

  it('HU-72 retira de la bandeja PENDIENTE un caso que pasa a ASIGNADO por Socket.io', async () => {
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

    const eventoActualizado: EventoAsistenciaSocialItem = {
      ...mockItem,
      estado: 'ASIGNADO',
      asistenteSocialId: '50000000-0000-4000-8000-000000000001',
      asistenteSocialNombre: 'Camila Valenzuela Castro',
    };

    act(() => {
      socket._trigger('asistencia_social:actualizada', eventoActualizado);
    });

    expect(result.current.eventos).toHaveLength(0);
    expect(result.current.meta.total).toBe(0);
    expect(
      result.current.eventosConocidos[mockItem.id]?.estado
    ).toBe('ASIGNADO');
  });

  it('no inserta en la bandeja PENDIENTE un evento recibido por asistencia_social:creada con estado ASIGNADO', async () => {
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

    const eventoAsignadoAlCrear: EventoAsistenciaSocialItem = {
      ...mockItem,
      id: '70000000-0000-4000-8000-000000000099',
      codigo: 'AS-2026-0099',
      estado: 'ASIGNADO',
      asistenteSocialId: '50000000-0000-4000-8000-000000000001',
      asistenteSocialNombre: 'Camila Valenzuela Castro',
    };

    act(() => {
      socket._trigger('asistencia_social:creada', eventoAsignadoAlCrear);
    });

    expect(result.current.eventos).toHaveLength(1);
    expect(result.current.eventos[0].codigo).toBe('AS-2026-0001');
  });

  it('normaliza detallesEvaluacion al recibir asistencia_social:creada por Socket.io (caso 5 integrantes, 2 niños, 1 discapacidad)', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [],
      total: 0,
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

    const payloadConSnakeCase = {
      ...mockItem,
      id: '70000000-0000-4000-8000-000000000150',
      codigo: 'AS-2026-0150',
      personasAfectadas: 5,
      familiasAfectadas: 1,
      detalles_evaluacion: {
        nivel_compromiso_vivienda: 'MODERADO',
        familias: [
          {
            referencia: 'Hogar Beneficencia',
            nucleo_familiar_total: 5,
            cantidad_ninos: 2,
            personas_discapacitadas: 1,
          },
        ],
      },
    };

    act(() => {
      socket._trigger('asistencia_social:creada', payloadConSnakeCase);
    });

    expect(result.current.eventos).toHaveLength(1);
    expect(result.current.eventos[0].detallesEvaluacion?.familias).toHaveLength(1);
    expect(result.current.eventos[0].detallesEvaluacion?.nucleoFamiliarTotal).toBe(5);
    expect(result.current.eventos[0].detallesEvaluacion?.cantidadNinos).toBe(2);
    expect(result.current.eventos[0].detallesEvaluacion?.personasDiscapacitadas).toBe(1);
  });

  it('preserva detallesEvaluacion existente si asistencia_social:actualizada omite el campo', async () => {
    const itemConDetalles: EventoAsistenciaSocialItem = {
      ...mockItem,
      personasAfectadas: 5,
      familiasAfectadas: 1,
      detallesEvaluacion: {
        familiasAfectadas: 1,
        nucleoFamiliarTotal: 5,
        cantidadNinos: 2,
        personasDiscapacitadas: 1,
        familias: [
          {
            nucleoFamiliarTotal: 5,
            cantidadNinos: 2,
            personasDiscapacitadas: 1,
          },
        ],
      },
    };

    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [itemConDetalles],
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
        personasAfectadas: 5,
        familiasAfectadas: 1,
        estado: 'ASIGNADO',
        asistenteSocialId: '50000000-0000-4000-8000-000000000001',
        asistenteSocialNombre: 'Camila Valenzuela Castro',
      });
    });

    expect(result.current.eventos[0].estado).toBe('ASIGNADO');
    expect(result.current.eventos[0].detallesEvaluacion?.familias).toHaveLength(1);
    expect(result.current.eventos[0].detallesEvaluacion?.cantidadNinos).toBe(2);
    expect(result.current.eventos[0].detallesEvaluacion?.personasDiscapacitadas).toBe(1);
  });

  it('HU-25: soporta payload envuelto { evento } en asistencia_social:creada y actualiza/remueve evento PENDIENTE al pasar a ASIGNADO', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [
        {
          ...mockItem,
          id: 'ev-pendiente-1',
          codigo: 'AS-2026-0050',
          estado: 'PENDIENTE',
        },
      ],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({
        pagina: 1,
        limite: 10,
        busqueda: '',
        delegacionId: '',
        prioridad: '',
        estado: 'PENDIENTE',
      })
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });
    expect(result.current.eventos).toHaveLength(1);

    const { getSocket } = await import('@/lib/socket/client');
    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    act(() => {
      socket._trigger('asistencia_social:creada', {
        evento: {
          ...mockItem,
          id: 'ev-pendiente-1',
          codigo: 'AS-2026-0050',
          estado: 'ASIGNADO',
          asistenteSocialId: 'asoc-1',
          asistenteSocialNombre: 'Camila Soto',
        },
      });
    });

    // Al estar filtrado por PENDIENTE, el upsert a ASIGNADO debe removerlo de la lista actual
    expect(result.current.eventos).toHaveLength(0);
    expect(result.current.meta.total).toBe(0);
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

  it('BUG-H63-WEB-03: no duplica la recarga ante evento_atp:eliminado (la gestiona el cliente)', async () => {
    const spy = vi
      .spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')
      .mockResolvedValue({
        data: [mockItem],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'PENDIENTE' })
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(spy).toHaveBeenCalledTimes(1);

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:eliminado', {
        id: '50000000-0000-4000-8000-000000000001',
      });
    });

    // La reaccion vive en AsistenciaSocialClient: el hook no vuelve a pedir
    // la bandeja y se evita la doble consulta.
    expect(spy).toHaveBeenCalledTimes(1);
    expect(result.current.eventos).toHaveLength(1);
  });

  it('BUG-H63-WEB-03: conserva los datos cargados durante una recarga', async () => {
    const spy = vi
      .spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')
      .mockResolvedValue({
        data: [mockItem],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'PENDIENTE' })
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.eventos).toHaveLength(1);

    await act(async () => {
      await result.current.recargar();
    });

    expect(spy).toHaveBeenCalledTimes(2);
    expect(result.current.eventos).toHaveLength(1);
  });

  it('BUG-H31-WEB-04: incorpora evento a la bandeja ASIGNADO al recibir asistencia_social:actualizada y no re-emite join al cambiar filtros', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValue({
      data: [],
      total: 0,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result, rerender } = renderHook(
      ({ busqueda }: { busqueda: string }) =>
        useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'ASIGNADO', busqueda }),
      { initialProps: { busqueda: '' } }
    );

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    const socket = getSocket() as unknown as {
      emit: ReturnType<typeof vi.fn>;
      _trigger: (event: string, payload?: unknown) => void;
    };

    const emisionesIniciales = socket.emit.mock.calls.length;

    act(() => {
      socket._trigger('asistencia_social:actualizada', {
        ...mockItem,
        estado: 'ASIGNADO',
        asistenteSocialId: '50000000-0000-4000-8000-000000000001',
        asistenteSocialNombre: 'Camila Valenzuela Castro',
      });
    });

    expect(result.current.eventos).toHaveLength(1);
    expect(result.current.eventos[0].estado).toBe('ASIGNADO');

    rerender({ busqueda: 'Valdivia' });

    await waitFor(() => {
      expect(result.current.cargando).toBe(false);
    });

    expect(socket.emit.mock.calls.length).toBe(emisionesIniciales);
  });

  it('HU-72 retira de EN_EVALUACION_FIBE un caso recién FINALIZADO y conserva la versión actualizada para el detalle', async () => {
    const casoEnEvaluacion: EventoAsistenciaSocialItem = {
      ...mockItem,
      id: '70000000-0000-4000-8000-000000000072',
      codigo: 'AS-2026-0072',
      estado: 'EN_EVALUACION_FIBE',
      actualizadoEn: '2026-12-14T00:00:00.000Z',
    };

    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [casoEnEvaluacion],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'EN_EVALUACION_FIBE' })
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    act(() => {
      socket._trigger('asistencia_social:actualizada', {
        ...casoEnEvaluacion,
        estado: 'FINALIZADO',
        fechaCierre: '2026-12-14T00:15:00.000Z',
        observacionesCierre: 'Cierre FIBE.',
        actualizadoEn: '2026-12-14T00:15:00.000Z',
      });
    });

    expect(result.current.eventos).toHaveLength(0);
    expect(result.current.meta.total).toBe(0);
    expect(result.current.eventosConocidos[casoEnEvaluacion.id]?.estado).toBe('FINALIZADO');
    expect(result.current.eventosConocidos[casoEnEvaluacion.id]?.fechaCierre).toBe(
      '2026-12-14T00:15:00.000Z'
    );
  });

  it('HU-72 incorpora a la bandeja FINALIZADO un caso ausente que llega por asistencia_social:actualizada', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [],
      total: 0,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10, estado: 'FINALIZADO' })
    );

    await waitFor(() => expect(result.current.cargando).toBe(false));

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    const finalizado: EventoAsistenciaSocialItem = {
      ...mockItem,
      id: '70000000-0000-4000-8000-000000000073',
      codigo: 'AS-2026-0073',
      estado: 'FINALIZADO',
      fechaCierre: '2026-12-14T00:16:00.000Z',
      observacionesCierre: 'Cierre desde otra sesión.',
    };

    act(() => {
      socket._trigger('asistencia_social:actualizada', finalizado);
    });

    expect(result.current.eventos).toHaveLength(1);
    expect(result.current.eventos[0].codigo).toBe('AS-2026-0073');
    expect(result.current.eventos[0].estado).toBe('FINALIZADO');
    expect(result.current.meta.total).toBe(1);
  });

  it('HU-72 ignora actualizaciones obsoletas respecto de la versión conocida', async () => {
    const actualizado: EventoAsistenciaSocialItem = {
      ...mockItem,
      estado: 'EN_EVALUACION_FIBE',
      actualizadoEn: '2026-12-14T00:20:00.000Z',
    };
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [actualizado],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { result } = renderHook(() =>
      useEventosAsistenciaSocial({ pagina: 1, limite: 10 })
    );
    await waitFor(() => expect(result.current.cargando).toBe(false));

    act(() => {
      result.current.actualizarEventoLocalmente({
        ...actualizado,
        estado: 'PENDIENTE',
        actualizadoEn: '2026-12-14T00:10:00.000Z',
      });
    });

    expect(result.current.eventos[0].estado).toBe('EN_EVALUACION_FIBE');
  });
});
