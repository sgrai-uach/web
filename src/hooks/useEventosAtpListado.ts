'use client';

import { useCallback, useEffect, useState } from 'react';
import { listarEventosAtp } from '@/services/eventosAtpService';
import type {
  CampoOrdenEventosAtp,
  EstadoEventoAtpFiltro,
  EventoAtpResumen,
  ListarEventosAtpResponse,
  TipoAmenazaEventoAtp,
} from '@/types/eventoAtp';

export interface FiltrosEventosAtp {
  estado: EstadoEventoAtpFiltro;
  tipoAmenaza: TipoAmenazaEventoAtp | '';
  fechaDesde: string;
  fechaHasta: string;
  busqueda: string;
  ordenarPor?: CampoOrdenEventosAtp;
  orden?: 'asc' | 'desc';
}

export const FILTROS_EVENTOS_ATP_INICIALES: FiltrosEventosAtp = {
  estado: 'TODOS',
  tipoAmenaza: '',
  fechaDesde: '',
  fechaHasta: '',
  busqueda: '',
  ordenarPor: 'creadoEn',
  orden: 'desc',
};

const META_INICIAL: ListarEventosAtpResponse['meta'] = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
};

const ESTADOS_VALIDOS = new Set<EstadoEventoAtpFiltro>([
  'ACTIVO',
  'FINALIZADO',
  'CANCELADO',
  'TODOS',
]);

const TIPOS_AMENAZA_VALIDOS = new Set<TipoAmenazaEventoAtp>([
  'METEOROLOGICA',
  'MAREJADAS',
  'REMOCION_EN_MASA',
  'INUNDACION',
  'INCENDIO_FORESTAL',
  'SISMICA',
  'OTRO',
]);

/**
 * Convierte una fecha de `<input type="date">` a un límite ISO con la zona
 * horaria local del navegador. Evita que el backend aplique un corte UTC y
 * excluya eventos nocturnos de America/Santiago.
 */
function toIsoBoundary(fecha: string, finDeDia: boolean): string | undefined {
  if (!fecha) return undefined;

  const hora = finDeDia ? '23:59:59.999' : '00:00:00.000';
  const valor = new Date(`${fecha}T${hora}`);

  if (Number.isNaN(valor.getTime())) {
    return undefined;
  }

  return valor.toISOString();
}

interface EstadoInicial {
  filtros: FiltrosEventosAtp;
  page: number;
  limit: number;
}

function leerEstadoInicialDesdeUrl(): EstadoInicial {
  if (typeof window === 'undefined') {
    return {
      filtros: FILTROS_EVENTOS_ATP_INICIALES,
      page: 1,
      limit: 10,
    };
  }

  const sp = new URLSearchParams(window.location.search);
  const estadoRaw = sp.get('estado') as EstadoEventoAtpFiltro | null;
  const tipoRaw = sp.get('tipoAmenaza') as TipoAmenazaEventoAtp | null;
  const pageRaw = Number(sp.get('page'));
  const limitRaw = Number(sp.get('limit'));

  return {
    filtros: {
      estado:
        estadoRaw && ESTADOS_VALIDOS.has(estadoRaw)
          ? estadoRaw
          : FILTROS_EVENTOS_ATP_INICIALES.estado,
      tipoAmenaza:
        tipoRaw && TIPOS_AMENAZA_VALIDOS.has(tipoRaw) ? tipoRaw : '',
      fechaDesde: sp.get('fechaDesde') || '',
      fechaHasta: sp.get('fechaHasta') || '',
      busqueda: sp.get('busqueda') || '',
    },
    page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
    limit: [10, 20, 50].includes(limitRaw) ? limitRaw : 10,
  };
}

export interface UseEventosAtpListadoOptions {
  enabled?: boolean;
}

/**
 * Hook de listado, filtros, paginación y persistencia en URL para el catálogo
 * de Eventos ATP (H62).
 *
 * El filtro de fechas se envía como rango de vigencia. La API aplica
 * superposición entre la vigencia del evento y el rango solicitado.
 */
