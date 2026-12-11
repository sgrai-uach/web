import { describe, it, expect, vi, beforeEach } from 'vitest';
import { dashboardService } from '../dashboardService';
import apiClient from '@/lib/api/client';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
  },
}));

vi.mock('@/lib/utils/cookieUtils', () => ({
  getAuthCookie: vi.fn(() => 'jwt-token-test'),
}));

const mockGet = vi.mocked(apiClient.GET);

describe('dashboardService (H45)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('consulta GET /api/dashboard/estadisticas con los filtros normalizados', async () => {
    const datosMock = {
      filtrosAplicados: {
        periodo: 'trimestre',
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-12-07',
        zonaHoraria: 'America/Santiago',
        delegacionId: '30000000-0000-4000-8000-000000000001',
        estado: null,
        eventoAtpId: null,
        busqueda: 'inundacion',
      },
      kpis: {
        totalIncidentes: 12,
        incidentesActivos: 4,
        incidentesResueltos: 8,
        incidentesNoAbordables: 0,
        tasaResolucionPorcentaje: 66.7,
        misionesTotales: 14,
        misionesCompletadas: 10,
        tiempoPromedioRespuestaMin: 20,
        tiempoPromedioResolucionMin: 150,
        consumoInventarioPorcentaje: 42,
        recursosBajoStockTotal: 1,
      },
      inventario: {
        totalRecursos: 10,
        totalUnidadesInventario: 100,
        totalUnidadesEnUso: 42,
        totalUnidadesDisponible: 58,
        porcentajeConsumo: 42,
        porEstado: {
          DISPONIBLE: 7,
          ASIGNADO: 2,
          BAJO_STOCK: 1,
          EN_MANTENCION: 0,
          NO_DISPONIBLE: 0,
        },
        consumoPorDelegacion: [],
        alertasBajoStock: [],
      },
      incidentesMensuales: [],
      incidentesPorEstado: {
        REPORTADO: 1,
        VERIFICANDO: 1,
        EN_ATENCION: 2,
        RESUELTO: 8,
        NO_ABORDABLE: 0,
      },
      incidentesPorTipologia: [],
      tiemposPorDelegacion: [],
      actualizadoEn: '2026-12-07T18:00:00.000Z',
    };

    mockGet.mockResolvedValueOnce({
      data: { message: 'OK', data: datosMock },
      error: undefined,
      response: new Response(null, { status: 200 }),
    } as never);

    const res = await dashboardService.obtenerEstadisticas(
      {
        periodo: 'trimestre',
        delegacionId: '30000000-0000-4000-8000-000000000001',
        busqueda: '  inundacion  ',
      },
      'usr-sup'
    );

    expect(res.exito).toBe(true);
    expect(res.datos?.kpis.totalIncidentes).toBe(12);
    expect(mockGet).toHaveBeenCalledWith('/api/dashboard/estadisticas', {
      params: {
        query: {
          periodo: 'trimestre',
          delegacionId: '30000000-0000-4000-8000-000000000001',
          busqueda: 'inundacion',
        },
      },
      headers: {
        'x-user-id': 'usr-sup',
        Authorization: 'Bearer jwt-token-test',
      },
    });
  });

  it('mapea 403 Forbidden y 401 Unauthorized con mensajes claros', async () => {
    mockGet.mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Forbidden' },
      response: new Response(null, { status: 403 }),
    } as never);

    const res403 = await dashboardService.obtenerEstadisticas({}, 'usr-sin-permiso');
    expect(res403.exito).toBe(false);
    expect(res403.codigoError).toBe(403);
    expect(res403.mensaje).toContain('Dashboard Estadístico de Gestión');

    mockGet.mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Unauthorized' },
      response: new Response(null, { status: 401 }),
    } as never);

    const res401 = await dashboardService.obtenerEstadisticas({});
    expect(res401.exito).toBe(false);
    expect(res401.codigoError).toBe(401);
  });
});
