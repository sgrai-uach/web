import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SupervisorDashboardPage from '@/app/(gestion)/gestion/dashboard/page';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import { dashboardService } from '@/services/dashboardService';
import type { DashboardEstadisticasData } from '@/types/dashboard';

const mockReplace = vi.fn();
let currentSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: vi.fn() }),
  usePathname: () => '/gestion/dashboard',
  useSearchParams: () => currentSearchParams,
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    cuadrantes: [
      { id: '30000000-0000-4000-8000-000000000001', nombre: 'Cuadrante Norte' },
      { id: '30000000-0000-4000-8000-000000000002', nombre: 'Cuadrante Sur' },
    ],
    resolverNombre: (id: string) =>
      id === '30000000-0000-4000-8000-000000000001' ? 'Cuadrante Norte' : id,
  }),
}));

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({ exito: true, eventos: [] }),
}));

vi.mock('@/services/dashboardService', () => ({
  dashboardService: {
    obtenerEstadisticas: vi.fn(),
  },
}));

const mockObtenerEstadisticas = vi.mocked(dashboardService.obtenerEstadisticas);

const DATOS_BASE: DashboardEstadisticasData = {
  filtrosAplicados: {
    periodo: 'mes_actual',
    fechaDesde: '2026-12-01',
    fechaHasta: '2026-12-07',
    zonaHoraria: 'America/Santiago',
    cuadranteId: null,
    estado: null,
    eventoAtpId: null,
    busqueda: null,
  },
  kpis: {
    totalIncidentes: 18,
    incidentesActivos: 6,
    incidentesResueltos: 12,
    incidentesNoAbordables: 0,
    tasaResolucionPorcentaje: 66.7,
    misionesTotales: 20,
    misionesCompletadas: 15,
    tiempoPromedioRespuestaMin: 21,
    tiempoPromedioResolucionMin: 130,
    consumoInventarioPorcentaje: 40,
    recursosBajoStockTotal: 1,
  },
  inventario: {
    totalRecursos: 8,
    totalUnidadesInventario: 100,
    totalUnidadesEnUso: 40,
    totalUnidadesDisponible: 60,
    porcentajeConsumo: 40,
    porEstado: {
      DISPONIBLE: 6,
      ASIGNADO: 1,
      BAJO_STOCK: 1,
      EN_MANTENCION: 0,
      NO_DISPONIBLE: 0,
    },
    consumoPorCuadrante: [],
    alertasBajoStock: [
      {
        id: 'rec-1',
        nombre: 'Generador 5kW',
        esIndividual: true,
        cuadranteId: '30000000-0000-4000-8000-000000000001',
        cuadranteNombre: 'Cuadrante Norte',
        cantidadInventario: 4,
        cantidadEnUso: 3,
        cantidadDisponible: 1,
        cantidadMinima: 2,
        porcentajeUso: 75,
        estadoOperativo: 'BAJO_STOCK',
      },
    ],
  },
  incidentesMensuales: [
    {
      mes: '2026-12',
      etiqueta: 'Dic 2026',
      total: 18,
      porEstado: {
        REPORTADO: 2,
        VERIFICANDO: 2,
        EN_ATENCION: 2,
        RESUELTO: 12,
        NO_ABORDABLE: 0,
      },
      porTipologia: [{ tipologia: 'Inundación', cantidad: 12 }],
    },
  ],
  incidentesPorEstado: {
    REPORTADO: 2,
    VERIFICANDO: 2,
    EN_ATENCION: 2,
    RESUELTO: 12,
    NO_ABORDABLE: 0,
  },
  incidentesPorTipologia: [
    { tipoIncidenteId: 't-1', tipologia: 'Inundación', total: 12, porcentaje: 66.7 },
  ],
  tiemposPorCuadrante: [
    {
      cuadranteId: '30000000-0000-4000-8000-000000000001',
      cuadranteCodigo: 'CUA_NORTE',
      cuadranteNombre: 'Cuadrante Norte',
      totalIncidentes: 18,
      incidentesConRespuesta: 17,
      incidentesResueltos: 12,
      tiempoPromedioRespuestaMin: 21,
      tiempoPromedioResolucionMin: 130,
    },
  ],
  actualizadoEn: '2026-12-07T18:00:00.000Z',
};

function crearAuthValue(
  permisos: string[],
  rolCodigo = 'SUPERVISOR',
  cargando = false
): AuthContextValue {
  return {
    usuario: {
      id: 'usr-sup-1',
      rut: '12.345.678-9',
      nombre: 'Supervisor Test',
      email: 'supervisor@valdivia.cl',
      rolId: 'rol-sup',
      rolNombre: 'Supervisor Estratégico',
      rolCodigo,
      cuadranteId: null,
      permisos,
    },
    token: 'jwt-test',
    estaAutenticado: true,
    cargando,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (p) => (rolCodigo === 'ADMIN' ? true : permisos.includes(p)),
    tieneAlgunPermiso: (ps) =>
      rolCodigo === 'ADMIN' ? true : ps.some((p) => permisos.includes(p)),
    refrescarPerfil: vi.fn(),
  };
}

