'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAplicarCuadranteInicial } from '@/hooks/useCuadranteInicialUsuario';
import {
  incidentesService,
  type EstadoIncidente,
  type IncidenteResumen,
  type PaginacionMetaH34Incidentes,
  type PrioridadIncidente,
} from '@/services/incidentesService';
import { validarRangoFechasSupervision } from '@/lib/utils/timeUtils';

export type CampoOrdenIncidentesSupervisor = 'codigo' | 'prioridad' | 'estado' | 'creadoEn';

export interface FiltrosIncidentesSupervisor {
  cuadranteId: string;
  estado: EstadoIncidente | '';
  prioridad: PrioridadIncidente | '';
  tipoAfectacion: string;
  eventoAtpId: string;
  busqueda: string;
  fechaDesde: string;
  fechaHasta: string;
  ordenarPor?: CampoOrdenIncidentesSupervisor;
  orden?: 'asc' | 'desc';
}

export const FILTROS_SUPERVISOR_INICIALES: FiltrosIncidentesSupervisor = {
  cuadranteId: '',
  estado: '',
  prioridad: '',
  tipoAfectacion: '',
  eventoAtpId: '',
  busqueda: '',
  fechaDesde: '',
  fechaHasta: '',
  ordenarPor: undefined,
  orden: undefined,
};

export const LIMITE_POR_DEFECTO_SUPERVISOR = 20;
export const OPCIONES_LIMITE_SUPERVISOR = [10, 20, 50, 100];

const META_INICIAL: PaginacionMetaH34Incidentes = {
  page: 1,
  limit: LIMITE_POR_DEFECTO_SUPERVISOR,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
};

const ESTADOS_VALIDOS = new Set<EstadoIncidente>([
  'REPORTADO',
  'VERIFICANDO',
  'EN_ATENCION',
  'RESUELTO',
  'NO_ABORDABLE',
]);

const PRIORIDADES_VALIDAS = new Set<PrioridadIncidente>([
  'BAJA',
  'MEDIA',
  'ALTA',
  'CRITICA',
]);

const FECHA_CORTA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function leerEstadoInicialDesdeUrl(): {
  filtros: FiltrosIncidentesSupervisor;
  page: number;
  limit: number;
} {
  if (typeof window === 'undefined') {
    return {
      filtros: FILTROS_SUPERVISOR_INICIALES,
      page: 1,
      limit: LIMITE_POR_DEFECTO_SUPERVISOR,
    };
  }

  const sp = new URLSearchParams(window.location.search);
  const cuadranteRaw = (sp.get('cuadranteId') || '').trim();
  const estadoRaw = sp.get('estado') as EstadoIncidente | null;
  const prioridadRaw = sp.get('prioridad') as PrioridadIncidente | null;
  const eventoAtpRaw = (sp.get('eventoAtpId') || '').trim();
  const fechaDesdeRaw = sp.get('fechaDesde') || '';
  const fechaHastaRaw = sp.get('fechaHasta') || '';
  const pageRaw = Number(sp.get('page'));
  const limitRaw = Number(sp.get('limit'));

  return {
    filtros: {
      cuadranteId: UUID_REGEX.test(cuadranteRaw) ? cuadranteRaw : '',
      estado: estadoRaw && ESTADOS_VALIDOS.has(estadoRaw) ? estadoRaw : '',
      prioridad: prioridadRaw && PRIORIDADES_VALIDAS.has(prioridadRaw) ? prioridadRaw : '',
      tipoAfectacion: sp.get('tipoAfectacion') || '',
      eventoAtpId: UUID_REGEX.test(eventoAtpRaw) ? eventoAtpRaw : '',
      busqueda: sp.get('busqueda') || '',
      fechaDesde: FECHA_CORTA_REGEX.test(fechaDesdeRaw) ? fechaDesdeRaw : '',
      fechaHasta: FECHA_CORTA_REGEX.test(fechaHastaRaw) ? fechaHastaRaw : '',
    },
    page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
    limit: OPCIONES_LIMITE_SUPERVISOR.includes(limitRaw)
      ? limitRaw
      : LIMITE_POR_DEFECTO_SUPERVISOR,
  };
}

export interface FiltrosExternosIncidentesSupervisor extends FiltrosIncidentesSupervisor {
  page?: number;
  limit?: number;
}

export interface UseIncidentesSupervisorOptions {
  enabled?: boolean;
  filtrosExternos?: FiltrosExternosIncidentesSupervisor;
  errorRangoFechasExterno?: string | null;
}

