/**
 * Capa DAL (Data Access Layer) para generación y descarga del Informe ALFA oficial SENAPRED (H46).
 * Consume GET /api/reportes/senapred/alfa37g/borrador y POST /api/reportes/senapred/alfa37g.
 */

import apiClient from '@/lib/api/client';
import { getAuthCookie } from '@/lib/utils/cookieUtils';
import type { paths } from '@/types/api-generated';
import type {
  FiltrosBorradorInformeAlfa,
  FiltrosExportacionSenapred,
  PayloadEmitirInformeAlfa,
  ResultadoBorradorInformeAlfa,
  ResultadoExportacionSenapred,
} from '@/types/reportesSenapred';

type BorradorQuery =
  paths['/api/reportes/senapred/alfa37g/borrador']['get']['parameters']['query'];

type Alfa37gQuery =
  paths['/api/reportes/senapred/alfa37g']['get']['parameters']['query'];

function obtenerTokenLocal(): string | null {
  return (
    getAuthCookie() ||
    (typeof window !== 'undefined'
      ? localStorage.getItem('sgrai_auth_token') || localStorage.getItem('token')
      : null)
  );
}

export function extraerNombreArchivoContentDisposition(
  headerValue: string | null,
  fallback: string
): string {
  if (!headerValue) {
    return fallback;
  }

  const utf8Match = /filename\*=UTF-8''([^;\s]+)/i.exec(headerValue);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/["']/g, ''));
    } catch {
      return utf8Match[1].replace(/["']/g, '');
    }
  }

  const quotedMatch = /filename="([^"]+)"/i.exec(headerValue);
  if (quotedMatch?.[1]) {
    return quotedMatch[1].trim();
  }

  const plainMatch = /filename=([^;\s]+)/i.exec(headerValue);
  if (plainMatch?.[1]) {
    return plainMatch[1].trim();
  }

  return fallback;
}

export function descargarBlobEnNavegador(blob: Blob, nombreArchivo: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.style.display = 'none';
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

async function extraerDetalleErrorApi(
  error: unknown
): Promise<{ message?: string; errors?: Array<{ campo: string; mensaje: string }> }> {
  if (!error) return {};

  if (typeof Blob !== 'undefined' && error instanceof Blob) {
    try {
      const texto = await error.text();
      const parsed = JSON.parse(texto) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as {
          message?: string;
          errors?: Array<{ campo: string; mensaje: string }>;
        };
      }
    } catch {
      return {};
    }
  }

  if (typeof error === 'string') {
    try {
      const parsed = JSON.parse(error) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as {
          message?: string;
          errors?: Array<{ campo: string; mensaje: string }>;
        };
      }
    } catch {
      return { message: error };
    }
  }

  if (typeof error === 'object') {
    return error as {
      message?: string;
      errors?: Array<{ campo: string; mensaje: string }>;
    };
  }

  return {};
}

