'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type {
  EventoAsistenciaSocialItem,
  FiltrosEventosAsistenciaSocialState,
  ListarEventosAsistenciaSocialResponse,
} from '@/types/asistenciaSocial';
import {
  obtenerEventosAsistenciaSocial,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import { normalizarDetallesEvaluacionSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type { Socket } from 'socket.io-client';

type EventoSocialSocketPayload = EventoAsistenciaSocialItem & {
  detalles_evaluacion?: unknown;
  evento?: EventoSocialSocketPayload;
  datos?: EventoSocialSocketPayload;
  data?: EventoSocialSocketPayload;
};

function extraerPayloadEventoSocial(raw: unknown): EventoSocialSocketPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const nested =
    obj.evento && typeof obj.evento === 'object'
      ? (obj.evento as EventoSocialSocketPayload)
      : obj.datos && typeof obj.datos === 'object'
        ? (obj.datos as EventoSocialSocketPayload)
        : obj.data && typeof obj.data === 'object'
          ? (obj.data as EventoSocialSocketPayload)
          : (obj as unknown as EventoSocialSocketPayload);
  return nested && typeof nested.id === 'string' && nested.id ? nested : null;
}

function normalizarEventoDesdeSocket(
  evento: EventoSocialSocketPayload
): EventoAsistenciaSocialItem {
  const { detalles_evaluacion, evento: _ev, datos: _dt, data: _da, ...resto } = evento;
  void _ev;
  void _dt;
  void _da;
  return {
    ...resto,
    detallesEvaluacion: normalizarDetallesEvaluacionSocial(
      evento.detallesEvaluacion ?? detalles_evaluacion
    ),
  };
}

function esVersionMasReciente(
  entrante: EventoAsistenciaSocialItem,
  existente?: EventoAsistenciaSocialItem | null
): boolean {
  if (!existente) return true;
  const entranteMs = Date.parse(entrante.actualizadoEn);
  const existenteMs = Date.parse(existente.actualizadoEn);
  if (Number.isNaN(entranteMs) || Number.isNaN(existenteMs)) return true;
  return entranteMs >= existenteMs;
}

function calcularTotalPaginas(total: number, limite: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, limite)));
}

export interface UseEventosAsistenciaSocialReturn {
  eventos: EventoAsistenciaSocialItem[];
  eventosConocidos: Record<string, EventoAsistenciaSocialItem>;
  meta: {
    total: number;
    pagina: number;
    limite: number;
    totalPaginas: number;
  };
  cargando: boolean;
  error: Error | null;
  statusCode: number | null;
  recargar: () => Promise<void>;
  agregarEventoLocalmente: (evento: EventoAsistenciaSocialItem) => void;
  actualizarEventoLocalmente: (eventoActualizado: EventoAsistenciaSocialItem) => void;
}

