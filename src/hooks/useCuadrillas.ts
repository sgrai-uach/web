'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { cuadrillasService } from '@/services/cuadrillasService';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type {
  CuadrillaItem,
  FiltrosCuadrillasState,
  MetaPaginacionCuadrillas,
} from '@/types/cuadrilla';

export interface UseCuadrillasReturn {
  cuadrillas: CuadrillaItem[];
  meta: MetaPaginacionCuadrillas;
  cargando: boolean;
  error: string | null;
  errorStatus: number | null;
  recargar: () => Promise<void>;
  actualizarCuadrillaEnLista: (cuadrillaActualizada: CuadrillaItem) => void;
  removerCuadrillaDeLista: (id: string) => void;
}

export function useCuadrillas(filtros: FiltrosCuadrillasState): UseCuadrillasReturn {
  const [cuadrillas, setCuadrillas] = useState<CuadrillaItem[]>([]);
  const [meta, setMeta] = useState<MetaPaginacionCuadrillas>({
    total: 0,
    pagina: filtros.pagina || 1,
    limite: filtros.limite || 10,
    paginasTotales: 1,
  });
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  // Referencia vigente de filtros para evitar re-consultas con estado obsoleto (H80)
  const filtrosRef = useRef(filtros);
  useEffect(() => {
    filtrosRef.current = filtros;
  }, [filtros]);

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      setErrorStatus(null);
      const resultado = await cuadrillasService.obtenerCuadrillas(filtrosRef.current);
      setCuadrillas(resultado.cuadrillas);
      setMeta(resultado.meta);
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : null;
      setErrorStatus(status);
      setError(err instanceof Error ? err.message : 'Error al cargar las cuadrillas operativas.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      cargarDatos();
    }, 0);
    return () => clearTimeout(timer);
  }, [cargarDatos, filtros.pagina, filtros.limite, filtros.busqueda, filtros.cuadranteId, filtros.estado, filtros.ordenarPor, filtros.orden]);

  const actualizarCuadrillaEnLista = useCallback(
    (cuadrillaActualizada: Partial<CuadrillaItem> & { id: string }) => {
      setCuadrillas((prev) => {
        const index = prev.findIndex((c) => c.id === cuadrillaActualizada.id);
        if (index === -1) {
          if (cuadrillaActualizada.cuadrante && cuadrillaActualizada.delegado) {
            return [cuadrillaActualizada as CuadrillaItem, ...prev];
          }
          return prev;
        }
        const copia = [...prev];
        const actual = copia[index];
        const estadoNorm = (cuadrillaActualizada.estado || actual.estado || '').toUpperCase();
        copia[index] = {
          ...actual,
          ...cuadrillaActualizada,
          misionActiva:
            estadoNorm === 'DISPONIBLE'
              ? null
              : cuadrillaActualizada.misionActiva !== undefined
                ? cuadrillaActualizada.misionActiva
                : estadoNorm === 'EN_MISION' && actual.misionActiva
                  ? { ...actual.misionActiva, estado: 'EN_CURSO' }
                  : actual.misionActiva,
        };
        return copia;
      });
    },
    []
  );

  const removerCuadrillaDeLista = useCallback((id: string) => {
    setCuadrillas((prev) => prev.filter((c) => c.id !== id));
    setMeta((prev) => ({
      ...prev,
      total: Math.max(0, prev.total - 1),
    }));
  }, []);

  const cargarDatosRef = useRef(cargarDatos);
  useEffect(() => {
    cargarDatosRef.current = cargarDatos;
  }, [cargarDatos]);

  const actualizarCuadrillaEnListaRef = useRef(actualizarCuadrillaEnLista);
  useEffect(() => {
    actualizarCuadrillaEnListaRef.current = actualizarCuadrillaEnLista;
  }, [actualizarCuadrillaEnLista]);

  // Suscripción WebSocket para reflejar cuadrillas creadas, actualizadas o desactivadas en vivo
  useEffect(() => {
    try {
      const socket = getSocket();
      if (!socket || typeof socket.on !== 'function') return;

      if (!socket.connected && typeof socket.connect === 'function') {
        socket.connect();
      }

      const desuscribirSalas = suscribirSalasSocket(socket, [
        { sala: 'encargado', eventosJoin: ['join'], eventosLeave: ['leave'] },
        { sala: 'sala:encargados', eventosJoin: ['unirse'], eventosLeave: ['salir'] },
        { sala: 'mapa', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
      ]);

      const handleCuadrillaActualizada = (rawPayload: unknown) => {
        const p = rawPayload as Record<string, unknown> | null | undefined;
        const raw = (p?.datos || p?.data || rawPayload) as Record<string, unknown> | null | undefined;
        if (!raw || typeof raw !== 'object') return;

        const id =
          typeof raw.id === 'string'
            ? raw.id
            : typeof raw.cuadrillaId === 'string'
              ? raw.cuadrillaId
              : typeof raw.cuadrilla_id === 'string'
                ? raw.cuadrilla_id
                : '';
        if (!id) return;

        const parcial: Partial<CuadrillaItem> & { id: string } = {
          ...(raw as Partial<CuadrillaItem>),
          id,
        };
        if (typeof raw.estado === 'string') {
          parcial.estado = raw.estado as CuadrillaItem['estado'];
        }

        actualizarCuadrillaEnListaRef.current(parcial);

        const estadoNorm = typeof raw.estado === 'string' ? raw.estado.toUpperCase() : '';
        if (filtrosRef.current.estado || estadoNorm === 'DISPONIBLE') {
          void cargarDatosRef.current();
        }
      };

      const handleCuadrillaCreada = (cuadrilla: CuadrillaItem) => {
        if (cuadrilla && cuadrilla.id) {
          void cargarDatosRef.current();
        }
      };

      const handleCuadrillaDesactivada = (data: { id: string } | CuadrillaItem) => {
        if (data && data.id) {
          void cargarDatosRef.current();
        }
      };

      socket.on('cuadrilla:actualizada', handleCuadrillaActualizada);
      socket.on('cuadrilla:creada', handleCuadrillaCreada);
      socket.on('cuadrilla:desactivada', handleCuadrillaDesactivada);

      return () => {
        socket.off('cuadrilla:actualizada', handleCuadrillaActualizada);
        socket.off('cuadrilla:creada', handleCuadrillaCreada);
        socket.off('cuadrilla:desactivada', handleCuadrillaDesactivada);
        desuscribirSalas();
      };
    } catch {
      // Ignorar fallo de inicialización de socket en entornos de prueba
    }
  }, []);

  return {
    cuadrillas,
    meta,
    cargando,
    error,
    errorStatus,
    recargar: cargarDatos,
    actualizarCuadrillaEnLista,
    removerCuadrillaDeLista,
  };
}
