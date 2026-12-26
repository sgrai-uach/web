import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { MisionesModal } from '../MisionesModal';
import { MisionesFiltros } from '../MisionesFiltros';
import { MisionesTabla } from '../MisionesTabla';
import { getSocket } from '@/lib/socket/client';
import {
  clearTrazabilidadCache,
  setTrazabilidadEstado,
} from '@/lib/socket/trazabilidadStore';
import type { MisionItem } from '@/types/misiones';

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
    __trigger: (event: string, payload?: unknown) => {
      listeners[event]?.forEach((handler) => handler(payload));
    },
    __clear: () => {
      Object.keys(listeners).forEach((event) => delete listeners[event]);
    },
  };
  return { getSocket: () => mockSocket };
});

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    nombresCuadrantes: ['Norte', 'Sur', 'Costa', 'Calle Calle'],
    cargando: false,
  }),
}));

vi.mock('@/services/misionesService', () => ({
  misionesService: {
    listar: vi.fn().mockResolvedValue({
      exito: true,
      data: [
        {
          id: 'mis-1',
          codigo: 'MIS-2026-0001',
          titulo: 'Verificación en Las Ánimas',
          descripcion: 'Evaluar anegamiento de calzada',
          tipoMision: 'VERIFICACION',
          estado: 'EN_CURSO',
          prioridad: 'ALTA',
          cuadranteNombre: 'Norte',
          cuadrillaNombre: 'Cuadrilla Alpha',
          creadoEn: '2026-10-04T12:00:00Z',
        },
      ],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'OK',
    }),
  },
}));

