'use client';

import { useEffect, useState, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type { EventoPrevencionDTO } from '@/types/evento-prevencion';

export interface UsePrevencionSocketOptions {
  onEventoCreado?: (evento: EventoPrevencionDTO) => void;
  onPrevencionCreada?: (evento: EventoPrevencionDTO) => void;
  onEventoAtpVinculado?: (payload: unknown) => void;
  onEventoAtpEliminado?: (payload: unknown) => void;
  enabled?: boolean;
}

/**
 * Hook de tiempo real para escuchar la creación y despacho de eventos de prevención (HU-30).
 * Se une a las salas operativas ('sala:encargados' y 'mapa') y escucha el evento 'prevencion:creada'.
 */
export function usePrevencionSocket({
  onEventoCreado,
  onPrevencionCreada,
  onEventoAtpVinculado,
  onEventoAtpEliminado,
  enabled = true,
}: UsePrevencionSocketOptions = {}) {
  const [conectado, setConectado] = useState(false);
  const [ultimoEvento, setUltimoEvento] = useState<string | null>(null);

  const handler = onPrevencionCreada || onEventoCreado;
  const callbackRef = useRef(handler);
  const eventoAtpCallbackRef = useRef(onEventoAtpVinculado);
  const eventoAtpEliminadoCallbackRef = useRef(onEventoAtpEliminado);

  useEffect(() => {
    eventoAtpCallbackRef.current = onEventoAtpVinculado;
  }, [onEventoAtpVinculado]);

  useEffect(() => {
    eventoAtpEliminadoCallbackRef.current = onEventoAtpEliminado;
  }, [onEventoAtpEliminado]);

  useEffect(() => {
    callbackRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!enabled) return;

    const socket = getSocket();

    if (!socket.connected) {
      socket.connect();
    }

    const desuscribirSalas = suscribirSalasSocket(socket, [
      { sala: 'sala:encargados', eventosJoin: ['unirse', 'join'], eventosLeave: ['salir', 'leave'] },
      { sala: 'mapa', eventosJoin: ['unirse', 'join'], eventosLeave: ['salir', 'leave'] },
    ]);

    const onConnect = () => {
      setConectado(true);
    };

    const onDisconnect = () => {
      setConectado(false);
    };

    if (socket.connected) {
      queueMicrotask(() => {
        setConectado(true);
      });
    }

    const handlePrevencionCreada = (payload: EventoPrevencionDTO | { data: EventoPrevencionDTO }) => {
      const evento = (payload && 'data' in payload && payload.data) ? payload.data : (payload as EventoPrevencionDTO);
      const codigo = evento?.codigo || 'Evento';
      const sector = evento?.sector || 'Valdivia';
      setUltimoEvento(`Prevención despachada: ${codigo} en ${sector}`);

      if (callbackRef.current && evento) {
        callbackRef.current(evento);
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    const handleEventoAtpVinculado = (payload: unknown) => {
      setUltimoEvento('Evento ATP actualizado');
      eventoAtpCallbackRef.current?.(payload);
    };

    const handleEventoAtpEliminado = (payload: unknown) => {
      setUltimoEvento('Evento ATP eliminado');
      eventoAtpEliminadoCallbackRef.current?.(payload);
    };

    socket.on('prevencion:creada', handlePrevencionCreada);
    socket.on('evento_atp:vinculado', handleEventoAtpVinculado);
    socket.on('evento_atp:eliminado', handleEventoAtpEliminado);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('prevencion:creada', handlePrevencionCreada);
      socket.off('evento_atp:vinculado', handleEventoAtpVinculado);
      socket.off('evento_atp:eliminado', handleEventoAtpEliminado);
      desuscribirSalas();
    };
  }, [enabled]);

  return {
    conectado,
    ultimoEvento,
  };
}
