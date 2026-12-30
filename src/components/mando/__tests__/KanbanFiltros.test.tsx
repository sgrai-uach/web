import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { KanbanFiltros } from '../KanbanFiltros';
import { listarEventosAtp } from '@/services/eventosAtpService';

const socketMock = vi.hoisted(() => {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
  const socket = {
    connected: true,
    connect: vi.fn(),
    emit: vi.fn(),
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      listeners[event] = listeners[event] ?? [];
      listeners[event].push(handler);
      return socket;
    }),
    off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((item) => item !== handler);
      }
      return socket;
    }),
    trigger: (event: string, payload?: unknown) => {
      listeners[event]?.forEach((handler) => handler(payload));
    },
    clear: () => {
      Object.keys(listeners).forEach((event) => delete listeners[event]);
    },
  };
  return socket;
});

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => socketMock,
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    nombresCuadrantes: ['Norte', 'Sur', 'Costa', 'Calle Calle'],
    cargando: false,
  }),
}));

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({
    exito: true,
    eventos: [
      {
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
        creadoPorId: '00000000-0000-4000-8000-000000000003',
        creadoEn: '2026-05-01T09:55:00.000Z',
        actualizadoEn: '2026-05-01T09:55:00.000Z',
        totalVinculados: 0,
      },
    ],
    mensaje: 'ok',
  }),
}));