export function useEventosAsistenciaSocial(
  filtros: FiltrosEventosAsistenciaSocialState,
  userId?: string
): UseEventosAsistenciaSocialReturn {
  const [data, setData] = useState<ListarEventosAsistenciaSocialResponse | null>(null);
  const [eventosConocidos, setEventosConocidos] = useState<
    Record<string, EventoAsistenciaSocialItem>
  >({});
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);

  const dataRef = useRef<ListarEventosAsistenciaSocialResponse | null>(null);
  const eventosConocidosRef = useRef<Record<string, EventoAsistenciaSocialItem>>({});
  const abortControllerRef = useRef<AbortController | null>(null);
  const recargaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { pagina, limite, busqueda, cuadranteId, prioridad, estado, eventoAtpId, ordenarPor, orden } = filtros;

  const commitData = useCallback(
    (
      updater: (
        prev: ListarEventosAsistenciaSocialResponse | null
      ) => ListarEventosAsistenciaSocialResponse | null
    ) => {
      const prev = dataRef.current;
      const next = updater(prev);
      if (next === prev) return;
      dataRef.current = next;
      setData(next);
    },
    []
  );

  const registrarConocidos = useCallback(
    (eventos: EventoAsistenciaSocialItem[]) => {
      const prev = eventosConocidosRef.current;
      const next = { ...prev };
      let cambio = false;

      for (const evento of eventos) {
        if (esVersionMasReciente(evento, prev[evento.id])) {
          next[evento.id] = evento;
          cambio = true;
        }
      }

      if (cambio) {
        eventosConocidosRef.current = next;
        setEventosConocidos(next);
      }
    },
    []
  );

  const fetchData = useCallback(
    async (silent = false) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (!silent) {
        setCargando(true);
      }
      setError(null);
      if (!silent) {
        setStatusCode(null);
      }

      try {
        const response = await obtenerEventosAsistenciaSocial(
          { pagina, limite, busqueda, cuadranteId, prioridad, estado, eventoAtpId, ordenarPor, orden },
          userId
        );
        if (controller.signal.aborted) return;
        dataRef.current = response;
        setData(response);
        registrarConocidos(response.data);
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        if (err instanceof AsistenciaSocialServiceError) {
          setError(err);
          setStatusCode(err.statusCode || 500);
        } else if (err instanceof Error) {
          setError(err);
          setStatusCode(500);
        }
      } finally {
        if (abortControllerRef.current === controller) {
          setCargando(false);
        }
      }
    },
    [pagina, limite, busqueda, cuadranteId, prioridad, estado, eventoAtpId, ordenarPor, orden, userId, registrarConocidos]
  );

  const fetchDataRef = useRef(fetchData);

  const programarRecarga = useCallback(() => {
    if (recargaTimerRef.current !== null) return;
    recargaTimerRef.current = setTimeout(() => {
      recargaTimerRef.current = null;
      void fetchDataRef.current(true);
    }, 0);
  }, []);

  useEffect(() => {
    let activo = true;

    const timer = setTimeout(() => {
      if (activo) {
        void fetchDataRef.current();
      }
    }, 0);

    return () => {
      activo = false;
      clearTimeout(timer);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (recargaTimerRef.current !== null) {
        clearTimeout(recargaTimerRef.current);
        recargaTimerRef.current = null;
      }
    };
  }, [fetchData]);

  /**
   * Sincroniza un evento creado/actualizado recibido por Socket.io o por una
   * mutación local. Aplica la verdad local cuando es determinista y difiere al
   * servidor cuando la paginación o filtros complejos pueden alterar el total.
   */
  const actualizarEventoLocalmente = useCallback(
    (eventoActualizado: EventoAsistenciaSocialItem) => {
      const payloadSocket = eventoActualizado as EventoSocialSocketPayload;
      const traeDetallesEnPayload =
        payloadSocket.detallesEvaluacion !== undefined ||
        payloadSocket.detalles_evaluacion !== undefined;
      const normalizado = normalizarEventoDesdeSocket(payloadSocket);

      const previoConocido =
        eventosConocidosRef.current[normalizado.id] ??
        dataRef.current?.data.find((e) => e.id === normalizado.id) ??
        null;

      if (!esVersionMasReciente(normalizado, previoConocido)) {
        return;
      }

      const fusionado: EventoAsistenciaSocialItem = {
        ...(previoConocido ?? {}),
        ...normalizado,
        detallesEvaluacion: traeDetallesEnPayload
          ? normalizado.detallesEvaluacion
          : previoConocido?.detallesEvaluacion ?? null,
      };

      // El mapa de conocidos actualiza también el detalle abierto aunque la
      // fila deje de pertenecer a la página/filtro actual.
      registrarConocidos([fusionado]);

      const prev = dataRef.current;
      if (!prev) {
        programarRecarga();
        return;
      }

      const existeEnPagina = prev.data.some(
        (e) => e.id === fusionado.id || e.codigo === fusionado.codigo
      );
      const coincideEstado = !estado || fusionado.estado === estado;
      const filtrosComplejos =
        Boolean(busqueda) ||
        Boolean(cuadranteId) ||
        Boolean(prioridad) ||
        Boolean(eventoAtpId);

      if (existeEnPagina) {
        if (!coincideEstado) {
          const restantes = prev.data.filter(
            (e) => e.id !== fusionado.id && e.codigo !== fusionado.codigo
          );
          const total = Math.max(0, prev.total - 1);
          const limitePagina = prev.limite || limite || 10;
          commitData(() => ({
            ...prev,
            data: restantes,
            total,
            totalPaginas: calcularTotalPaginas(total, limitePagina),
          }));

          if (pagina > 1 || filtrosComplejos) {
            programarRecarga();
          }
          return;
        }

        commitData(() => ({
          ...prev,
          data: prev.data.map((e) =>
            e.id === fusionado.id || e.codigo === fusionado.codigo ? fusionado : e
          ),
        }));
        return;
      }

      if (!coincideEstado) {
        return;
      }

      if (pagina === 1 && !filtrosComplejos) {
        const limitePagina = prev.limite || limite || 10;
        const total = prev.total + 1;
        commitData(() => ({
          ...prev,
          data: [fusionado, ...prev.data].slice(0, limitePagina),
          total,
          totalPaginas: calcularTotalPaginas(total, limitePagina),
        }));
        return;
      }

      programarRecarga();
    },
    [
      estado,
      pagina,
      limite,
      busqueda,
      cuadranteId,
      prioridad,
      eventoAtpId,
      commitData,
      registrarConocidos,
      programarRecarga,
    ]
  );

  const agregarEventoLocalmente = useCallback(
    (nuevoEvento: EventoAsistenciaSocialItem) => {
      actualizarEventoLocalmente(nuevoEvento);
    },
    [actualizarEventoLocalmente]
  );

  const agregarEventoRef = useRef(agregarEventoLocalmente);
  const actualizarEventoRef = useRef(actualizarEventoLocalmente);

  useEffect(() => {
    fetchDataRef.current = fetchData;
    agregarEventoRef.current = agregarEventoLocalmente;
    actualizarEventoRef.current = actualizarEventoLocalmente;
  }, [fetchData, agregarEventoLocalmente, actualizarEventoLocalmente]);

  // Suscripción reactiva en tiempo real vía WebSockets (Socket.io)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let socketInstance: Socket | null = null;
    try {
      socketInstance = getSocket();
    } catch {
      return;
    }

    if (!socketInstance || typeof socketInstance.on !== 'function') return;

    if (!socketInstance.connected && typeof socketInstance.connect === 'function') {
      socketInstance.connect();
    }

    const desuscribirSalas =
      typeof socketInstance.emit === 'function'
        ? suscribirSalasSocket(socketInstance, [
            { sala: 'encargado', eventosJoin: ['join'], eventosLeave: ['leave'] },
            { sala: 'sala:encargados', eventosJoin: ['unirse'], eventosLeave: ['salir'] },
            {
              sala: 'asistente_social',
              eventosJoin: ['join', 'unirse'],
              eventosLeave: ['leave', 'salir'],
            },
            { sala: 'centro_mando', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
          ])
        : () => {};

    const handleAsistenciaSocialCreada = (payload: unknown) => {
      const evento = extraerPayloadEventoSocial(payload);
      if (evento) {
        agregarEventoRef.current(evento);
      } else {
        void fetchDataRef.current(true);
      }
    };

    const handleAsistenciaSocialActualizada = (payload: unknown) => {
      const evento = extraerPayloadEventoSocial(payload);
      if (evento) {
        actualizarEventoRef.current(evento);
      } else {
        void fetchDataRef.current(true);
      }
    };

    const handleEventoAtpVinculado = () => {
      void fetchDataRef.current(true);
    };

    socketInstance.on('asistencia_social:creada', handleAsistenciaSocialCreada);
    socketInstance.on('asistencia_social:actualizada', handleAsistenciaSocialActualizada);
    socketInstance.on('evento_atp:vinculado', handleEventoAtpVinculado);

    return () => {
      socketInstance?.off('asistencia_social:creada', handleAsistenciaSocialCreada);
      socketInstance?.off('asistencia_social:actualizada', handleAsistenciaSocialActualizada);
      socketInstance?.off('evento_atp:vinculado', handleEventoAtpVinculado);
      desuscribirSalas();
    };
  }, []);

  return {
    eventos: data?.data ?? [],
    eventosConocidos,
    meta: {
      total: data?.total ?? 0,
      pagina: data?.pagina ?? filtros.pagina,
      limite: data?.limite ?? filtros.limite,
      totalPaginas: data?.totalPaginas ?? 1,
    },
    cargando,
    error,
    statusCode,
    recargar: () => fetchData(false),
    agregarEventoLocalmente,
    actualizarEventoLocalmente,
  };
}