/**
 * Hook de gestión de estado, filtros sincronizados con URL y paginación H34
 * para el listado comunal de incidentes en modo solo lectura (H47 + H51).
 * Envía siempre vista='supervision' al backend sin filtrar localmente.
 */
export function useIncidentesSupervisor({
  enabled = true,
  filtrosExternos,
  errorRangoFechasExterno,
}: UseIncidentesSupervisorOptions = {}) {
  const esControlado = Boolean(filtrosExternos);
  const [inicial] = useState(leerEstadoInicialDesdeUrl);
  const [incidentes, setIncidentes] = useState<IncidenteResumen[]>([]);
  const [meta, setMeta] = useState<PaginacionMetaH34Incidentes>({
    ...META_INICIAL,
    page: filtrosExternos?.page ?? inicial.page,
    limit: filtrosExternos?.limit ?? inicial.limit,
  });
  const [filtrosInternos, setFiltrosState] = useState<FiltrosIncidentesSupervisor>(inicial.filtros);

  useAplicarCuadranteInicial({
    tieneFiltroEnUrl: esControlado || Boolean(inicial.filtros.cuadranteId),
    onAplicar: ({ cuadranteId }) => {
      if (esControlado) return;
      setFiltrosState((prev) => (prev.cuadranteId ? prev : { ...prev, cuadranteId }));
    },
  });
  const [pageInterno, setPageState] = useState<number>(inicial.page);
  const [limitInterno, setLimitState] = useState<number>(inicial.limit);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const requestSeqRef = useRef<number>(0);

  const filtros = useMemo<FiltrosIncidentesSupervisor>(
    () =>
      filtrosExternos
        ? {
            cuadranteId: filtrosExternos.cuadranteId,
            estado: filtrosExternos.estado,
            prioridad: filtrosExternos.prioridad,
            tipoAfectacion: filtrosExternos.tipoAfectacion,
            eventoAtpId: filtrosExternos.eventoAtpId,
            busqueda: filtrosExternos.busqueda,
            fechaDesde: filtrosExternos.fechaDesde,
            fechaHasta: filtrosExternos.fechaHasta,
            ordenarPor: filtrosExternos.ordenarPor,
            orden: filtrosExternos.orden,
          }
        : filtrosInternos,
    [filtrosExternos, filtrosInternos]
  );

  const page = filtrosExternos?.page ?? pageInterno;
  const limit = filtrosExternos?.limit ?? limitInterno;

  const errorRangoFechasCalculado = useMemo(
    () => validarRangoFechasSupervision(filtros.fechaDesde, filtros.fechaHasta),
    [filtros.fechaDesde, filtros.fechaHasta]
  );
  const errorRangoFechas =
    errorRangoFechasExterno !== undefined
      ? errorRangoFechasExterno
      : errorRangoFechasCalculado;

  // Sincronización con query params de la URL cuando no es controlado por useFiltrosSupervisor
  useEffect(() => {
    if (esControlado || !enabled || typeof window === 'undefined') return;

    const sp = new URLSearchParams(window.location.search);
    const setOrDelete = (
      key: string,
      value: string | number | undefined,
      defaultVal?: string | number
    ) => {
      if (value !== undefined && value !== '' && value !== defaultVal) {
        sp.set(key, String(value));
      } else {
        sp.delete(key);
      }
    };

    setOrDelete('page', page, 1);
    setOrDelete('limit', limit, LIMITE_POR_DEFECTO_SUPERVISOR);
    setOrDelete('cuadranteId', filtros.cuadranteId);
    setOrDelete('estado', filtros.estado);
    setOrDelete('prioridad', filtros.prioridad);
    setOrDelete('tipoAfectacion', filtros.tipoAfectacion);
    setOrDelete('eventoAtpId', filtros.eventoAtpId);
    setOrDelete('busqueda', filtros.busqueda.trim());
    setOrDelete('fechaDesde', filtros.fechaDesde);
    setOrDelete('fechaHasta', filtros.fechaHasta);

    const queryStr = sp.toString();
    const nuevaUrl = queryStr
      ? `${window.location.pathname}?${queryStr}`
      : window.location.pathname;
    window.history.replaceState(null, '', nuevaUrl);
  }, [esControlado, enabled, page, limit, filtros]);

  // Sincronización ante navegación del historial del navegador (Atrás / Adelante) en modo autónomo
  useEffect(() => {
    if (esControlado || !enabled || typeof window === 'undefined') return;

    const handlePopState = () => {
      const estadoUrl = leerEstadoInicialDesdeUrl();
      setFiltrosState(estadoUrl.filtros);
      setPageState(estadoUrl.page);
      setLimitState(estadoUrl.limit);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [esControlado, enabled]);

  // Consulta tipada a GET /api/incidentes?vista=supervision
  useEffect(() => {
    if (!enabled || errorRangoFechas) {
      return;
    }

    const seq = ++requestSeqRef.current;
    let activo = true;

    void Promise.resolve()
      .then(() => {
        if (!activo || seq !== requestSeqRef.current) return null;
        setCargando(true);
        setError(null);
        setEsForbidden(false);

        return incidentesService.listar({
          vista: 'supervision',
          page,
          limit,
          cuadranteId: filtros.cuadranteId || undefined,
          estado: filtros.estado || undefined,
          prioridad: filtros.prioridad || undefined,
          tipoAfectacion: filtros.tipoAfectacion || undefined,
          eventoAtpId: filtros.eventoAtpId || undefined,
          busqueda: filtros.busqueda.trim() || undefined,
          fechaDesde: filtros.fechaDesde || undefined,
          fechaHasta: filtros.fechaHasta || undefined,
          ordenarPor: filtros.ordenarPor || undefined,
          orden: filtros.orden || undefined,
        });
      })
      .then((res) => {
        if (!res || !activo || seq !== requestSeqRef.current) return;

        if (!res.exito) {
          if (res.codigoError === 403) {
            setEsForbidden(true);
          }
          setError(res.mensaje);
          setIncidentes([]);
          setMeta({
            page,
            limit,
            total: 0,
            totalPages: 0,
            hasNext: false,
            hasPrev: false,
          });
        } else {
          setIncidentes(res.incidentes);
          if (res.meta) {
            setMeta(res.meta);
          } else if (res.paginacion) {
            setMeta({
              total: res.paginacion.total,
              page: res.paginacion.pagina,
              limit: res.paginacion.limite,
              totalPages: res.paginacion.totalPaginas,
              hasNext: res.paginacion.tieneSiguiente,
              hasPrev: res.paginacion.tieneAnterior,
            });
          } else {
            setMeta({
              total: res.incidentes.length,
              page,
              limit,
              totalPages: res.incidentes.length > 0 ? 1 : 0,
              hasNext: false,
              hasPrev: page > 1,
            });
          }
        }

        setCargando(false);
      })
      .catch(() => {
        if (!activo || seq !== requestSeqRef.current) return;
        setError('Error inesperado al consultar el listado de incidentes.');
        setIncidentes([]);
        setMeta({
          page,
          limit,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
        });
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [
    enabled,
    page,
    limit,
    filtros.cuadranteId,
    filtros.estado,
    filtros.prioridad,
    filtros.tipoAfectacion,
    filtros.eventoAtpId,
    filtros.busqueda,
    filtros.fechaDesde,
    filtros.fechaHasta,
    errorRangoFechas,
    refreshTrigger,
  ]);

  const setFiltros = useCallback(
    (
      updater:
        | FiltrosIncidentesSupervisor
        | ((prev: FiltrosIncidentesSupervisor) => FiltrosIncidentesSupervisor)
    ) => {
      setFiltrosState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
      setPageState(1);
    },
    []
  );

  const limpiarFiltros = useCallback(() => {
    setFiltrosState(FILTROS_SUPERVISOR_INICIALES);
    setPageState(1);
  }, []);

  const setPage = useCallback((nuevaPagina: number) => {
    setPageState(Math.max(1, nuevaPagina));
  }, []);

  const setLimit = useCallback((nuevoLimite: number) => {
    setLimitState(nuevoLimite);
    setPageState(1);
  }, []);

  const recargar = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const hayFiltrosActivos = Boolean(
    filtros.cuadranteId ||
      filtros.estado ||
      filtros.prioridad ||
      filtros.tipoAfectacion ||
      filtros.eventoAtpId ||
      filtros.busqueda.trim() ||
      filtros.fechaDesde ||
      filtros.fechaHasta
  );

  const usaVentanaPorDefecto = !filtros.fechaDesde && !filtros.fechaHasta;

  const cargandoEfectivo = enabled && !errorRangoFechas ? cargando : false;

  return {
    incidentes,
    meta,
    filtros,
    setFiltros,
    limpiarFiltros,
    page,
    setPage,
    limit,
    setLimit,
    cargando: cargandoEfectivo,
    error,
    errorRangoFechas,
    esForbidden,
    hayFiltrosActivos,
    usaVentanaPorDefecto,
    recargar,
  };
}

