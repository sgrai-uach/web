'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAplicarCuadranteInicial } from '@/hooks/useCuadranteInicialUsuario';
import { misionesService } from '@/services/misionesService';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket, type SalaSuscripcionConfig } from '@/lib/socket/roomManager';
import type { FiltrosMisiones, MisionItem } from '@/types/misiones';
import { DEFAULT_ENCARGADO_ID } from '@/services/incidentesService';

export const FILTROS_MISIONES_DEFECTO: FiltrosMisiones = {
  busqueda: '',
  estado: 'TODOS',
  tipoMision: 'TODOS',
  prioridad: '',
  cuadrante: 'TODAS',
  page: 1,
  limit: 10,
};

export type SalaMisionesSocket = 'encargado' | 'sala:encargados' | 'supervisor';

const MAPA_SALAS_MISIONES: Record<SalaMisionesSocket, SalaSuscripcionConfig> = {
  encargado: { sala: 'encargado', eventosJoin: ['join'], eventosLeave: ['leave'] },
  'sala:encargados': { sala: 'sala:encargados', eventosJoin: ['unirse'], eventosLeave: ['salir'] },
  supervisor: {
    sala: 'supervisor',
    eventosJoin: ['join', 'unirse'],
    eventosLeave: ['leave', 'salir'],
  },
};

export interface UseMisionesOptions {
  initialLimit?: number;
  rooms?: SalaMisionesSocket[];
  /** Filtros controlados externamente que prevalecen sobre los filtros internos. */
  filtrosExternos?: Partial<FiltrosMisiones>;
  /** Filtros iniciales (solo estado inicial; el usuario puede modificarlos o limpiarlos). */
  filtrosIniciales?: Partial<FiltrosMisiones>;
}

