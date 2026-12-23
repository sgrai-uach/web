import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import SupervisorMisionesPage from '@/app/(gestion)/gestion/supervisor/misiones/page';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { misionesService, obtenerDetalleMision } from '@/services/misionesService';
import { listarEventosAtp } from '@/services/eventosAtpService';

let currentSearchParams = new URLSearchParams();
const listeners = new Set<() => void>();

function setSearchParamsUrl(url: string) {
  const [, qs = ''] = url.split('?');
  currentSearchParams = new URLSearchParams(qs);
  listeners.forEach((fn) => fn());
}

const mockReplace = vi.fn((url: string) => {
  setSearchParamsUrl(url);
});

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: mockReplace }),
  usePathname: () => '/gestion/supervisor/misiones',
  useSearchParams: () => {
    const [, forceRender] = React.useState(0);
    React.useEffect(() => {
      const cb = () => forceRender((n) => n + 1);
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    }, []);
    return currentSearchParams;
  },
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    cuadrantes: [
      { id: '30000000-0000-4000-8000-000000000001', codigo: 'NORTE', nombre: 'Norte' },
      { id: '30000000-0000-4000-8000-000000000002', codigo: 'SUR', nombre: 'Sur' },
      { id: '30000000-0000-4000-8000-000000000003', codigo: 'COSTA', nombre: 'Costa' },
      { id: '30000000-0000-4000-8000-000000000004', codigo: 'CALLE_CALLE', nombre: 'Calle Calle' },
    ],
    nombresCuadrantes: ['Norte', 'Sur', 'Costa', 'Calle Calle'],
    resolverNombre: (id: string) => {
      const mapa: Record<string, string> = {
        '30000000-0000-4000-8000-000000000001': 'Norte',
        '30000000-0000-4000-8000-000000000002': 'Sur',
        '30000000-0000-4000-8000-000000000003': 'Costa',
        '30000000-0000-4000-8000-000000000004': 'Calle Calle',
      };
      return mapa[id];
    },
    cargando: false,
  }),
}));

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({
    exito: true,
    eventos: [
      {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-001',
        nombre: 'Alerta Sistema Frontal',
      },
    ],
  }),
}));

vi.mock('@/services/misionesService', () => ({
  DEFAULT_ENCARGADO_ID: '00000000-0000-4000-8000-000000000003',
  misionesService: {
    listar: vi.fn(),
    obtenerDetalle: vi.fn(),
  },
  obtenerDetalleMision: vi.fn(),
}));

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => ({
    connected: false,
    connect: vi.fn(),
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  }),
}));

function renderConUsuario(
  permisos: string[],
  rolCodigo = 'SUPERVISOR',
  rolNombre = 'Supervisor Estratégico',
  cargandoAuth = false
) {
  const usuario = {
    id: '00000000-0000-4000-8000-000000000010',
    rut: '44444444-4',
    nombre: 'Supervisor Estratégico',
    email: 'supervisor@valdivia.cl',
    rolId: '20000000-0000-4000-8000-000000000010',
    rolNombre,
    rolCodigo,
    cuadranteId: null,
    permisos,
  };

  const authValue: AuthContextValue = {
    usuario: cargandoAuth ? null : usuario,
    token: cargandoAuth ? null : 'jwt-supervisor',
    estaAutenticado: !cargandoAuth,
    cargando: cargandoAuth,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (cod) => (rolCodigo === 'ADMIN' ? true : permisos.includes(cod)),
    tieneAlgunPermiso: (cods) =>
      rolCodigo === 'ADMIN' ? true : cods.some((c) => permisos.includes(c)),
    refrescarPerfil: vi.fn(),
  };

  return {
    ...render(
      <AuthContext.Provider value={authValue}>
        <SupervisorMisionesPage />
      </AuthContext.Provider>
    ),
    rerenderConAuth: (nuevoCargando: boolean) => (
      <AuthContext.Provider
        value={{
          ...authValue,
          usuario: nuevoCargando ? null : usuario,
          token: nuevoCargando ? null : 'jwt-supervisor',
          estaAutenticado: !nuevoCargando,
          cargando: nuevoCargando,
        }}
      >
        <SupervisorMisionesPage />
      </AuthContext.Provider>
    ),
  };
}

