'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { misionesService } from '@/services/misionesService';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type { FiltrosMisiones, MisionItem } from '@/types/misiones';
import { DEFAULT_ENCARGADO_ID } from '@/services/incidentesService';

export const FILTROS_MISIONES_DEFECTO: FiltrosMisiones = {
  busqueda: '',
  estado: 'TODOS',
  tipoMision: 'TODOS',
  prioridad: '',
  delegacion: 'TODAS',
  page: 1,
  limit: 10,
};

export interface UseMisionesOptions {
  initialLimit?: number;
  filtrosExternos?: Partial<Omit<FiltrosMisiones, 'page' | 'limit'>>;
}

export function useMisiones(
  userId: string = DEFAULT_ENCARGADO_ID,
  enabled: boolean = true,
  opciones?: UseMisionesOptions
) {
  const limiteInicial = opciones?.initialLimit ?? FILTROS_MISIONES_DEFECTO.limit;
  const filtrosIniciales = useMemo<FiltrosMisiones>(
    () => ({ ...FILTROS_MISIONES_DEFECTO, limit: limiteInicial }),
    [limiteInicial]
  );

  const [filtros, setFiltrosState] = useState<FiltrosMisiones>(filtrosIniciales);
  const filtrosExternos = opciones?.filtrosExternos;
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
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | null>(null);

  const filtrosRef = useRef(filtrosEfectivos);
  useEffect(() => {
    filtrosRef.current = filtrosEfectivos;
  }, [filtrosEfectivos]);

  const consultar = useCallback(
    async (filtrosActuales: FiltrosMisiones) => {
      setCargando(true);
      setError(null);
      setCodigoError(null);
      try {
        const res = await misionesService.listar(filtrosActuales, userId);
        if (res.exito) {
          setMisiones(res.data);
          setMeta(res.meta);
        } else {
          setError(res.mensaje);
          setCodigoError(res.codigoError ?? null);
        }
      } catch {
        setError('Error al consultar misiones.');
        setCodigoError(500);
      } finally {
        setCargando(false);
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

      const desuscribirSalas = suscribirSalasSocket(socket, [
        { sala: 'encargado', eventosJoin: ['join'], eventosLeave: ['leave'] },
        { sala: 'sala:encargados', eventosJoin: ['unirse'], eventosLeave: ['salir'] },
        { sala: 'supervisor', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
      ]);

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
                  fechaCierre: fechaCierre !== undefined ? fechaCierre : m.fechaCierre,
                }
              : m
          )
        );

        if (filtrosRef.current.estado !== 'TODOS') {
          void consultarRef.current(filtrosRef.current);
        }
      };

      const handleEventoAtpVinculado = () => {
        void consultarRef.current(filtrosRef.current);
      };

      const handleRecargarListado = () => {
        void consultarRef.current(filtrosRef.current);
      };

      socket.on('mision:actualizada', handleMisionActualizada);
      socket.on('evento_atp:vinculado', handleEventoAtpVinculado);
      socket.on('mision:asignada', handleRecargarListado);
      socket.on('mision:rechazada', handleRecargarListado);

      return () => {
        socket.off('mision:actualizada', handleMisionActualizada);
        socket.off('evento_atp:vinculado', handleEventoAtpVinculado);
        socket.off('mision:asignada', handleRecargarListado);
        socket.off('mision:rechazada', handleRecargarListado);
        desuscribirSalas();
      };
    } catch {
      // Ignorar fallo de socket en entornos de prueba aislados
    }
  }, [enabled]);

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
        nuevos.delegacion !== prev.delegacion ||
        nuevos.delegacionId !== prev.delegacionId ||
        nuevos.fechaDesde !== prev.fechaDesde ||
        nuevos.fechaHasta !== prev.fechaHasta ||
        nuevos.eventoAtpId !== prev.eventoAtpId ||
        nuevos.limit !== prev.limit
      ) {
        return { ...nuevos, page: 1 };
      }
      return nuevos;
    });
  }, []);

  const cambiarPagina = useCallback((nuevaPagina: number) => {
    setFiltrosState((prev) => ({ ...prev, page: nuevaPagina }));
  }, []);

  const cambiarLimite = useCallback((nuevoLimite: number) => {
    setFiltrosState((prev) => ({ ...prev, limit: nuevoLimite, page: 1 }));
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltrosState(filtrosIniciales);
  }, [filtrosIniciales]);

  const recargar = useCallback(async () => {
    await consultar(filtrosEfectivos);
  }, [consultar, filtrosEfectivos]);

  const hayFiltrosActivos = useMemo(() => {
    return (
      Boolean(filtrosEfectivos.busqueda.trim()) ||
      filtrosEfectivos.estado !== 'TODOS' ||
      filtrosEfectivos.tipoMision !== 'TODOS' ||
      Boolean(filtrosEfectivos.prioridad) ||
      filtrosEfectivos.delegacion !== 'TODAS' ||
      Boolean(filtrosEfectivos.delegacionId) ||
      Boolean(filtrosEfectivos.fechaDesde) ||
      Boolean(filtrosEfectivos.fechaHasta) ||
      Boolean(filtrosEfectivos.eventoAtpId)
    );
  }, [filtrosEfectivos]);

  return {
    misiones,
    meta,
    cargando,
    error,
    codigoError,
    filtros: filtrosEfectivos,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
  };
}
