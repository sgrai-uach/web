/**
 * Capa DAL (Data Access Layer) para el Dashboard Estadístico del Supervisor (H45).
 * Consume GET /api/dashboard/estadisticas mediante openapi-fetch tipado.
 */

import apiClient from '@/lib/api/client';
import { getAuthCookie } from '@/lib/utils/cookieUtils';
import type {
  DashboardEstadisticasData,
  DashboardEstadisticasQuery,
  FiltrosDashboardConsulta,
} from '@/types/dashboard';

export interface ResultadoDashboardEstadisticas {
  exito: boolean;
  datos?: DashboardEstadisticasData;
  mensaje: string;
  codigoError?: number;
}

export const dashboardService = {
  async obtenerEstadisticas(
    filtros: FiltrosDashboardConsulta,
    userId?: string
  ): Promise<ResultadoDashboardEstadisticas> {
    const query: DashboardEstadisticasQuery = {};

    if (filtros.periodo) {
      query.periodo = filtros.periodo;
    }
    if (filtros.delegacionId?.trim()) {
      query.delegacionId = filtros.delegacionId.trim();
    }
    if (filtros.estado?.trim()) {
      query.estado = filtros.estado.trim() as DashboardEstadisticasQuery['estado'];
    }
    if (filtros.fechaDesde?.trim()) {
      query.fechaDesde = filtros.fechaDesde.trim();
    }
    if (filtros.fechaHasta?.trim()) {
      query.fechaHasta = filtros.fechaHasta.trim();
    }
    if (filtros.eventoAtpId?.trim()) {
      query.eventoAtpId = filtros.eventoAtpId.trim();
    }
    if (filtros.busqueda?.trim()) {
      query.busqueda = filtros.busqueda.trim();
    }

    try {
      const token =
        getAuthCookie() ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('sgrai_auth_token') || localStorage.getItem('token')
          : null);

      const { data, error, response } = await apiClient.GET('/api/dashboard/estadisticas', {
        params: {
          query,
        },
        headers: {
          ...(userId ? { 'x-user-id': userId } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (error || !response?.ok) {
        const status = response?.status || 500;
        const mensajeApi =
          typeof error === 'object' && error !== null && 'message' in error
            ? String((error as { message: unknown }).message)
            : undefined;

        const msg =
          status === 401
            ? 'Sesión no válida o expirada al consultar el dashboard estadístico.'
            : status === 403
              ? 'No cuentas con el permiso requerido (dashboard:estadisticas:leer) para acceder al dashboard estadístico.'
              : status === 400
                ? mensajeApi || 'Los filtros temporales o territoriales ingresados no son válidos.'
                : mensajeApi || `Error ${status} al obtener estadísticas del dashboard.`;

        return {
          exito: false,
          mensaje: msg,
          codigoError: status,
        };
      }

      if (!data?.data) {
        return {
          exito: false,
          mensaje: 'Respuesta inesperada del servidor al consultar estadísticas.',
          codigoError: 500,
        };
      }

      return {
        exito: true,
        datos: data.data,
        mensaje: data.message || 'Estadísticas obtenidas exitosamente.',
      };
    } catch {
      return {
        exito: false,
        mensaje: 'Error de conexión con el servidor municipal al cargar el dashboard.',
        codigoError: 500,
      };
    }
  },
};

export const obtenerEstadisticasDashboard = dashboardService.obtenerEstadisticas;
