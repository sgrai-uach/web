'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import {
  DEFAULT_ENCARGADO_ID,
  obtenerHitosMision,
} from '@/services/misionesService';
import {
  agregarHitoOrdenado,
  normalizarPayloadHitoRegistrado,
  ordenarYDeduplicarHitos,
} from '@/lib/utils/misionHitosUtils';
import type { MisionHitoTimelineItem } from '@/types/misiones';

export interface UseMisionHitosTimelineOptions {
  misionId: string | null;
  userId?: string;
  enabled?: boolean;
  onHitoRegistrado?: (hito: MisionHitoTimelineItem) => void;
}

export interface UseMisionHitosTimelineResult {
  hitos: MisionHitoTimelineItem[];
  cargando: boolean;
  error: string | null;
  codigoError?: number;
  conectado: boolean;
  recargar: () => void;
}

/**
 * Hook que gestiona la carga inicial y la sincronización en tiempo real de los hitos
 * cronológicos de una misión operativa (HU-23).
 *
 * - Consulta `GET /api/misiones/{id}/hitos` al abrir el detalle.
 * - Se une a la sala granular `mision:{misionId}` vía Socket.io y escucha `mision:hito_registrado`.
 * - Filtra por `payload.misionId === misionId`, deduplica por `id` y preserva orden (creadoEn ASC, id ASC).
 */
