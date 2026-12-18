'use client';

import { useEffect, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type { EventoAtpEliminadoPayload } from '@/types/eventoAtp';

export interface UseEventoAtpEliminadoSocketOptions {
  enabled: boolean;
  onEliminado: (payload: EventoAtpEliminadoPayload) => void;
}

/**
 * Escucha el evento `evento_atp:eliminado` emitido por la API a las salas
 * administrativas y operativas (H63).
 *
 * Mantiene una referencia estable al callback para no resuscribir el socket en
 * cada render y administra las salas mediante el gestor compartido.
 */
export function useEventoAtpEliminadoSocket({
  enabled,
  onEliminado,
}: UseEventoAtpEliminadoSocketOptions): void {
  const callbackRef = useRef(onEliminado);

  useEffect(() => {
    callbackRef.current = onEliminado;
  }, [onEliminado]);

  useEffect(() => {
    if (!enabled) return;

    try {
      const socket = getSocket();
      if (!socket || typeof socket.on !== 'function') return;

      if (!socket.connected && typeof socket.connect === 'function') {
        socket.connect();
      }

      const desuscribirSalas = suscribirSalasSocket(socket, [
        {
          sala: 'admin',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
        {
          sala: 'encargado',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
        {
          sala: 'mapa',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
      ]);

      const handleEventoAtpEliminado = (payload: EventoAtpEliminadoPayload) => {
        callbackRef.current(payload);
      };

      socket.on('evento_atp:eliminado', handleEventoAtpEliminado);

      return () => {
        socket.off('evento_atp:eliminado', handleEventoAtpEliminado);
        desuscribirSalas();
      };
    } catch {
      // El socket puede no estar disponible en pruebas unitarias aisladas.
      return;
    }
  }, [enabled]);
}
