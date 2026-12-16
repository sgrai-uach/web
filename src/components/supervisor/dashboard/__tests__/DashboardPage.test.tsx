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
    delegaciones: [
      { id: '30000000-0000-4000-8000-000000000001', nombre: 'Delegación Norte' },
      { id: '30000000-0000-4000-8000-000000000002', nombre: 'Delegación Sur' },
    ],
    resolverNombre: (id: string) =>
      id === '30000000-0000-4000-8000-000000000001' ? 'Delegación Norte' : id,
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
    delegacionId: null,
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
    consumoPorDelegacion: [],
    alertasBajoStock: [
      {
        id: 'rec-1',
        nombre: 'Generador 5kW',
        esIndividual: true,
        delegacionId: '30000000-0000-4000-8000-000000000001',
        delegacionNombre: 'Delegación Norte',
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
  tiemposPorDelegacion: [
    {
      delegacionId: '30000000-0000-4000-8000-000000000001',
      delegacionCodigo: 'DEL_NORTE',
      delegacionNombre: 'Delegación Norte',
      totalIncidentes: 18,
      incidentesConRespuesta: 17,
      incidentesResueltos: 12,
      tiempoPromedioRespuestaMin: 21,
      tiempoPromedioResolucionMin: 130,
    },
  ],
  actualizadoEn: '2026-12-07T18:00:00.000Z',
};

function renderDashboard(permisos: string[], rolCodigo = 'SUPERVISOR') {
  const authValue: AuthContextValue = {
    usuario: {
      id: 'usr-sup-1',
      rut: '12.345.678-9',
      nombre: 'Supervisor Test',
      email: 'supervisor@valdivia.cl',
      rolId: 'rol-sup',
      rolNombre: 'Supervisor Estratégico',
      rolCodigo,
      delegacionId: null,
      permisos,
    },
    token: 'jwt-test',
    estaAutenticado: true,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: (p) => (rolCodigo === 'ADMIN' ? true : permisos.includes(p)),
    tieneAlgunPermiso: (ps) =>
      rolCodigo === 'ADMIN' ? true : ps.some((p) => permisos.includes(p)),
    refrescarPerfil: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <SupervisorDashboardPage />
    </AuthContext.Provider>
  );
}

describe('SupervisorDashboardPage (/gestion/dashboard — H45)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
      expect(screen.getByRole('button', { name: 'Trimestre' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Trimestre' }));

    expect(mockReplace).toHaveBeenCalled();
    const urlTrimestre = mockReplace.mock.calls.at(-1)?.[0] as string;
    expect(urlTrimestre).toContain('fechaDesde=');
    expect(urlTrimestre).toContain('fechaHasta=');

    // Simular actualización de URLSearchParams por el router de Next.js
    const [, qs = ''] = urlTrimestre.split('?');
    currentSearchParams = new URLSearchParams(qs);
    rerender(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'usr-sup-1',
            rut: '12.345.678-9',
            nombre: 'Supervisor Test',
            email: 'supervisor@valdivia.cl',
            rolId: 'rol-sup',
            rolNombre: 'Supervisor Estratégico',
            rolCodigo: 'SUPERVISOR',
            delegacionId: null,
            permisos: ['dashboard:estadisticas:leer'],
          },
          token: 'jwt-test',
          estaAutenticado: true,
          cargando: false,
          login: vi.fn(),
          logout: vi.fn(),
          tienePermiso: (p) => ['dashboard:estadisticas:leer'].includes(p),
          tieneAlgunPermiso: (ps) =>
            ps.some((p) => ['dashboard:estadisticas:leer'].includes(p)),
          refrescarPerfil: vi.fn(),
        }}
      >
        <SupervisorDashboardPage />
      </AuthContext.Provider>
    );

    const btnLimpiar = screen.getByRole('button', { name: 'Limpiar Filtros' });
    expect(btnLimpiar).not.toBeDisabled();
    fireEvent.click(btnLimpiar);
    const urlLimpia = mockReplace.mock.calls.at(-1)?.[0] as string;
    expect(urlLimpia).toBe('/gestion/dashboard');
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
        tiemposPorDelegacion: [],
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

  it('muestra botón Exportar Informe ALFA preservando filtros para SUPERVISOR con permiso y ADMIN sin permiso en array (BUG-H46-WEB-02, BUG-H46-WEB-05, BUG-H46-WEB-08)', async () => {
    currentSearchParams = new URLSearchParams(
      'fechaDesde=2026-10-01&fechaHasta=2026-10-31&delegacionId=30000000-0000-4000-8000-000000000001'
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
    expect(hrefSup).toContain('delegacionId=30000000-0000-4000-8000-000000000001');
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
            delegacionId: null,
            permisos: ['dashboard:estadisticas:leer'],
          },
          token: 'jwt-admin',
          estaAutenticado: true,
          cargando: false,
          login: vi.fn(),
          logout: vi.fn(),
          tienePermiso: (p) => ['dashboard:estadisticas:leer'].includes(p),
          tieneAlgunPermiso: (ps) =>
            ps.some((p) => ['dashboard:estadisticas:leer'].includes(p)),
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
});
