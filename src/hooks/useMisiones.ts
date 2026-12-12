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

export function useMisiones(
  userId: string = DEFAULT_ENCARGADO_ID,
  enabled: boolean = true,
  filtrosIniciales?: Partial<FiltrosMisiones>
) {
  const filtrosBase = useMemo<FiltrosMisiones>(
    () => ({ ...FILTROS_MISIONES_DEFECTO, ...(filtrosIniciales ?? {}) }),
    [filtrosIniciales]
  );
  const [filtros, setFiltrosState] = useState<FiltrosMisiones>(filtrosBase);
  const [misiones, setMisiones] = useState<MisionItem[]>([]);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });
  const [cargando, setCargando] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);

  const filtrosRef = useRef(filtros);
  useEffect(() => {
    filtrosRef.current = filtros;
  }, [filtros]);

  const consultar = useCallback(
    async (filtrosActuales: FiltrosMisiones) => {
      setCargando(true);
      setError(null);
      setEsForbidden(false);
      try {
        const res = await misionesService.listar(filtrosActuales, userId);
        if (res.exito) {
          setMisiones(res.data);
          setMeta(res.meta);
        } else {
          setError(res.mensaje);
          setEsForbidden(res.codigoError === 403);
        }
      } catch {
        setError('Error al consultar misiones.');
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
        void consultar(filtros);
      }
    }, 0);

    return () => {
      activo = false;
      clearTimeout(timer);
    };
  }, [enabled, consultar, filtros]);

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

      socket.on('mision:actualizada', handleMisionActualizada);
      socket.on('evento_atp:vinculado', handleEventoAtpVinculado);

      return () => {
        socket.off('mision:actualizada', handleMisionActualizada);
        socket.off('evento_atp:vinculado', handleEventoAtpVinculado);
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
    setFiltrosState((prev) => ({ ...prev, page: nuevaPagina }));
  }, []);

  const cambiarLimite = useCallback((nuevoLimite: number) => {
    setFiltrosState((prev) => ({ ...prev, limit: nuevoLimite, page: 1 }));
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltrosState(filtrosBase);
  }, [filtrosBase]);

  const recargar = useCallback(async () => {
    await consultar(filtros);
  }, [consultar, filtros]);

  const hayFiltrosActivos = useMemo(() => {
    return (
      Boolean(filtros.busqueda.trim()) ||
      filtros.estado !== 'TODOS' ||
      filtros.tipoMision !== 'TODOS' ||
      Boolean(filtros.prioridad) ||
      filtros.delegacion !== 'TODAS' ||
      Boolean(filtros.eventoAtpId) ||
      Boolean(filtros.fechaDesde) ||
      Boolean(filtros.fechaHasta)
    );
  }, [filtros]);

  return {
    misiones,
    meta,
    cargando,
    error,
    esForbidden,
    filtros,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
  };
}