export function useMisionHitosTimeline({
  misionId,
  userId = DEFAULT_ENCARGADO_ID,
  enabled = true,
  onHitoRegistrado,
}: UseMisionHitosTimelineOptions): UseMisionHitosTimelineResult {
  const debeCargar = Boolean(misionId && enabled);

  const [hitos, setHitos] = useState<MisionHitoTimelineItem[]>([]);
  const [cargando, setCargando] = useState<boolean>(debeCargar);
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | undefined>(undefined);
  const [conectado, setConectado] = useState<boolean>(false);

  const solicitudSeqRef = useRef<number>(0);
  const misionIdActualRef = useRef<string | null>(misionId);
  const fetchEnVueloRef = useRef<boolean>(false);
  const hitosEnVueloRef = useRef<MisionHitoTimelineItem[]>([]);
  const estuvoDesconectadoRef = useRef<boolean>(false);
  const onHitoRegistradoRef = useRef(onHitoRegistrado);

  useEffect(() => {
    onHitoRegistradoRef.current = onHitoRegistrado;
  }, [onHitoRegistrado]);

  useEffect(() => {
    misionIdActualRef.current = misionId;
    hitosEnVueloRef.current = [];
    return () => {
      solicitudSeqRef.current += 1;
    };
  }, [misionId]);

  const ejecutarCarga = useCallback(
    async (targetId: string, silencioso: boolean) => {
      const seq = ++solicitudSeqRef.current;
      fetchEnVueloRef.current = true;
      hitosEnVueloRef.current = hitosEnVueloRef.current.filter(
        (h) => h.misionId === targetId
      );

      if (!silencioso) {
        setCargando(true);
        setError(null);
        setCodigoError(undefined);
        setHitos((prev) => prev.filter((h) => h.misionId === targetId));
      }

      if (typeof obtenerHitosMision !== 'function') {
        if (seq === solicitudSeqRef.current && misionIdActualRef.current === targetId) {
          fetchEnVueloRef.current = false;
          setHitos([]);
          setCargando(false);
        }
        return;
      }

      const res = await obtenerHitosMision(targetId, userId);

      if (seq !== solicitudSeqRef.current || misionIdActualRef.current !== targetId) {
        return;
      }

      fetchEnVueloRef.current = false;

      if (res.exito) {
        const combinados = ordenarYDeduplicarHitos([
          ...res.data,
          ...hitosEnVueloRef.current.filter((h) => h.misionId === targetId),
        ]);
        hitosEnVueloRef.current = [];
        setHitos(combinados);
        setError(null);
        setCodigoError(undefined);
      } else if (!silencioso) {
        setHitos([]);
        setError(res.mensaje || 'No se pudo cargar la línea de tiempo de la misión.');
        setCodigoError(res.codigoError);
      }

      setCargando(false);
    },
    [userId]
  );

  useEffect(() => {
    if (!misionId || !enabled) {
      fetchEnVueloRef.current = false;
      hitosEnVueloRef.current = [];
      queueMicrotask(() => {
        setHitos([]);
        setCargando(false);
        setError(null);
        setCodigoError(undefined);
      });
      return;
    }

    let activo = true;
    const targetId = misionId;
    fetchEnVueloRef.current = true;

    queueMicrotask(() => {
      if (!activo || misionIdActualRef.current !== targetId) return;
      void ejecutarCarga(targetId, false);
    });

    return () => {
      activo = false;
    };
  }, [misionId, enabled, ejecutarCarga]);

  useEffect(() => {
    if (!misionId || !enabled) {
      queueMicrotask(() => setConectado(false));
      return;
    }

    let activo = true;
    const targetId = misionId;
    const salaMision = `mision:${targetId}`;
    const socket = getSocket();

    const desuscribirSalasCompartidas = suscribirSalasSocket(socket, [
      { sala: 'encargado' },
      { sala: 'sala:encargados' },
    ]);

    const unirSalaMisionConAck = () => {
      let respondido = false;
      const manejarAckSala = (ack?: { ok?: boolean; error?: string }) => {
        if (!activo || misionIdActualRef.current !== targetId) return;
        if (ack && ack.ok === false) {
          respondido = true;
          queueMicrotask(() => {
            if (activo && misionIdActualRef.current === targetId) {
              setConectado(false);
            }
          });
          return;
        }
        if (ack?.ok === true && !respondido) {
          respondido = true;
          queueMicrotask(() => {
            if (activo && misionIdActualRef.current === targetId) {
              setConectado(true);
            }
          });
        }
      };

      socket.emit('join', salaMision, manejarAckSala);
      socket.emit('unirse', salaMision, manejarAckSala);
    };

    const onConnect = () => {
      if (!activo) return;
      unirSalaMisionConAck();
      if (estuvoDesconectadoRef.current) {
        estuvoDesconectadoRef.current = false;
        void ejecutarCarga(targetId, true);
      }
    };

    const onConnectError = () => {
      if (!activo) return;
      setConectado(false);
    };

    const onDisconnect = () => {
      if (!activo) return;
      estuvoDesconectadoRef.current = true;
      setConectado(false);
    };

    if (!socket.connected && typeof socket.connect === 'function') {
      socket.connect();
    }

    if (socket.connected) {
      unirSalaMisionConAck();
    }

    const handleHitoRegistrado = (rawPayload: unknown) => {
      if (!activo || misionIdActualRef.current !== targetId) return;
      const hito = normalizarPayloadHitoRegistrado(rawPayload);
      if (!hito || hito.misionId !== targetId) return;

      if (fetchEnVueloRef.current) {
        hitosEnVueloRef.current = agregarHitoOrdenado(hitosEnVueloRef.current, hito);
      }

      setHitos((prev) =>
        agregarHitoOrdenado(
          prev.filter((item) => item.misionId === targetId),
          hito
        )
      );
      setError(null);
      onHitoRegistradoRef.current?.(hito);
    };

    socket.on('connect', onConnect);
    socket.on('connect_error', onConnectError);
    socket.on('disconnect', onDisconnect);
    socket.on('mision:hito_registrado', handleHitoRegistrado);

    return () => {
      activo = false;
      desuscribirSalasCompartidas();
      socket.off('connect', onConnect);
      socket.off('connect_error', onConnectError);
      socket.off('disconnect', onDisconnect);
      socket.off('mision:hito_registrado', handleHitoRegistrado);
      socket.emit('leave', salaMision);
      socket.emit('salir', salaMision);
    };
  }, [misionId, enabled, ejecutarCarga]);

  const recargar = useCallback(() => {
    if (!misionId || !enabled) return;
    void ejecutarCarga(misionId, false);
  }, [misionId, enabled, ejecutarCarga]);

  return {
    hitos,
    cargando,
    error,
    codigoError,
    conectado,
    recargar,
  };
}