describe('KanbanFiltros', () => {
  const renderFiltros = async (ui: React.ReactElement) => {
    const result = render(ui);
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    return result;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(listarEventosAtp).mockClear();
    socketMock.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('debe renderizar búsqueda, cuadrante territorial por nombre, prioridad, tipo y botonera de estados', async () => {
    const onFiltrosChange = vi.fn();
    const onRecargar = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
        }}
        onFiltrosChange={onFiltrosChange}
        onRecargar={onRecargar}
        cargando={false}
      />
    );

    expect(screen.getByLabelText(/Buscar incidente/i)).toBeDefined();
    expect(screen.getByLabelText(/Cuadrante Territorial/i)).toBeDefined();
    expect(screen.getByLabelText(/Nivel de Prioridad/i)).toBeDefined();
    expect(screen.getByLabelText(/Tipo de Afectación/i)).toBeDefined();
    expect(screen.getByRole('button', { name: /En Atención/i })).toBeDefined();
    expect(screen.getByLabelText(/Filtrar incidentes solo de hoy/i)).toBeDefined();
  });

  it('debe emitir cambios de búsqueda con debounce de 300ms', async () => {
    const onFiltrosChange = vi.fn();
    const onRecargar = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
        }}
        onFiltrosChange={onFiltrosChange}
        onRecargar={onRecargar}
        cargando={false}
      />
    );

    const input = screen.getByLabelText(/Buscar incidente/i);
    fireEvent.change(input, { target: { value: 'Picarte' } });

    expect(onFiltrosChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        busqueda: 'Picarte',
      })
    );
  });

  it('debe emitir cuadrante por nombre humano al seleccionar una opción', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
        }}
        onFiltrosChange={onFiltrosChange}
        onRecargar={vi.fn()}
        cargando={false}
      />
    );

    const selectCuadrante = screen.getByLabelText(/Cuadrante Territorial/i);
    fireEvent.change(selectCuadrante, { target: { value: 'Norte' } });

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        cuadrante: 'Norte',
      })
    );
  });

  it('usa el orden por nivel de amenaza como predeterminado y permite cambiarlo', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
        }}
        onFiltrosChange={onFiltrosChange}
        onRecargar={vi.fn()}
        cargando={false}
      />
    );

    const selectOrden = screen.getByLabelText(/Ordenar por/i) as HTMLSelectElement;
    expect(selectOrden.value).toBe('prioridad');

    fireEvent.change(selectOrden, { target: { value: 'operativo' } });

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        ordenNivelAmenaza: 'operativo',
      })
    );
  });

  it('muestra chip cuando se elige orden operativo y permite volver al orden por nivel de amenaza', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
          ordenNivelAmenaza: 'operativo',
        }}
        onFiltrosChange={onFiltrosChange}
      />
    );

    expect(screen.getByText(/Orden: Operativo/i)).toBeInTheDocument();
    const btnQuitar = screen.getByTitle(/Quitar filtro de orden/i);
    fireEvent.click(btnQuitar);

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({ ordenNivelAmenaza: 'prioridad' })
    );
  });

  it('debe emitir estado al presionar un botón segmentado para aislar u ocultar columnas', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
        }}
        onFiltrosChange={onFiltrosChange}
        onRecargar={vi.fn()}
        cargando={false}
      />
    );

    const btnEnAtencion = screen.getByRole('button', { name: 'En Atención' });
    fireEvent.click(btnEnAtencion);

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        estado: 'EN_ATENCION',
      })
    );
  });

  it('debe emitir soloHoy al alternar el checkbox de jornada de hoy', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
          soloHoy: false,
        }}
        onFiltrosChange={onFiltrosChange}
        onRecargar={vi.fn()}
        cargando={false}
      />
    );

    const checkbox = screen.getByLabelText(/Filtrar incidentes solo de hoy/i);
    fireEvent.click(checkbox);

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        soloHoy: true,
      })
    );
  });

  it('debe mostrar chips de filtros activos con nombres y permitir restablecer todos los filtros con onLimpiarFiltros', async () => {
    const onFiltrosChange = vi.fn();
    const onLimpiarFiltros = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: 'Picarte',
          cuadrante: 'Costa',
          estado: 'EN_ATENCION',
          prioridad: 'ALTA',
          tipoAfectacion: 'Inundación',
          fuenteOrigen: 'WEB',
          soloHoy: true,
        }}
        onFiltrosChange={onFiltrosChange}
        onLimpiarFiltros={onLimpiarFiltros}
        onRecargar={vi.fn()}
        cargando={false}
      />
    );

    // Debe mostrar chips con nombres
    expect(screen.getAllByText('Costa').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('En Atención').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Solo hoy').length).toBeGreaterThanOrEqual(1);

    const btnLimpiar = screen.getByRole('button', { name: /Limpiar todos los filtros/i });
    fireEvent.click(btnLimpiar);

    expect(onLimpiarFiltros).toHaveBeenCalled();
  });

  it('debe restablecer filtros a los valores por defecto cuando no se provee onLimpiarFiltros', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: 'Picarte',
          cuadrante: 'Costa',
          estado: 'EN_ATENCION',
          prioridad: 'ALTA',
          tipoAfectacion: 'Inundación',
          fuenteOrigen: 'WEB',
          soloHoy: true,
        }}
        onFiltrosChange={onFiltrosChange}
        onRecargar={vi.fn()}
        cargando={false}
      />
    );

    const btnLimpiar = screen.getByRole('button', { name: /Limpiar todos los filtros/i });
    fireEvent.click(btnLimpiar);

    expect(onFiltrosChange).toHaveBeenCalledWith({
      busqueda: '',
      cuadrante: 'TODAS',
      estado: 'TODOS',
      prioridad: '',
      tipoAfectacion: '',
      fuenteOrigen: '',
      cuadranteId: undefined,
      soloHoy: false,
    });
  });

  it('debe mostrar los números de elementos en las opciones segmentadas cuando se provee contadoresPorEstado (F-06)', async () => {
    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
        }}
        onFiltrosChange={vi.fn()}
        contadoresPorEstado={{
          TODOS: 15,
          REPORTADO: 4,
          VERIFICANDO: 3,
          EN_ATENCION: 5,
          RESUELTO: 2,
          NO_ABORDABLE: 1,
        }}
      />
    );

    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('debe mostrar chip de "Solo hoy" y permitir desmarcarlo desde el chip (F-04)', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
          soloHoy: true,
        }}
        onFiltrosChange={onFiltrosChange}
      />
    );

    expect(screen.getByText(/Jornada: Solo hoy/i)).toBeInTheDocument();
    const btnQuitar = screen.getByTitle(/Quitar filtro de jornada/i);
    fireEvent.click(btnQuitar);

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({ soloHoy: false })
    );
  });

  it('debe mostrar y emitir el filtro de Evento ATP (H60)', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
          eventoAtpId: undefined,
        }}
        onFiltrosChange={onFiltrosChange}
      />
    );

    const select = screen.getByLabelText(/Evento ATP/i);
    expect(select).toBeInTheDocument();

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.change(select, {
      target: { value: '50000000-0000-4000-8000-000000000001' },
    });

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
      })
    );
  });

  it('H64: recarga los Eventos ATP ACTIVO al recibir evento_atp:actualizado', async () => {
    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
        }}
        onFiltrosChange={vi.fn()}
      />
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(listarEventosAtp).toHaveBeenCalledTimes(1);
    expect(listarEventosAtp).toHaveBeenCalledWith({
      estado: 'ACTIVO',
      limit: 100,
    });

    await act(async () => {
      socketMock.trigger('evento_atp:actualizado', {
        id: '50000000-0000-4000-8000-000000000001',
        estado: 'FINALIZADO',
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(listarEventosAtp).toHaveBeenCalledTimes(2);
    expect(listarEventosAtp).toHaveBeenLastCalledWith({
      estado: 'ACTIVO',
      limit: 100,
    });
  });

  it('BUG-H63-WEB-03: retira el Evento ATP eliminado en vivo y limpia el filtro seleccionado', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={
          {
            busqueda: '',
            cuadrante: 'TODAS',
            estado: 'TODOS',
            prioridad: '',
            tipoAfectacion: '',
            fuenteOrigen: '',
            eventoAtpId: '50000000-0000-4000-8000-000000000001',
          } as never
        }
        onFiltrosChange={onFiltrosChange}
      />
    );

    const select = document.getElementById(
      'filtro-incidente-evento-atp'
    ) as HTMLSelectElement;
    expect(select.value).toBe('50000000-0000-4000-8000-000000000001');

    vi.mocked(listarEventosAtp).mockResolvedValue({
      exito: true,
      eventos: [],
      meta: {
        total: 0,
        page: 1,
        limit: 100,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });

    await act(async () => {
      socketMock.trigger('evento_atp:eliminado', {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({ eventoAtpId: undefined })
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const selectActualizado = document.getElementById(
      'filtro-incidente-evento-atp'
    ) as HTMLSelectElement;
    expect(
      Array.from(selectActualizado.options).some(
        (option) => option.value === '50000000-0000-4000-8000-000000000001'
      )
    ).toBe(false);
  });

  it('debe renderizar campos de rango de fechas (Desde / Hasta) y desactivar soloHoy al seleccionar una fecha', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
          soloHoy: true,
        }}
        onFiltrosChange={onFiltrosChange}
      />
    );

    const inputDesde = screen.getByLabelText(/Fecha desde/i);
    const inputHasta = screen.getByLabelText(/Fecha hasta/i);

    fireEvent.change(inputDesde, { target: { value: '2026-10-01' } });
    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        fechaDesde: '2026-10-01',
        soloHoy: false,
      })
    );

    fireEvent.change(inputHasta, { target: { value: '2026-10-15' } });
    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        fechaHasta: '2026-10-15',
        soloHoy: false,
      })
    );
  });

  it('debe limpiar fechaDesde y fechaHasta al activar soloHoy', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: '',
          tipoAfectacion: '',
          fuenteOrigen: '',
          soloHoy: false,
          fechaDesde: '2026-10-01',
          fechaHasta: '2026-10-15',
        }}
        onFiltrosChange={onFiltrosChange}
      />
    );

    const checkbox = screen.getByLabelText(/Filtrar incidentes solo de hoy/i);
    fireEvent.click(checkbox);

    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({
        soloHoy: true,
        fechaDesde: undefined,
        fechaHasta: undefined,
      })
    );
  });

  it('debe mostrar chips removibles para Desde y Hasta, prioridad legible y alerta accesible ante errorRangoFechas', async () => {
    const onFiltrosChange = vi.fn();

    await renderFiltros(
      <KanbanFiltros
        filtros={{
          busqueda: '',
          cuadrante: 'TODAS',
          estado: 'TODOS',
          prioridad: 'ALTA',
          tipoAfectacion: '',
          fuenteOrigen: '',
          fechaDesde: '2026-10-20',
          fechaHasta: '2026-10-10',
        }}
        onFiltrosChange={onFiltrosChange}
        errorRangoFechas='La fecha "Desde" no puede ser posterior a la fecha "Hasta".'
      />
    );

    expect(screen.getByText(/Desde: 2026-10-20/i)).toBeInTheDocument();
    expect(screen.getByText(/Hasta: 2026-10-10/i)).toBeInTheDocument();
    expect(screen.getByText(/Prioridad: Alta/i)).toBeInTheDocument();

    const alerta = screen.getByRole('alert');
    expect(alerta).toHaveTextContent(
      'La fecha "Desde" no puede ser posterior a la fecha "Hasta".'
    );
    expect(screen.getByLabelText(/Fecha desde/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/Fecha hasta/i)).toHaveAttribute('aria-invalid', 'true');

    fireEvent.click(screen.getByTitle(/Quitar filtro de desde/i));
    expect(onFiltrosChange).toHaveBeenCalledWith(
      expect.objectContaining({ fechaDesde: undefined })
    );
  });
});