export function useMisiones(
  userId: string = DEFAULT_ENCARGADO_ID,
  enabled: boolean = true,
  opciones?: UseMisionesOptions
) {
  const limiteInicial = opciones?.initialLimit ?? FILTROS_MISIONES_DEFECTO.limit;
  const filtrosInicialesOpcion = opciones?.filtrosIniciales;
  const filtrosBase = useMemo<FiltrosMisiones>(
    () => ({
      ...FILTROS_MISIONES_DEFECTO,
      limit: limiteInicial,
      ...(filtrosInicialesOpcion ?? {}),
    }),
    [limiteInicial, filtrosInicialesOpcion]
  );

  const [filtros, setFiltrosState] = useState<FiltrosMisiones>(filtrosBase);
  const filtrosExternos = opciones?.filtrosExternos;

  useAplicarCuadranteInicial({
    tieneFiltroEnUrl: Boolean(
      filtrosExternos?.cuadranteId ||
        filtrosInicialesOpcion?.cuadranteId ||
        (filtrosInicialesOpcion?.cuadrante && filtrosInicialesOpcion.cuadrante !== 'TODAS')
    ),
    onAplicar: ({ cuadranteId, cuadranteNombre }) => {
      if (filtrosExternos) return;
      setFiltrosState((prev) => {
        if (prev.cuadranteId || (prev.cuadrante && prev.cuadrante !== 'TODAS')) {
          return prev;
        }
        return {
          ...prev,
          cuadranteId,
          cuadrante: cuadranteNombre || prev.cuadrante,
        };
      });
    },
  });
  const claveFiltrosExternosSinPagina = useMemo(() => {
    if (!filtrosExternos) return '';
    return JSON.stringify({
      busqueda: filtrosExternos.busqueda ?? '',
      estado: filtrosExternos.estado ?? '',
      tipoMision: filtrosExternos.tipoMision ?? '',
      prioridad: filtrosExternos.prioridad ?? '',
      cuadrante: filtrosExternos.cuadrante ?? '',
      cuadranteId: filtrosExternos.cuadranteId ?? '',
      fechaDesde: filtrosExternos.fechaDesde ?? '',
      fechaHasta: filtrosExternos.fechaHasta ?? '',
      eventoAtpId: filtrosExternos.eventoAtpId ?? '',
      ordenarPor: filtrosExternos.ordenarPor ?? '',
      orden: filtrosExternos.orden ?? '',
    });
  }, [filtrosExternos]);

  const [claveAnteriorSinPagina, setClaveAnteriorSinPagina] = useState(
    claveFiltrosExternosSinPagina
  );
  if (
    filtrosExternos &&
    filtrosExternos.page === undefined &&
    claveAnteriorSinPagina !== claveFiltrosExternosSinPagina
  ) {
    setClaveAnteriorSinPagina(claveFiltrosExternosSinPagina);
    if (filtros.page !== 1) {
      setFiltrosState((prev) => ({ ...prev, page: 1 }));
    }
  }

  const filtrosEfectivos = useMemo<FiltrosMisiones>(
    () =>
      filtrosExternos
        ? {
            ...filtros,
            ...filtrosExternos,
          }
        : filtros,
    [filtros, filtrosExternos]
  );

  const [misiones, setMisiones] = useState<MisionItem[]>([]);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: limiteInicial,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });
  const [cargando, setCargando] = useState<boolean>(enabled);
  const [haConsultado, setHaConsultado] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | null>(null);
  const [erroresCampos, setErroresCampos] = useState<
    Array<{ campo: string; mensaje: string }>
  >([]);
  const solicitudRef = useRef(0);

  const roomsKey = (
    opciones?.rooms && opciones.rooms.length > 0 ? opciones.rooms : ['encargado']
  ).join(',');

  const filtrosRef = useRef(filtrosEfectivos);
  useEffect(() => {
    filtrosRef.current = filtrosEfectivos;
  }, [filtrosEfectivos]);

  const consultar = useCallback(
    async (filtrosActuales: FiltrosMisiones) => {
      const solicitudId = ++solicitudRef.current;
      setCargando(true);
      setError(null);
      setCodigoError(null);
      setErroresCampos([]);
      try {
        const res = await misionesService.listar(filtrosActuales, userId);
        if (solicitudId !== solicitudRef.current) return;
        if (res.exito) {
          setMisiones(res.data);
          setMeta(res.meta);
        } else {
          setMisiones([]);
          setMeta({
            total: 0,
            page: filtrosActuales.page,
            limit: filtrosActuales.limit,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          });
          setError(res.mensaje);
          setCodigoError(res.codigoError ?? null);
          setErroresCampos(res.errores ?? []);
        }
      } catch {
        if (solicitudId !== solicitudRef.current) return;
        setMisiones([]);
        setMeta({
          total: 0,
          page: filtrosActuales.page,
          limit: filtrosActuales.limit,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        });
        setError('Error al consultar misiones.');
        setCodigoError(500);
        setErroresCampos([]);
      } finally {
        if (solicitudId === solicitudRef.current) {
          setHaConsultado(true);
          setCargando(false);
        }
      }
    },
    [userId]
  );

  const consultarRef = useRef(consultar);
  useEffect(() => {
    consultarRef.current = consultar;
  }, [consultar]);

  useEffect(() => {
    if (!enabled) return;
    let activo = true;

    const timer = setTimeout(() => {
      if (activo) {
        void consultar(filtrosEfectivos);
      }
    }, 0);

    return () => {
      activo = false;
      clearTimeout(timer);
    };
  }, [enabled, consultar, filtrosEfectivos]);

  // Suscripción en tiempo real a mision:actualizada (H68)
  useEffect(() => {
    if (!enabled) return;
    try {
      const socket = getSocket();
      if (!socket || typeof socket.on !== 'function') return;

      if (!socket.connected && typeof socket.connect === 'function') {
        socket.connect();
      }

      const salasConfig = roomsKey
        .split(',')
        .filter((s): s is SalaMisionesSocket => s in MAPA_SALAS_MISIONES)
        .map((s) => MAPA_SALAS_MISIONES[s]);

      const desuscribirSalas = suscribirSalasSocket(socket, salasConfig);

      let recargaSocketTimer: ReturnType<typeof setTimeout> | null = null;
      const programarRecargaSocket = () => {
        if (recargaSocketTimer) {
          clearTimeout(recargaSocketTimer);
        }
        recargaSocketTimer = setTimeout(() => {
          recargaSocketTimer = null;
          void consultarRef.current(filtrosRef.current);
        }, 150);
      };

      const handleMisionActualizada = (rawPayload: unknown) => {
        const p = rawPayload as Record<string, unknown> | null | undefined;
        const raw = (p?.datos || p?.data || rawPayload) as Record<string, unknown> | null | undefined;
        if (!raw || typeof raw !== 'object') return;

        const misionId =
          typeof raw.misionId === 'string'
            ? raw.misionId
            : typeof raw.id === 'string'
              ? raw.id
              : '';
        const estado = typeof raw.estado === 'string' ? raw.estado : '';
        if (!misionId || !estado) return;

        const fechaInicio =
          typeof raw.fechaInicio === 'string'
            ? raw.fechaInicio
            : typeof raw.fecha_inicio === 'string'
              ? raw.fecha_inicio
              : undefined;

        const fechaCierre =
          typeof raw.fechaCierre === 'string'
            ? raw.fechaCierre
            : typeof raw.fecha_cierre === 'string'
              ? raw.fecha_cierre
              : undefined;

        setMisiones((prev) =>
          prev.map((m) =>
            m.id === misionId
              ? {
                  ...m,
                  estado: estado as MisionItem['estado'],
                  fechaInicio: fechaInicio !== undefined ? fechaInicio : m.fechaInicio,
                  fechaCierre: fechaCierre !== undefined ? fechaCierre : m.fechaCierre,
                }
              : m
          )
        );

        if (filtrosRef.current.estado !== 'TODOS') {
          programarRecargaSocket();
        }
      };

      const handleEventoAtpVinculado = () => {
        programarRecargaSocket();
      };

      const handleRecargarListado = () => {
        programarRecargaSocket();
      };

      const handleEventoAtpEliminado = (payload: { id?: string } | null) => {
        if (
          payload?.id &&
          filtrosRef.current.eventoAtpId === payload.id
        ) {
          setFiltrosState((prev) => ({
            ...prev,
            eventoAtpId: undefined,
            page: 1,
          }));
          return;
        }
        void consultarRef.current(filtrosRef.current);
      };

      socket.on('mision:actualizada', handleMisionActualizada);
      socket.on('evento_atp:vinculado', handleEventoAtpVinculado);
      socket.on('evento_atp:eliminado', handleEventoAtpEliminado);
      socket.on('mision:asignada', handleRecargarListado);
      socket.on('mision:rechazada', handleRecargarListado);

      return () => {
        if (recargaSocketTimer) {
          clearTimeout(recargaSocketTimer);
        }
        socket.off('mision:actualizada', handleMisionActualizada);
        socket.off('evento_atp:vinculado', handleEventoAtpVinculado);
        socket.off('evento_atp:eliminado', handleEventoAtpEliminado);
        socket.off('mision:asignada', handleRecargarListado);
        socket.off('mision:rechazada', handleRecargarListado);
        desuscribirSalas();
      };
    } catch {
      // Ignorar fallo de socket en entornos de prueba aislados
    }
  }, [enabled, roomsKey]);

  // Actualizar filtros reseteando siempre a página 1 (coherencia en paginación)
  const setFiltros = useCallback((actualizador: Partial<FiltrosMisiones> | ((prev: FiltrosMisiones) => FiltrosMisiones)) => {
    setFiltrosState((prev) => {
      const nuevos = typeof actualizador === 'function' ? actualizador(prev) : { ...prev, ...actualizador };
      // Si cambió algún criterio de filtro que no sea la página, resetear a página 1
      if (
        nuevos.busqueda !== prev.busqueda ||
        nuevos.estado !== prev.estado ||
        nuevos.tipoMision !== prev.tipoMision ||
        nuevos.prioridad !== prev.prioridad ||
        nuevos.cuadrante !== prev.cuadrante ||
        nuevos.cuadranteId !== prev.cuadranteId ||
        nuevos.fechaDesde !== prev.fechaDesde ||
        nuevos.fechaHasta !== prev.fechaHasta ||
        nuevos.eventoAtpId !== prev.eventoAtpId ||
        nuevos.fechaDesde !== prev.fechaDesde ||
        nuevos.fechaHasta !== prev.fechaHasta ||
        nuevos.ordenarPor !== prev.ordenarPor ||
        nuevos.orden !== prev.orden ||
        nuevos.limit !== prev.limit
      ) {
        return { ...nuevos, page: 1 };
      }
      return nuevos;
    });
  }, []);

  const cambiarPagina = useCallback((nuevaPagina: number) => {
    setFiltrosState((prev) =>
      prev.page === nuevaPagina ? prev : { ...prev, page: nuevaPagina }
    );
  }, []);

  const cambiarLimite = useCallback((nuevoLimite: number) => {
    setFiltrosState((prev) =>
      prev.limit === nuevoLimite && prev.page === 1
        ? prev
        : { ...prev, limit: nuevoLimite, page: 1 }
    );
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltrosState(filtrosBase);
  }, [filtrosBase]);

  const recargar = useCallback(async () => {
    await consultar(filtrosEfectivos);
  }, [consultar, filtrosEfectivos]);

  const hayFiltrosActivos = useMemo(() => {
    return (
      Boolean(filtrosEfectivos.busqueda.trim()) ||
      (filtrosEfectivos.estado !== 'TODOS' &&
        !(filtrosInicialesOpcion?.estado === 'COMPLETADA' && filtrosEfectivos.estado === 'COMPLETADA')) ||
      filtrosEfectivos.tipoMision !== 'TODOS' ||
      Boolean(filtrosEfectivos.prioridad) ||
      filtrosEfectivos.cuadrante !== 'TODAS' ||
      Boolean(filtrosEfectivos.cuadranteId) ||
      Boolean(filtrosEfectivos.fechaDesde) ||
      Boolean(filtrosEfectivos.fechaHasta) ||
      Boolean(filtrosEfectivos.eventoAtpId)
    );
  }, [filtrosEfectivos, filtrosInicialesOpcion?.estado]);

  const cargandoEfectivo = cargando || (enabled && !haConsultado && !error);

  return {
    misiones,
    meta,
    cargando: cargandoEfectivo,
    error,
    codigoError,
    esForbidden: codigoError === 403,
    erroresCampos,
    filtros: filtrosEfectivos,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
  };
}