function renderDashboard(permisos: string[], rolCodigo = 'SUPERVISOR', cargando = false) {
  const authValue = crearAuthValue(permisos, rolCodigo, cargando);

  return render(
    <AuthContext.Provider value={authValue}>
      <SupervisorDashboardPage />
    </AuthContext.Provider>
  );
}

describe('SupervisorDashboardPage (/gestion/dashboard — H45)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    currentSearchParams = new URLSearchParams();
  });

  it('muestra AccesoDenegadoState si el usuario no posee dashboard:estadisticas:leer', () => {
    renderDashboard(['misiones:leer'], 'SUPERVISOR');

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Visualización del Dashboard Estadístico de Gestión/i)
    ).toBeInTheDocument();
    expect(mockObtenerEstadisticas).not.toHaveBeenCalled();
  });

  it('muestra DashboardSkeleton mientras carga y luego renderiza KPIs y gráficos para SUPERVISOR', async () => {
    let resolverPromesa!: (val: unknown) => void;
    mockObtenerEstadisticas.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolverPromesa = resolve;
        }) as never
    );

    renderDashboard(['dashboard:estadisticas:leer']);

    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockObtenerEstadisticas).toHaveBeenCalled();
    });

    resolverPromesa({
      exito: true,
      datos: DATOS_BASE,
      mensaje: 'OK',
    });

    await waitFor(() => {
      expect(screen.getByText('Dashboard Estadístico de Gestión')).toBeInTheDocument();
      expect(screen.getByText('Generador 5kW')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Mes actual' })).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Mes actual' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Trimestre' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Año' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Personalizado' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Ver misiones del período/i })).toBeInTheDocument();
      expect(screen.getByText(/1 dic 2026 al 7 dic 2026 · Hora de Chile/i)).toBeInTheDocument();
    });

    expect(document.body.textContent).not.toContain('BAJO_STOCK');
    expect(document.body.textContent).not.toContain('America/Santiago');
  });

  it('sincroniza URLSearchParams al seleccionar el preset Trimestre y al limpiar filtros', async () => {
    mockObtenerEstadisticas.mockResolvedValue({
      exito: true,
      datos: DATOS_BASE,
      mensaje: 'OK',
    });

    const { rerender } = renderDashboard(['dashboard:estadisticas:leer']);

    await waitFor(() => {
      expect(screen.getByText('Generador 5kW')).toBeInTheDocument();
      expect(mockObtenerEstadisticas).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    fireEvent.click(screen.getByRole('button', { name: 'Trimestre' }));

    expect(mockReplace).toHaveBeenCalled();
    const urlTrimestre = mockReplace.mock.calls.at(-1)?.[0] as string;
    expect(urlTrimestre).toContain('fechaDesde=');
    expect(urlTrimestre).toContain('fechaHasta=');

    // Simular actualización de URLSearchParams por el router de Next.js
    const [, qs = ''] = urlTrimestre.split('?');
    currentSearchParams = new URLSearchParams(qs);
    rerender(
      <AuthContext.Provider value={crearAuthValue(['dashboard:estadisticas:leer'])}>
        <SupervisorDashboardPage />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(mockObtenerEstadisticas).toHaveBeenCalledTimes(2);
    });

    const btnLimpiar = screen.getByRole('button', { name: 'Limpiar Filtros' });
    expect(btnLimpiar).not.toBeDisabled();
    fireEvent.click(btnLimpiar);
    const urlLimpia = mockReplace.mock.calls.at(-1)?.[0] as string;
    expect(urlLimpia).toBe('/gestion/dashboard');

    currentSearchParams = new URLSearchParams();
    rerender(
      <AuthContext.Provider value={crearAuthValue(['dashboard:estadisticas:leer'])}>
        <SupervisorDashboardPage />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(mockObtenerEstadisticas).toHaveBeenCalledTimes(3);
    });
  });

  it('muestra EmptyState global cuando no hay incidentes ni recursos en el rango', async () => {
    mockObtenerEstadisticas.mockResolvedValueOnce({
      exito: true,
      datos: {
        ...DATOS_BASE,
        kpis: {
          ...DATOS_BASE.kpis,
          totalIncidentes: 0,
          incidentesActivos: 0,
          incidentesResueltos: 0,
          recursosBajoStockTotal: 0,
          consumoInventarioPorcentaje: 0,
          tiempoPromedioRespuestaMin: null,
          tiempoPromedioResolucionMin: null,
        },
        inventario: {
          ...DATOS_BASE.inventario,
          totalRecursos: 0,
          totalUnidadesInventario: 0,
          totalUnidadesEnUso: 0,
          totalUnidadesDisponible: 0,
          porcentajeConsumo: 0,
          alertasBajoStock: [],
        },
        incidentesMensuales: [],
        incidentesPorTipologia: [],
        tiemposPorCuadrante: [],
      },
      mensaje: 'OK',
    });

    renderDashboard(['dashboard:estadisticas:leer']);

    await waitFor(() => {
      expect(
        screen.getByText('Sin datos disponibles para el rango seleccionado')
      ).toBeInTheDocument();
    });
  });

  it('BUG-H45-WEB-02: limpia métricas obsoletas ante error 500 y se recupera con Reintentar', async () => {
    mockObtenerEstadisticas
      .mockResolvedValueOnce({
        exito: true,
        datos: DATOS_BASE,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: false,
        datos: null,
        mensaje: 'Error interno al consultar métricas.',
        codigoError: 500,
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: DATOS_BASE,
        mensaje: 'OK',
      });

    renderDashboard(['dashboard:estadisticas:leer']);

    await waitFor(() => {
      expect(screen.getByText('Generador 5kW')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Actualizar listado' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Error interno al consultar métricas.'
      );
      expect(screen.queryByText('Generador 5kW')).not.toBeInTheDocument();
      expect(screen.queryByText(/Período analizado:/i)).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() => {
      expect(screen.getByText('Generador 5kW')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  it('BUG-H45-WEB-02/06: muestra AccesoDenegadoState cuando la API responde 403', async () => {
    mockObtenerEstadisticas.mockResolvedValueOnce({
      exito: false,
      datos: null,
      mensaje: 'Acceso denegado.',
      codigoError: 403,
    });

    renderDashboard(['dashboard:estadisticas:leer']);

    await waitFor(() => {
      expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    });
  });

  it('BUG-H45-WEB-02/06: muestra DashboardSkeleton inmediatamente al transicionar cargandoAuth true -> false', async () => {
    let resolverPromesa!: (val: unknown) => void;
    mockObtenerEstadisticas.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolverPromesa = resolve;
        }) as never
    );

    const { rerender } = renderDashboard(['dashboard:estadisticas:leer'], 'SUPERVISOR', true);
    expect(screen.getByText(/Verificando permisos de supervisión estratégica/i)).toBeInTheDocument();

    rerender(
      <AuthContext.Provider value={crearAuthValue(['dashboard:estadisticas:leer'], 'SUPERVISOR', false)}>
        <SupervisorDashboardPage />
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockObtenerEstadisticas).toHaveBeenCalledTimes(1);
    });

    resolverPromesa({ exito: true, datos: DATOS_BASE, mensaje: 'OK' });

    await waitFor(() => {
      expect(screen.getByText('Generador 5kW')).toBeInTheDocument();
    });
  });

  it('BUG-H45-WEB-03: bloquea consulta con solo fechaDesde futuro o > 366 días y expande FilterBar al pulsar Personalizado', async () => {
    localStorage.setItem('sgrai_filtros_supervisor_dashboard', 'true');
    mockObtenerEstadisticas.mockResolvedValue({
      exito: true,
      datos: DATOS_BASE,
      mensaje: 'OK',
    });

    const { rerender } = renderDashboard(['dashboard:estadisticas:leer']);

    await waitFor(() => {
      expect(screen.getByText('Generador 5kW')).toBeInTheDocument();
    });

    // Con la barra colapsada, el input fechaDesde y Período rápido no están en el DOM hasta desplegarla
    expect(document.getElementById('supervisor-dashboard-fecha-desde')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Personalizado' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    fireEvent.click(screen.getByRole('button', { name: 'Personalizado' }));

    await waitFor(() => {
      const inputDesde = document.getElementById('supervisor-dashboard-fecha-desde');
      expect(inputDesde).not.toBeNull();
      expect(document.activeElement).toBe(inputDesde);
    });

    // Simular solo fechaDesde muy antigua (> 366 días) sin fechaHasta
    currentSearchParams = new URLSearchParams('fechaDesde=2020-01-01');
    rerender(
      <AuthContext.Provider value={crearAuthValue(['dashboard:estadisticas:leer'])}>
        <SupervisorDashboardPage />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('366');
      expect(screen.queryByText('Generador 5kW')).not.toBeInTheDocument();
    });
    expect(mockObtenerEstadisticas).toHaveBeenCalledTimes(1);
  });

  it('BUG-H45-WEB-06: aplica cross-filtering integrado al seleccionar estado y cuadrante', async () => {
    mockObtenerEstadisticas.mockResolvedValue({
      exito: true,
      datos: DATOS_BASE,
      mensaje: 'OK',
    });

    renderDashboard(['dashboard:estadisticas:leer']);

    await waitFor(() => {
      expect(screen.getByText('Generador 5kW')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Resuelto' }));
    expect(mockReplace.mock.calls.at(-1)?.[0]).toContain('estado=RESUELTO');

    const filaNorte = screen.getByRole('button', {
      name: /Filtrar por Cuadrante Norte/i,
    });
    fireEvent.keyDown(filaNorte, { key: 'Enter' });
    expect(mockReplace.mock.calls.at(-1)?.[0]).toContain(
      'cuadranteId=30000000-0000-4000-8000-000000000001'
    );
  });

  it('muestra botón Exportar Informe ALFA preservando filtros cuando posee reportes:senapred:exportar (BUG-H46-WEB-02, BUG-H46-WEB-05, BUG-H46-WEB-08)', async () => {
    currentSearchParams = new URLSearchParams(
      'fechaDesde=2026-10-01&fechaHasta=2026-10-31&cuadranteId=30000000-0000-4000-8000-000000000001'
    );
    mockObtenerEstadisticas.mockResolvedValue({
      exito: true,
      datos: DATOS_BASE,
      mensaje: 'OK',
    });

    // 1. SUPERVISOR sin reportes:senapred:exportar -> no ve el botón
    const { unmount } = renderDashboard(['dashboard:estadisticas:leer']);
    await waitFor(() => {
      expect(screen.getByText('Dashboard Estadístico de Gestión')).toBeInTheDocument();
    });
    expect(screen.queryByRole('link', { name: /Exportar Informe ALFA/i })).toBeNull();
    unmount();

    // 2. SUPERVISOR con reportes:senapred:exportar -> ve el botón con filtros
    const { unmount: unmountSup } = renderDashboard([
      'dashboard:estadisticas:leer',
      'reportes:senapred:exportar',
    ]);
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Exportar Informe ALFA/i })).toBeInTheDocument();
    });
    const hrefSup = screen
      .getByRole('link', { name: /Exportar Informe ALFA/i })
      .getAttribute('href');
    expect(hrefSup).toContain('/gestion/reportes');
    expect(hrefSup).toContain('fechaDesde=2026-10-01');
    expect(hrefSup).toContain('cuadranteId=30000000-0000-4000-8000-000000000001');
    unmountSup();

    // 3. ADMIN sin reportes:senapred:exportar en array -> también ve el botón
    render(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'usr-admin-1',
            rut: '11.111.111-1',
            nombre: 'Admin Test',
            email: 'admin@valdivia.cl',
            rolId: '20000000-0000-4000-8000-000000000001',
            rolNombre: 'Administrador',
            rolCodigo: 'ADMIN',
            cuadranteId: null,
            permisos: ['dashboard:estadisticas:leer', 'reportes:senapred:exportar'],
          },
          token: 'jwt-admin',
          estaAutenticado: true,
          cargando: false,
          login: vi.fn(),
          logout: vi.fn(),
          tienePermiso: (p) =>
            ['dashboard:estadisticas:leer', 'reportes:senapred:exportar'].includes(p),
          tieneAlgunPermiso: (ps) =>
            ps.some((p) =>
              ['dashboard:estadisticas:leer', 'reportes:senapred:exportar'].includes(p)
            ),
          refrescarPerfil: vi.fn(),
        }}
      >
        <SupervisorDashboardPage />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Exportar Informe ALFA/i })).toBeInTheDocument();
    });
  });

  it('permite acceder al Dashboard Estadístico cuando posee dashboard:estadisticas:leer explícito', async () => {
    render(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'usr-admin-2',
            rut: '11.111.111-1',
            nombre: 'Admin Con Permiso Explícito',
            email: 'admin@valdivia.cl',
            rolId: '20000000-0000-4000-8000-000000000001',
            rolNombre: 'Administrador',
            rolCodigo: 'ADMIN',
            cuadranteId: null,
            permisos: ['dashboard:estadisticas:leer'],
          },
          token: 'jwt-admin',
          estaAutenticado: true,
          cargando: false,
          login: vi.fn(),
          logout: vi.fn(),
          tienePermiso: (p) => p === 'dashboard:estadisticas:leer',
          tieneAlgunPermiso: (ps) => ps.includes('dashboard:estadisticas:leer'),
          refrescarPerfil: vi.fn(),
        }}
      >
        <SupervisorDashboardPage />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Dashboard Estadístico de Gestión/i })
      ).toBeInTheDocument();
    });
  });
});