export const reportesService = {
  async obtenerBorradorInformeAlfa(
    filtros: FiltrosBorradorInformeAlfa
  ): Promise<ResultadoBorradorInformeAlfa> {
    const query: BorradorQuery = {
      eventoAtpId: filtros.eventoAtpId.trim(),
    };
    if (filtros.fechaDesde?.trim()) query.fechaDesde = filtros.fechaDesde.trim();
    if (filtros.fechaHasta?.trim()) query.fechaHasta = filtros.fechaHasta.trim();
    if (filtros.delegacionId?.trim()) query.delegacionId = filtros.delegacionId.trim();

    try {
      const token = obtenerTokenLocal();
      const { data, error, response } = await apiClient.GET(
        '/api/reportes/senapred/alfa37g/borrador',
        {
          params: { query },
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (error || !response?.ok || !data?.data) {
        const status = response?.status || 500;
        const detalle = await extraerDetalleErrorApi(error);
        const msg =
          status === 401
            ? 'Sesión no válida o expirada al consultar el borrador del Informe ALFA.'
            : status === 403
              ? 'No cuentas con permisos para consultar reportes oficiales SENAPRED.'
              : status === 404
                ? detalle.message || 'El Evento ATP o delegación seleccionada no existe.'
                : detalle.message || `Error ${status} al consolidar el borrador del Informe ALFA.`;

        return {
          exito: false,
          mensaje: msg,
          codigoError: status,
        };
      }

      return {
        exito: true,
        data: data.data,
        mensaje: data.message || 'Borrador del Informe ALFA cargado.',
      };
    } catch {
      return {
        exito: false,
        mensaje: 'Error de conexión con el servidor al cargar el borrador del Informe ALFA.',
        codigoError: 500,
      };
    }
  },

  async emitirInformeAlfaSenapred(
    payload: PayloadEmitirInformeAlfa
  ): Promise<ResultadoExportacionSenapred> {
    const formato = payload.formato || 'pdf';

    try {
      const token = obtenerTokenLocal();
      const { data, error, response } = await apiClient.POST(
        '/api/reportes/senapred/alfa37g',
        {
          body: payload,
          parseAs: 'blob',
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (error || !response?.ok) {
        const status = response?.status || 500;
        const detalle = await extraerDetalleErrorApi(error);
        const mensajeApi = detalle.message;

        const msg =
          status === 401
            ? 'Sesión no válida o expirada al emitir el Informe ALFA.'
            : status === 403
              ? 'No cuentas con permisos para emitir reportes oficiales SENAPRED.'
              : status === 404
                ? mensajeApi || 'El Evento ATP o delegación seleccionada no existe.'
                : status === 400
                  ? mensajeApi || 'Revise los campos del Informe ALFA antes de exportar.'
                  : mensajeApi || `Error ${status} al generar el Informe ALFA.`;

        return {
          exito: false,
          mensaje: msg,
          codigoError: status,
          erroresCampo: detalle.errors,
        };
      }

      const blob =
        data instanceof Blob
          ? data
          : typeof response.blob === 'function'
            ? await response.blob()
            : null;

      if (!blob) {
        return {
          exito: false,
          mensaje: 'No se recibió contenido binario válido del Informe ALFA.',
          codigoError: 500,
        };
      }

      const fallbackNombre = `informe-alfa.${formato}`;
      const nombreArchivo = extraerNombreArchivoContentDisposition(
        response.headers.get('content-disposition'),
        fallbackNombre
      );
      const auditoriaId = response.headers.get('x-reporte-auditoria-id');
      const numeroInforme =
        response.headers.get('x-reporte-numero-informe') || payload.numeroInforme;

      descargarBlobEnNavegador(blob, nombreArchivo);

      return {
        exito: true,
        nombreArchivo,
        auditoriaId,
        numeroInforme,
        formato,
        generadoEn: new Date().toISOString(),
        mensaje: `Informe ALFA N° ${numeroInforme} (${formato.toUpperCase()}) descargado exitosamente.`,
      };
    } catch {
      return {
        exito: false,
        mensaje: 'Error de conexión con el servidor municipal al emitir el Informe ALFA.',
        codigoError: 500,
      };
    }
  },

  async exportarInformeAlfa37g(
    filtros: FiltrosExportacionSenapred
  ): Promise<ResultadoExportacionSenapred> {
    const formato = filtros.formato || 'pdf';
    const query: Alfa37gQuery = {
      eventoAtpId: filtros.eventoAtpId.trim(),
      formato,
    };

    if (filtros.fechaDesde?.trim()) query.fechaDesde = filtros.fechaDesde.trim();
    if (filtros.fechaHasta?.trim()) query.fechaHasta = filtros.fechaHasta.trim();
    if (filtros.delegacionId?.trim()) query.delegacionId = filtros.delegacionId.trim();

    try {
      const token = obtenerTokenLocal();
      const { data, error, response } = await apiClient.GET(
        '/api/reportes/senapred/alfa37g',
        {
          params: { query },
          parseAs: 'blob',
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (error || !response?.ok) {
        const status = response?.status || 500;
        const detalle = await extraerDetalleErrorApi(error);
        return {
          exito: false,
          mensaje: detalle.message || `Error ${status} al generar el Informe ALFA.`,
          codigoError: status,
          erroresCampo: detalle.errors,
        };
      }

      const blob =
        data instanceof Blob
          ? data
          : typeof response.blob === 'function'
            ? await response.blob()
            : null;

      if (!blob) {
        return {
          exito: false,
          mensaje: 'No se recibió contenido binario válido del Informe ALFA.',
          codigoError: 500,
        };
      }

      const nombreArchivo = extraerNombreArchivoContentDisposition(
        response.headers.get('content-disposition'),
        `informe-alfa.${formato}`
      );
      const auditoriaId = response.headers.get('x-reporte-auditoria-id');
      const numeroInforme = response.headers.get('x-reporte-numero-informe');

      descargarBlobEnNavegador(blob, nombreArchivo);

      return {
        exito: true,
        nombreArchivo,
        auditoriaId,
        numeroInforme,
        formato,
        generadoEn: new Date().toISOString(),
        mensaje: `Informe ALFA (${formato.toUpperCase()}) descargado exitosamente.`,
      };
    } catch {
      return {
        exito: false,
        mensaje: 'Error de conexión con el servidor municipal al exportar el Informe ALFA.',
        codigoError: 500,
      };
    }
  },
};

export const exportarInformeAlfa37g = reportesService.exportarInformeAlfa37g;
