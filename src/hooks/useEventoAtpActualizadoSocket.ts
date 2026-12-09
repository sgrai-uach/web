'use client';

import { useEffect, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type { EventoAtpActualizadoPayload } from '@/types/eventoAtp';

export interface UseEventoAtpActualizadoSocketOptions {
  enabled: boolean;
  onActualizado: (payload: EventoAtpActualizadoPayload) => void;
}

/**
 * Escucha el evento `evento_atp:actualizado` emitido por la API a las salas
 * `admin`, `encargado`, `supervisor` y `mapa` (H64).
 *
 * Mantiene una referencia estable al callback y administra las salas con el
 * gestor compartido para no duplicar suscripciones.
 */
export function useEventoAtpActualizadoSocket({
  enabled,
  onActualizado,
}: UseEventoAtpActualizadoSocketOptions): void {
  const callbackRef = useRef(onActualizado);

  useEffect(() => {
    callbackRef.current = onActualizado;
  }, [onActualizado]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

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
          sala: 'supervisor',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
        {
          sala: 'mapa',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
      ]);

      const handleEventoAtpActualizado = (
        payload: EventoAtpActualizadoPayload
      ) => {
        callbackRef.current(payload);
      };

      socket.on('evento_atp:actualizado', handleEventoAtpActualizado);

      return () => {
        socket.off('evento_atp:actualizado', handleEventoAtpActualizado);
        desuscribirSalas();
      };
    } catch {
      // Socket no disponible en pruebas unitarias aisladas.
      return;
    }
  }, [enabled]);
}