export function useEventosAtpListado({
  enabled = true,
}: UseEventosAtpListadoOptions = {}) {
  const [inicial] = useState(leerEstadoInicialDesdeUrl);
  const [eventos, setEventos] = useState<EventoAtpResumen[]>([]);
  const [meta, setMeta] = useState<ListarEventosAtpResponse['meta']>(
    META_INICIAL
  );
  const [filtros, setFiltros] = useState<FiltrosEventosAtp>(inicial.filtros);
  const [pagina, setPagina] = useState(inicial.page);
  const [limite, setLimite] = useState(inicial.limit);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | undefined>(undefined);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Persistencia de filtros y paginación en URL (estándar H34).
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const sp = new URLSearchParams(window.location.search);
    const setOrDelete = (
      key: string,
      value: string | number | undefined,
      defaultValue?: string | number
    ) => {
      if (value !== undefined && value !== '' && value !== defaultValue) {
        sp.set(key, String(value));
      } else {
        sp.delete(key);
      }
    };

    setOrDelete('page', pagina, 1);
    setOrDelete('limit', limite, 10);
    setOrDelete('estado', filtros.estado, 'TODOS');
    setOrDelete('tipoAmenaza', filtros.tipoAmenaza);
    setOrDelete('fechaDesde', filtros.fechaDesde);
    setOrDelete('fechaHasta', filtros.fechaHasta);
    setOrDelete('busqueda', filtros.busqueda.trim());

    const queryStr = sp.toString();
    const nuevaUrl = queryStr
      ? `${window.location.pathname}?${queryStr}`
      : window.location.pathname;
    window.history.replaceState(null, '', nuevaUrl);
  }, [enabled, pagina, limite, filtros]);

  useEffect(() => {
    if (!enabled) return;

    let activo = true;

    Promise.resolve()
      .then(() => {
        if (activo) {
          setCargando(true);
          setError(null);
          setCodigoError(undefined);
        }

        return listarEventosAtp({
          page: pagina,
          limit: limite,
          estado: filtros.estado,
          tipoAmenaza: filtros.tipoAmenaza || undefined,
          fechaDesde: toIsoBoundary(filtros.fechaDesde, false),
          fechaHasta: toIsoBoundary(filtros.fechaHasta, true),
          busqueda: filtros.busqueda.trim() || undefined,
          ordenarPor: filtros.ordenarPor,
          orden: filtros.orden,
        });
      })
      .then((respuesta) => {
        if (!activo) return;

        if (!respuesta.exito) {
          setEventos([]);
          setMeta(META_INICIAL);
          setError(respuesta.mensaje);
          setCodigoError(respuesta.codigoError);
          return;
        }

        const metaRecibida =
          respuesta.meta ?? {
            ...META_INICIAL,
            total: respuesta.eventos.length,
            page: pagina,
            limit: limite,
            totalPages: respuesta.eventos.length > 0 ? 1 : 0,
          };

        setEventos(respuesta.eventos);
        setMeta(metaRecibida);

        if (
          metaRecibida.totalPages > 0 &&
          pagina > metaRecibida.totalPages
        ) {
          setPagina(metaRecibida.totalPages);
        }
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setEventos([]);
        setMeta(META_INICIAL);
        setError(
          err instanceof Error
            ? err.message
            : 'Error al cargar el listado de Eventos ATP.'
        );
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [enabled, pagina, limite, filtros, refreshTrigger]);

  const actualizarFiltro = useCallback(
    <K extends keyof FiltrosEventosAtp>(
      clave: K,
      valor: FiltrosEventosAtp[K]
    ) => {
      setFiltros((prev) => ({ ...prev, [clave]: valor }));
      setPagina(1);
    },
    []
  );

  const limpiarFiltros = useCallback(() => {
    setFiltros({
      estado: 'TODOS',
      tipoAmenaza: '',
      fechaDesde: '',
      fechaHasta: '',
      busqueda: '',
      ordenarPor: 'creadoEn',
      orden: 'desc',
    });
    setPagina(1);
  }, []);

  const ordenar = useCallback((ordenarPor: CampoOrdenEventosAtp, orden: 'asc' | 'desc') => {
    setFiltros((prev) => ({ ...prev, ordenarPor, orden }));
    setPagina(1);
  }, []);

  const cambiarPagina = useCallback((nuevaPagina: number) => {
    setPagina(Math.max(1, nuevaPagina));
  }, []);

  const cambiarLimite = useCallback((nuevoLimite: number) => {
    setLimite(nuevoLimite);
    setPagina(1);
  }, []);

  const refrescar = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return {
    eventos,
    meta,
    filtros,
    pagina,
    limite,
    cargando,
    error,
    codigoError,
    actualizarFiltro,
    limpiarFiltros,
    ordenar,
    cambiarPagina,
    cambiarLimite,
    refrescar,
  };
}