describe('MisionesModal y MisionesFiltros', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    clearTrazabilidadCache();
    (
      getSocket() as unknown as { __clear: () => void }
    ).__clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('debe renderizar filtros y tabla de misiones dentro del modal', async () => {
    const handleClose = vi.fn();

    render(
      <MisionesModal isOpen={true} onClose={handleClose} />
    );

    // Debe mostrar título del modal
    expect(screen.getByText(/Misiones Operativas en Terreno/i)).toBeDefined();

    // Esperar resolución de lista
    await act(async () => {
      vi.runAllTimers();
    });

    expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    expect(screen.getByText('Verificación en Las Ánimas')).toBeDefined();
    expect(screen.getByText('Verificación en terreno')).toBeDefined();
    expect(screen.getByText('Cuadrilla Alpha')).toBeDefined();
    expect(screen.getByRole('button', { name: /Actualizar datos/i })).toBeDefined();

    // Botón de cerrar
    const btnCerrar = screen.getByLabelText(/Cerrar modal de misiones/i);
    fireEvent.click(btnCerrar);
    expect(handleClose).toHaveBeenCalled();
  });

  it('debe emitir cambios de filtro en MisionesFiltros con nombres legibles', () => {
    const handleFiltrosChange = vi.fn();

    render(
      <MisionesFiltros
        filtros={{
          busqueda: '',
          estado: 'TODOS',
          tipoMision: 'TODOS',
          prioridad: '',
          cuadrante: 'TODAS',
          page: 1,
          limit: 10,
        }}
        onFiltrosChange={handleFiltrosChange}
        onLimpiarFiltros={vi.fn()}
        onRefrescar={vi.fn()}
        cargando={false}
      />
    );

    // Filtrar por estado usando botón segmentado
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    const btnDespachadas = screen.getByRole('button', { name: 'Despachadas' });
    fireEvent.click(btnDespachadas);
    expect(handleFiltrosChange).toHaveBeenCalledWith({ estado: 'DESPACHADA' });

    // Filtrar por cuadrante con nombre
    const selectCuadrante = screen.getByLabelText(/Cuadrante Territorial/i);
    fireEvent.change(selectCuadrante, { target: { value: 'Costa' } });
    expect(handleFiltrosChange).toHaveBeenCalledWith({ cuadrante: 'Costa' });
  });

  it('BUG-H35-WEB-07: renderiza etiqueta de trazabilidad en MisionesTabla y reacciona al store sin emojis ni esquinas redondeadas', async () => {
    const misionesMock: MisionItem[] = [
      {
        id: 'mis-tabla-1',
        codigo: 'MIS-2026-0777',
        titulo: 'Verificación Sector Norte',
        descripcion: 'Evaluar anegamiento',
        tipoMision: 'VERIFICACION',
        estado: 'DESPACHADA',
        prioridad: 'ALTA',
        cuadranteNombre: 'Norte',
        cuadrillaNombre: null,
        patrullaNombre: 'Patrulla Alfa',
        incidenteId: 'inc-777',
        incidenteCodigo: 'INC-2026-0777',
        justificacionRechazo: null,
        trazabilidadNotificacion: 'PENDIENTE_ENVIO',
        fechaInicio: null,
        fechaCierre: null,
        creadoEn: '2026-11-12T10:00:00Z',
        actualizadoEn: '2026-11-12T10:00:00Z',
      },
    ];

    render(
      <MisionesTabla
        misiones={misionesMock}
        cargando={false}
        hayFiltrosActivos={false}
        onLimpiarFiltros={vi.fn()}
      />
    );

    const badgeInicial = screen.getByTestId('tabla-trazabilidad-mis-tabla-1');
    expect(badgeInicial.textContent).toContain('NO LEÍDA');
    expect(badgeInicial.textContent).toContain('Sin señal / offline');
    expect(badgeInicial.style.borderRadius).toBe('0px');
    expect(/\p{Extended_Pictographic}/u.test(badgeInicial.textContent || '')).toBe(false);

    // Simular actualización en vivo vía WebSocket -> trazabilidadStore supera el estado inicial
    await act(async () => {
      setTrazabilidadEstado('mis-tabla-1', 'LEIDA', 'inc-777');
      await Promise.resolve();
    });

    const badgeActualizado = screen.getByTestId('tabla-trazabilidad-mis-tabla-1');
    expect(badgeActualizado.textContent).toContain('LEÍDA');
    expect(badgeActualizado.textContent).toContain('Leída por operador en terreno');
  });

  it('muestra botón "Ver Detalles" en MisionesTabla cuando se provee onSelectMision', () => {
    const onSelectMision = vi.fn();
    const misionesMock: MisionItem[] = [
      {
        id: 'mis-tabla-btn',
        codigo: 'MIS-2026-0888',
        titulo: 'Despeje de colector',
        descripcion: 'Limpieza preventiva',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'EN_CURSO',
        prioridad: 'ALTA',
        cuadranteNombre: 'Sur',
        cuadrillaNombre: 'Cuadrilla Sur',
        patrullaNombre: null,
        incidenteId: 'inc-888',
        incidenteCodigo: 'INC-2026-0888',
        justificacionRechazo: null,
        trazabilidadNotificacion: null,
        fechaInicio: null,
        fechaCierre: null,
        creadoEn: '2026-11-12T10:00:00Z',
        actualizadoEn: '2026-11-12T10:00:00Z',
      },
    ];

    render(
      <MisionesTabla
        misiones={misionesMock}
        cargando={false}
        hayFiltrosActivos={false}
        onLimpiarFiltros={vi.fn()}
        onSelectMision={onSelectMision}
      />
    );

    const btnDetalle = screen.getByRole('button', {
      name: /Ver detalles de la misión MIS-2026-0888/i,
    });
    fireEvent.click(btnDetalle);
    expect(onSelectMision).toHaveBeenCalledWith('mis-tabla-btn');
  });

  it('HU-42: actualiza reactivamente el estado de la misión en MisionesTabla a En Trabajos de Terreno ante evento en vivo', async () => {
    const {
      clearMisionesRealtimeStore,
      actualizarEstadoMisionTiempoReal,
    } = await import('@/lib/socket/misionesStore');
    clearMisionesRealtimeStore();

    const misionesMock: MisionItem[] = [
      {
        id: 'mis-tabla-h42',
        codigo: 'MIS-2026-0042',
        titulo: 'Atención de inundación sector Las Ánimas',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'DESPACHADA',
        prioridad: 'ALTA',
        cuadranteNombre: 'Norte',
        cuadrillaNombre: 'Cuadrilla Norte 1',
        creadoEn: '2026-11-17T21:00:00.000Z',
      },
    ];

    render(
      <MisionesTabla
        misiones={misionesMock}
        cargando={false}
        hayFiltrosActivos={false}
        onLimpiarFiltros={vi.fn()}
      />
    );

    expect(screen.getByText('Despachada')).toBeDefined();

    await act(async () => {
      actualizarEstadoMisionTiempoReal({
        misionId: 'mis-tabla-h42',
        codigo: 'MIS-2026-0042',
        estado: 'EN_CURSO',
      });
      await Promise.resolve();
    });

    expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
  });

  it('H60: filtra por Evento ATP en MisionesFiltros y muestra chip removible', async () => {
    const eventosAtpService = await import('@/services/eventosAtpService');
    const spyListarAtp = vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          descripcion: 'Sistema frontal.',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          fechaInicio: '2026-05-01T10:00:00.000Z',
          fechaTermino: '2026-05-03T18:00:00.000Z',
          estado: 'ACTIVO',
          cuadrantes: [],
          creadoPorId: '00000000-0000-4000-8000-000000000003',
          creadoEn: '2026-05-01T09:55:00.000Z',
          actualizadoEn: '2026-05-01T09:55:00.000Z',
          totalVinculados: 0,
        },
      ],
      mensaje: 'ok',
    });
    const handleFiltrosChange = vi.fn();

    const { rerender } = render(
      <MisionesFiltros
        filtros={{
          busqueda: '',
          estado: 'TODOS',
          tipoMision: 'TODOS',
          prioridad: '',
          cuadrante: 'TODAS',
          page: 1,
          limit: 10,
        }}
        onFiltrosChange={handleFiltrosChange}
        onLimpiarFiltros={vi.fn()}
        onRefrescar={vi.fn()}
        cargando={false}
      />
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(spyListarAtp).toHaveBeenCalledWith({ estado: 'ACTIVO', limit: 100 });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    const selectAtp = screen.getByLabelText(/Evento ATP/i);
    fireEvent.change(selectAtp, {
      target: { value: '50000000-0000-4000-8000-000000000001' },
    });
    expect(handleFiltrosChange).toHaveBeenCalledWith({
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
    });

    rerender(
      <MisionesFiltros
        filtros={{
          busqueda: '',
          estado: 'TODOS',
          tipoMision: 'TODOS',
          prioridad: '',
          cuadrante: 'TODAS',
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
          page: 1,
          limit: 10,
        }}
        onFiltrosChange={handleFiltrosChange}
        onLimpiarFiltros={vi.fn()}
        onRefrescar={vi.fn()}
        cargando={false}
      />
    );

    expect(
      within(screen.getByTestId('active-filter-chips')).getByText(/ATP-2026-0001/i)
    ).toBeDefined();
    spyListarAtp.mockRestore();
  });

  it('H64: recarga los Eventos ATP ACTIVO en MisionesFiltros al recibir evento_atp:actualizado', async () => {
    const eventosAtpService = await import('@/services/eventosAtpService');
    const spyListarAtp = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValue({
        exito: true,
        eventos: [],
        mensaje: 'ok',
      });

    render(
      <MisionesFiltros
        filtros={{
          busqueda: '',
          estado: 'TODOS',
          tipoMision: 'TODOS',
          prioridad: '',
          cuadrante: 'TODAS',
          page: 1,
          limit: 10,
        }}
        onFiltrosChange={vi.fn()}
        onLimpiarFiltros={vi.fn()}
        onRefrescar={vi.fn()}
        cargando={false}
      />
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(spyListarAtp).toHaveBeenCalledTimes(1);
    expect(spyListarAtp).toHaveBeenCalledWith({
      estado: 'ACTIVO',
      limit: 100,
    });

    const socket = getSocket() as unknown as {
      __trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket.__trigger('evento_atp:actualizado', {
        id: '50000000-0000-4000-8000-000000000001',
        estado: 'FINALIZADO',
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(spyListarAtp).toHaveBeenCalledTimes(2);
    expect(spyListarAtp).toHaveBeenLastCalledWith({
      estado: 'ACTIVO',
      limit: 100,
    });
    spyListarAtp.mockRestore();
  });

  it('BUG-H63-WEB-03: retira el Evento ATP eliminado en vivo y limpia el filtro de Misiones', async () => {
    const onFiltrosChange = vi.fn();

    const eventosAtpService = await import('@/services/eventosAtpService');
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          descripcion: 'Sistema frontal.',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          fechaInicio: '2026-05-01T10:00:00.000Z',
          fechaTermino: '2026-05-03T18:00:00.000Z',
          estado: 'ACTIVO',
          cuadrantes: [],
          creadoPorId: '00000000-0000-4000-8000-000000000003',
          creadoEn: '2026-05-01T09:55:00.000Z',
          actualizadoEn: '2026-05-01T09:55:00.000Z',
          totalVinculados: 0,
        },
      ],
      mensaje: 'ok',
    });

    render(
      <MisionesFiltros
        filtros={
          {
            busqueda: '',
            estado: 'TODOS',
            tipoMision: 'TODOS',
            prioridad: '',
            cuadrante: 'TODAS',
            page: 1,
            limit: 10,
            eventoAtpId: '50000000-0000-4000-8000-000000000001',
          } as never
        }
        onFiltrosChange={onFiltrosChange}
        onLimpiarFiltros={vi.fn()}
        onRefrescar={vi.fn()}
        cargando={false}
      />
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const socket = getSocket() as unknown as {
      __trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket.__trigger('evento_atp:eliminado', {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({ eventoAtpId: undefined })
    );
  });
});