describe('SupervisorMisionesPage (/gestion/supervisor/misiones - H48 + H51)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listeners.clear();
    currentSearchParams = new URLSearchParams();
  });

  it('muestra la tabla en solo lectura con los 4 tipos de misión ICS, unidad, fechas y sin botones de despacho/cancelación', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [
        {
          id: 'm-1',
          codigo: 'MIS-2026-0001',
          titulo: 'Verificación anegamiento',
          descripcion: null,
          tipoMision: 'VERIFICACION',
          estado: 'EN_CURSO',
          prioridad: 'ALTA',
          incidenteId: 'inc-1',
          incidenteCodigo: 'INC-2026-001',
          incidenteTipoAfectacion: 'Anegamiento',
          patrullaNombre: 'Patrulla Norte 1',
          cuadranteNombre: 'Norte',
          fechaInicio: '2026-12-01T10:00:00.000Z',
          fechaCierre: null,
          creadoEn: '2026-12-01T09:30:00.000Z',
          actualizadoEn: '2026-12-01T10:00:00.000Z',
        },
        {
          id: 'm-2',
          codigo: 'MIS-2026-0002',
          titulo: 'Despeje de vía',
          descripcion: null,
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'COMPLETADA',
          prioridad: 'CRITICA',
          incidenteId: 'inc-2',
          incidenteCodigo: 'INC-2026-002',
          cuadrillaNombre: 'Cuadrilla Sur 1',
          cuadranteNombre: 'Sur',
          fechaInicio: '2026-12-01T11:00:00.000Z',
          fechaCierre: '2026-12-01T15:00:00.000Z',
          creadoEn: '2026-12-01T10:30:00.000Z',
          actualizadoEn: '2026-12-01T15:00:00.000Z',
        },
        {
          id: 'm-3',
          codigo: 'MIS-2026-0003',
          titulo: 'Limpieza canal preventivo',
          descripcion: null,
          tipoMision: 'PREVENCION',
          estado: 'DESPACHADA',
          prioridad: 'MEDIA',
          eventoPrevencionCodigo: 'EPREV-2026-001',
          eventoPrevencionNombre: 'Canal Las Ánimas',
          patrullaNombre: 'Patrulla Costa 1',
          cuadranteNombre: 'Costa',
          fechaInicio: null,
          fechaCierre: null,
          creadoEn: '2026-12-02T08:00:00.000Z',
          actualizadoEn: '2026-12-02T08:00:00.000Z',
        },
        {
          id: 'm-4',
          codigo: 'MIS-2026-0004',
          titulo: 'Recuperación sector Collico',
          descripcion: null,
          tipoMision: 'RECUPERACION',
          estado: 'CANCELADA',
          prioridad: 'BAJA',
          recuperacionCodigo: 'REC-2026-001',
          recuperacionNombre: 'Reposición luminarias Collico',
          cuadrillaNombre: 'Cuadrilla Calle Calle',
          cuadranteNombre: 'Calle Calle',
          fechaInicio: '2026-12-02T09:00:00.000Z',
          fechaCierre: '2026-12-02T12:00:00.000Z',
          creadoEn: '2026-12-02T08:30:00.000Z',
          actualizadoEn: '2026-12-02T12:00:00.000Z',
        },
      ],
      meta: { total: 4, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeInTheDocument();
    });

    expect(screen.getByText('INC-2026-001')).toBeInTheDocument();
    expect(screen.getByText('EPREV-2026-001')).toBeInTheDocument();
    expect(screen.getByText('REC-2026-001')).toBeInTheDocument();
    expect(screen.getByText('Patrulla Norte 1')).toBeInTheDocument();
    expect(screen.getByText('Cuadrilla Sur 1')).toBeInTheDocument();
    expect(screen.getByText('Solo lectura')).toBeInTheDocument();
    expect(screen.getByText('Sin iniciar')).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: /despachar|reasignar|cancelar misión|cerrar misión|nueva misión|editar/i,
      })
    ).toBeNull();
  });

  it('inicializa filtros desde URLSearchParams compartidos y consulta misionesService con cuadranteId, fechas, eventoAtpId y busqueda (H51)', async () => {
    currentSearchParams = new URLSearchParams(
      'cuadranteId=30000000-0000-4000-8000-000000000003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=50000000-0000-4000-8000-000000000001&busqueda=Collico&tipoMision=RECUPERACION'
    );

    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenCalledWith(
        expect.objectContaining({
          cuadranteId: '30000000-0000-4000-8000-000000000003',
          estado: 'CANCELADA',
          tipoMision: 'RECUPERACION',
          fechaDesde: '2026-10-01',
          fechaHasta: '2026-10-31',
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
          busqueda: 'Collico',
        }),
        expect.any(String)
      );
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    expect(screen.getByDisplayValue('2026-10-01')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2026-10-31')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Collico')).toBeInTheDocument();
  });

  it('sincroniza cambios de rango de fechas y Limpiar Filtros restablece la URL y el listado (H51)', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    fireEvent.change(screen.getByLabelText(/Fecha desde/i), {
      target: { value: '2026-11-01' },
    });
    fireEvent.change(screen.getByLabelText(/Fecha hasta/i), {
      target: { value: '2026-11-15' },
    });
    fireEvent.change(screen.getByLabelText(/Búsqueda libre/i), {
      target: { value: 'Collico' },
    });

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          fechaDesde: '2026-11-01',
          fechaHasta: '2026-11-15',
          busqueda: 'Collico',
        }),
        expect.any(String)
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar Filtros' }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenLastCalledWith('/gestion/supervisor/misiones', {
        scroll: false,
      });
    });
  });

  it('renderiza EmptyState institucional sin filtros y EmptyState filtrado con Limpiar filtros', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 0, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(screen.getByText('No existen misiones registradas')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    fireEvent.change(screen.getByLabelText(/Estado:/i), {
      target: { value: 'EN_CURSO' },
    });

    await waitFor(() => {
      expect(screen.getByText('No hay misiones coincidentes')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({ estado: 'TODOS', page: 1 }),
        expect.any(String)
      );
    });
  });

  it('BUG-H48-WEB-01: ante error 500 reemplaza tabla y paginación por estado de error con Reintentar sin falso EmptyState', async () => {
    vi.mocked(misionesService.listar)
      .mockResolvedValueOnce({
        exito: false,
        data: [],
        meta: { total: 0, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
        mensaje: 'Error 500 al consultar misiones.',
        codigoError: 500,
      })
      .mockResolvedValueOnce({
        exito: true,
        data: [
          {
            id: 'm-rec-1',
            codigo: 'MIS-2026-0050',
            titulo: 'Misión recuperada',
            tipoMision: 'VERIFICACION',
            estado: 'EN_CURSO',
            prioridad: 'ALTA',
            incidenteCodigo: 'INC-2026-050',
            incidenteTipoAfectacion: 'CAIDA_ARBOL',
            creadoEn: '2026-12-01T10:00:00.000Z',
          },
        ],
        meta: { total: 1, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
        mensaje: 'OK',
      });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(screen.getByTestId('supervisor-misiones-error')).toBeInTheDocument();
    });

    expect(screen.queryByText('No existen misiones registradas')).toBeNull();
    expect(screen.queryByRole('table')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0050')).toBeInTheDocument();
    });
    // BUG-H48-WEB-03: No expone enum crudo CAIDA_ARBOL
    expect(screen.getByText('Caída de Árbol')).toBeInTheDocument();
    expect(screen.queryByText('CAIDA_ARBOL')).toBeNull();
  });

  it('BUG-H48-WEB-01: muestra AccesoDenegadoState si listar responde 403 y evita destello de EmptyState al hidratar sesión', async () => {
    let resolverFetch!: (v: Awaited<ReturnType<typeof misionesService.listar>>) => void;
    vi.mocked(misionesService.listar).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolverFetch = resolve;
        })
    );

    const { rerender, rerenderConAuth } = renderConUsuario(['misiones:leer'], 'SUPERVISOR', 'Supervisor Estratégico', true);
    expect(screen.getByText(/Verificando permisos de supervisión/i)).toBeInTheDocument();

    rerender(rerenderConAuth(false));
    expect(screen.getByText(/Cargando listado de misiones tácticas/i)).toBeInTheDocument();
    expect(screen.queryByText('No existen misiones registradas')).toBeNull();

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenCalledTimes(1);
    });

    resolverFetch({
      exito: false,
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'No tienes permisos suficientes.',
      codigoError: 403,
    });

    await waitFor(() => {
      expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    });
  });

  it('permite abrir el drawer desde la tabla, paginar y filtrar por Evento ATP', async () => {
    vi.mocked(listarEventosAtp).mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          codigo: 'ATP-2026-001',
          nombre: 'Sistema Frontal',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          estado: 'ACTIVO',
          fechaInicio: '2026-12-01T00:00:00Z',
          fechaTermino: '2026-12-05T00:00:00Z',
          cuadrantes: [],
        },
      ],
      total: 1,
    } as unknown as Awaited<ReturnType<typeof listarEventosAtp>>);

    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [
        {
          id: 'm-page-1',
          codigo: 'MIS-2026-0100',
          titulo: 'Inspección puente',
          tipoMision: 'VERIFICACION',
          estado: 'EN_CURSO',
          prioridad: 'ALTA',
          creadoEn: '2026-12-01T10:00:00.000Z',
        },
      ],
      meta: { total: 35, page: 1, limit: 20, totalPages: 2, hasNext: true, hasPrev: false },
      mensaje: 'OK',
    });

    vi.mocked(obtenerDetalleMision).mockResolvedValue({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'm-page-1',
        codigo: 'MIS-2026-0100',
        titulo: 'Inspección puente',
        descripcion: null,
        tipoMision: 'VERIFICACION',
        estado: 'EN_CURSO',
        prioridad: 'ALTA',
        justificacionRechazo: null,
        fechaInicio: '2026-12-01T10:00:00.000Z',
        fechaCierre: null,
        creadoEn: '2026-12-01T09:00:00.000Z',
        actualizadoEn: '2026-12-01T10:00:00.000Z',
        creadoPor: null,
        encargado: null,
        incidente: null,
        prevencion: null,
        cuadrilla: null,
        patrulla: null,
        bitacoraTiempos: [],
        reportesTerreno: [],
      },
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0100')).toBeInTheDocument();
    });

    // Filtro por Evento ATP (select nativo oculto accesible por label en FilterSelect)
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    await waitFor(() => {
      expect(screen.getByText(/ATP-2026-001/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText('Evento ATP:'), {
      target: { value: '50000000-0000-4000-8000-000000000001' },
    });

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
          page: 1,
        }),
        expect.any(String)
      );
    });

    // Paginación: siguiente página
    fireEvent.click(screen.getByRole('button', { name: /Página siguiente/i }));
    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2 }),
        expect.any(String)
      );
    });

    // Abrir drawer desde tabla
    const btnVerDetalle = await screen.findByRole('button', {
      name: /Ver detalle de misión MIS-2026-0100/i,
    });
    fireEvent.click(btnVerDetalle);
    await waitFor(() => {
      expect(screen.getByTestId('supervisor-mision-drawer')).toBeInTheDocument();
    });
    expect(obtenerDetalleMision).toHaveBeenCalledWith('m-page-1', '00000000-0000-4000-8000-000000000010');
  });

  it('bloquea el acceso con AccesoDenegadoState si el usuario no posee misiones:leer', () => {
    renderConUsuario([], 'CALL_CENTER', 'Operador Call Center');

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(screen.getByText(/Supervisión y Consulta de Misiones Tácticas/i)).toBeInTheDocument();
    expect(misionesService.listar).not.toHaveBeenCalled();
  });

  it('BUG-H51-WEB-02: escribir en búsqueda aplica debounce de 300 ms sin disparar peticiones por tecla', async () => {
    vi.useFakeTimers();
    try {
      currentSearchParams = new URLSearchParams('page=2');
      vi.mocked(misionesService.listar).mockResolvedValue({
        exito: true,
        data: [],
        meta: { total: 0, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
        mensaje: 'OK',
      });

      renderConUsuario(['misiones:leer']);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(10);
      });
      const llamadasIniciales = vi.mocked(misionesService.listar).mock.calls.length;

      fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
      const input = screen.getByLabelText(/Búsqueda libre/i);
      for (const parcial of ['P', 'Pi', 'Pic', 'Pica', 'Picar', 'Picart', 'Picarte']) {
        fireEvent.change(input, { target: { value: parcial } });
        await act(async () => {
          await vi.advanceTimersByTimeAsync(50);
        });
      }

      // Ninguna petición adicional antes de completar los 300 ms desde la última tecla
      expect(vi.mocked(misionesService.listar).mock.calls.length).toBe(llamadasIniciales);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(310);
      });
      await act(async () => {
        await vi.advanceTimersByTimeAsync(20);
      });

      expect(vi.mocked(misionesService.listar).mock.calls.length).toBe(llamadasIniciales + 1);
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({ busqueda: 'Picarte', page: 1 }),
        expect.any(String)
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('BUG-H51-WEB-03: sincroniza page/limit con URLSearchParams y evita falso EmptyState al cambiar historial', async () => {
    currentSearchParams = new URLSearchParams('page=2');
    vi.mocked(misionesService.listar).mockImplementation(async (filtros) => {
      if (filtros.page === 2) {
        return {
          exito: true,
          data: [],
          meta: { total: 1, page: 2, limit: 20, totalPages: 1, hasNext: false, hasPrev: true },
          mensaje: 'OK',
        };
      }
      return {
        exito: true,
        data: [
          {
            id: 'm-hist-1',
            codigo: 'MIS-2026-0777',
            titulo: 'Misión en página 1',
            tipoMision: 'VERIFICACION',
            estado: 'EN_CURSO',
            prioridad: 'ALTA',
            creadoEn: '2026-12-01T10:00:00.000Z',
          },
        ],
        meta: { total: 1, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
        mensaje: 'OK',
      };
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenCalledWith(
        expect.objectContaining({ page: 2 }),
        expect.any(String)
      );
    });

    // Simular cambio de URL por historial (Atrás/Adelante) con nuevo filtro sin page=2
    await act(async () => {
      setSearchParamsUrl('/gestion/supervisor/misiones?estado=EN_CURSO');
    });

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0777')).toBeInTheDocument();
    });
    expect(screen.queryByText('No hay misiones coincidentes')).toBeNull();
  });

  it('BUG-H51-WEB-06: selecciona cuadrante, remueve chip individual y bloquea fetch con rango de fechas inválido', async () => {
    vi.mocked(misionesService.listar).mockResolvedValue({
      exito: true,
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
      mensaje: 'OK',
    });

    renderConUsuario(['misiones:leer']);

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    fireEvent.change(screen.getByLabelText('Cuadrante:'), {
      target: { value: '30000000-0000-4000-8000-000000000001' },
    });

    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({ cuadranteId: '30000000-0000-4000-8000-000000000001' }),
        expect.any(String)
      );
    });

    // Remover chip de cuadrante individualmente
    fireEvent.click(screen.getByRole('button', { name: /Quitar filtro de cuadrante/i }));
    await waitFor(() => {
      expect(misionesService.listar).toHaveBeenLastCalledWith(
        expect.objectContaining({ cuadranteId: undefined }),
        expect.any(String)
      );
    });

    // Rango invertido bloquea fetch
    const llamadasAntesError = vi.mocked(misionesService.listar).mock.calls.length;
    await act(async () => {
      setSearchParamsUrl('/gestion/supervisor/misiones?fechaDesde=2026-11-20&fechaHasta=2026-11-01');
    });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/posterior/i);
    });
    expect(vi.mocked(misionesService.listar).mock.calls.length).toBe(llamadasAntesError);
  });
});
