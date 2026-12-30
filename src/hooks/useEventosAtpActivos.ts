'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { listarEventosAtp } from '@/services/eventosAtpService';
import { getSocket } from '@/lib/socket/client';
import {
  suscribirSalasSocket,
  type SalaSuscripcionConfig,
} from '@/lib/socket/roomManager';
import type { EventoAtpResumen } from '@/types/eventoAtp';

export interface EventoAtpEliminadoMinimo {
  id: string;
  codigo?: string;
  nombre?: string;
}

export interface UseEventosAtpActivosOptions {
  /** Permite_NO_ cargar el catálogo cuando el componente aún no lo requiere. */
  enabled?: boolean;
  /** Se invoca cuando un Evento ATP es dado de baja lógicamente en vivo. */
  onEliminado?: (payload: EventoAtpEliminadoMinimo) => void;
}

export interface UseEventosAtpActivosReturn {
  eventos: EventoAtpResumen[];
  cargando: boolean;
  recargar: () => void;
}

const SALAS_EVENTOS_ATP: SalaSuscripcionConfig[] = [
  { sala: 'admin', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
  { sala: 'encargado', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
  { sala: 'supervisor', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
  { sala: 'sala:encargados', eventosJoin: ['unirse', 'join'], eventosLeave: ['salir', 'leave'] },
  { sala: 'mapa', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
];

/**
 * Carga el catálogo de Eventos ATP vigentes y lo mantiene sincronizado en
 * tiempo real (H63).
 *
 * Los selectores de Eventos ATP de los filtros operativos (Kanban, Misiones
 * y Asistencia Social) deben ofrecer únicamente Eventos ATP vigentes: cuando
 * otro usuario da de baja un Evento ATP, la opción desaparece del `<select>`
 * en vivo y, si estaba seleccionado como filtro, el filtro se limpia.
 */
export function useEventosAtpActivos({
  enabled = true,
  onEliminado,
}: UseEventosAtpActivosOptions = {}): UseEventosAtpActivosReturn {
  const [eventos, setEventos] = useState<EventoAtpResumen[]>([]);
  const [cargando, setCargando] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const onEliminadoRef = useRef(onEliminado);

  useEffect(() => {
    onEliminadoRef.current = onEliminado;
  }, [onEliminado]);

  useEffect(() => {
    if (!enabled) return;

    let activo = true;

    queueMicrotask(() => {
      if (!activo) return;
      setCargando(true);
      listarEventosAtp({ estado: 'ACTIVO', limit: 100 })
        .then((res) => {
          if (!activo) return;
          setEventos(res.exito ? res.eventos : []);
        })
        .catch(() => {
          if (!activo) return;
          setEventos([]);
        })
        .finally(() => {
          if (activo) setCargando(false);
        });
    });

    return () => {
      activo = false;
    };
  }, [enabled, refreshNonce]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let socket: ReturnType<typeof getSocket> | null = null;

    try {
      socket = getSocket();
    } catch {
      return;
    }

    if (!socket || typeof socket.on !== 'function') return;

    if (!socket.connected && typeof socket.connect === 'function') {
      socket.connect();
    }

    const desuscribirSalas = suscribirSalasSocket(socket, SALAS_EVENTOS_ATP);

    const recargar = () => setRefreshNonce((prev) => prev + 1);

    const handleEventoAtpEliminado = (payload: unknown) => {
      const datos = (payload ?? {}) as EventoAtpEliminadoMinimo;

      // Se retira de inmediato la opción y luego se sincroniza con el catálogo.
      if (typeof datos.id === 'string' && datos.id) {
        setEventos((prev) => prev.filter((evento) => evento.id !== datos.id));
        onEliminadoRef.current?.(datos);
      }

      recargar();
    };

    socket.on('evento_atp:creado', recargar);
    socket.on('evento_atp:actualizado', recargar);
    socket.on('evento_atp:eliminado', handleEventoAtpEliminado);

    return () => {
      socket.off('evento_atp:creado', recargar);
      socket.off('evento_atp:actualizado', recargar);
      socket.off('evento_atp:eliminado', handleEventoAtpEliminado);
      desuscribirSalas();
    };
  }, [enabled]);

  const recargar = useCallback(() => {
    setRefreshNonce((prev) => prev + 1);
  }, []);

  return { eventos, cargando, recargar };
}
