'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import { esPosicionUnidadValida } from '@/services/geolocalizacionService';
import {
  mapaIntegralService,
  type ResultadoCapaMapa,
} from '@/services/mapaIntegralService';
import {
  DELEGACIONES_VALDIVIA_DEFAULT,
  type DelegacionOpcion,
} from '@/types/incidentesKpis';
import {
  construirClaveUnidadTelemetria,
  type EstadoConexionTelemetria,
  type PosicionUnidadActivaDTO,
  type TelemetriaInactivaDTO,
} from '@/types/telemetria';
import type {
  CapaMapaIntegralId,
  DelegacionLimiteItem,
  ErroresPorCapa,
  IncidenteMapaItem,
  PuntoCriticoMapaItem,
  RecursoMapaItem,
  TruncamientoPorCapa,
} from '@/types/mapaIntegral';

const DEBOUNCE_SOCKET_MS = 350;

function obtenerMarcaTemporalMs(pos: Pick<PosicionUnidadActivaDTO, 'timestamp' | 'recibidoEn'>): number {
  const tsMs = Date.parse(pos.timestamp);
  if (!Number.isNaN(tsMs)) return tsMs;
  const recMs = Date.parse(pos.recibidoEn);
  return Number.isNaN(recMs) ? 0 : recMs;
}

function esErrorAutenticacionSocket(mensaje?: string | null): boolean {
  if (!mensaje) return false;
  const lower = mensaje.toLowerCase();
  return (
    lower.includes('auth') ||
    lower.includes('autentic') ||
    lower.includes('token') ||
    lower.includes('jwt') ||
    lower.includes('permiso') ||
    lower.includes('forbidden') ||
    lower.includes('unauthorized') ||
    lower.includes('401') ||
    lower.includes('403') ||
    lower.includes('autoriz')
  );
}

export interface UseMapaIntegralSupervisorOptions {
  /** Debe ser true solo cuando el usuario cuenta con el permiso `geolocalizacion:mapa:leer`. */
  enabled?: boolean;
  /** Filtro opcional por UUID de Delegación Municipal aplicado a las 5 capas. */
  delegacionId?: string;
}

export interface UseMapaIntegralSupervisorResult {
  incidentes: IncidenteMapaItem[];
  puntosCriticos: PuntoCriticoMapaItem[];
  recursos: RecursoMapaItem[];
  unidadesTerreno: PosicionUnidadActivaDTO[];
  limitesDelegaciones: DelegacionLimiteItem[];
  delegacionesCatalogo: DelegacionOpcion[];
  cargandoInicial: boolean;
  recargando: boolean;
  esForbidden: boolean;
  erroresPorCapa: ErroresPorCapa;
  truncadoPorCapa: TruncamientoPorCapa;
  estadoConexion: EstadoConexionTelemetria;
  ultimaActualizacion: string | null;
  refrescarTodo: () => Promise<void>;
}

/**
 * Orquestador de datos cartográficos y tiempo real para la vista integral de solo lectura (HU-49).
 * - Hidrata en paralelo las 5 capas REST desde `mapaIntegralService`.
 * - Suscribe por Socket.io (JWT en handshake) a las salas `'mapa'` y `'supervisor'`.
 * - Aplica actualizaciones incrementales en `telemetria:posicion` y refrescos con debounce por capa.
 */
export function useMapaIntegralSupervisor({
  enabled = true,
  delegacionId,
}: UseMapaIntegralSupervisorOptions = {}): UseMapaIntegralSupervisorResult {
  const [incidentes, setIncidentes] = useState<IncidenteMapaItem[]>([]);
  const [puntosCriticos, setPuntosCriticos] = useState<PuntoCriticoMapaItem[]>([]);
  const [recursos, setRecursos] = useState<RecursoMapaItem[]>([]);
  const [unidadesTerreno, setUnidadesTerreno] = useState<PosicionUnidadActivaDTO[]>([]);
  const [limitesDelegaciones, setLimitesDelegaciones] = useState<DelegacionLimiteItem[]>([]);
  const [delegacionesCatalogo, setDelegacionesCatalogo] = useState<DelegacionOpcion[]>(
    DELEGACIONES_VALDIVIA_DEFAULT
  );

  const [cargandoInicial, setCargandoInicial] = useState<boolean>(enabled);
  const [recargando, setRecargando] = useState<boolean>(false);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);
  const [erroresPorCapa, setErroresPorCapa] = useState<ErroresPorCapa>({});
  const [truncadoPorCapa, setTruncadoPorCapa] = useState<TruncamientoPorCapa>({});
  const [estadoConexion, setEstadoConexion] = useState<EstadoConexionTelemetria>(
    enabled ? 'conectando' : 'sin_permiso'
  );
  const [ultimaActualizacion, setUltimaActualizacion] = useState<string | null>(null);

  const activoRef = useRef<boolean>(true);
  const sinPermisoSocketRef = useRef<boolean>(!enabled);
  const huboDesconexionRef = useRef<boolean>(false);
  const abortAllRef = useRef<AbortController | null>(null);
  const debounceTimersRef = useRef<Map<CapaMapaIntegralId, ReturnType<typeof setTimeout>>>(new Map());
  const cargaInicialCompletadaRef = useRef<boolean>(false);

  const delegacionQuery = delegacionId?.trim() ? delegacionId.trim() : undefined;

  const aplicarResultadoCapa = useCallback(
    <T,>(
      capaId: CapaMapaIntegralId,
      resultado: ResultadoCapaMapa<T>,
      setter: React.Dispatch<React.SetStateAction<T[]>>
    ) => {
      if (!activoRef.current || resultado.cancelado) return;

      if (resultado.exito) {
        setter(resultado.data);
        setErroresPorCapa((prev) => {
          if (!(capaId in prev)) return prev;
          const next = { ...prev };
          delete next[capaId];
          return next;
        });
        setTruncadoPorCapa((prev) => {
          if (resultado.meta?.truncado) {
            return { ...prev, [capaId]: resultado.meta };
          }
          if (!(capaId in prev)) return prev;
          const next = { ...prev };
          delete next[capaId];
          return next;
        });
        return;
      }

      if (resultado.esForbidden) {
        setErroresPorCapa((prev) => ({ ...prev, [capaId]: resultado.mensaje }));
      } else {
        setErroresPorCapa((prev) => ({ ...prev, [capaId]: resultado.mensaje }));
      }
    },
    []
  );

  const cargarCapaIndividual = useCallback(
    async (capaId: CapaMapaIntegralId, signal?: AbortSignal) => {
      if (!enabled) return;
      const filtroBase = delegacionQuery ? { delegacionId: delegacionQuery } : {};

      switch (capaId) {
        case 'incidentes': {
          const res = await mapaIntegralService.listarIncidentesMapa(filtroBase, signal);
          aplicarResultadoCapa('incidentes', res, setIncidentes);
          break;
        }
        case 'puntosCriticos': {
          const res = await mapaIntegralService.listarPuntosCriticosMapa(filtroBase, signal);
          aplicarResultadoCapa('puntosCriticos', res, setPuntosCriticos);
          break;
        }
        case 'recursos': {
          const res = await mapaIntegralService.listarRecursosMapa(filtroBase, signal);
          aplicarResultadoCapa('recursos', res, setRecursos);
          break;
        }
        case 'unidadesTerreno': {
          const res = await mapaIntegralService.listarUnidadesEnTerrenoMapa(filtroBase, signal);
          aplicarResultadoCapa('unidadesTerreno', res, setUnidadesTerreno);
          break;
        }
        case 'delegaciones': {
          const res = await mapaIntegralService.listarLimitesDelegaciones(filtroBase, signal);
          aplicarResultadoCapa('delegaciones', res, setLimitesDelegaciones);
          if (res.exito && !delegacionQuery && res.data.length > 0) {
            setDelegacionesCatalogo(
              res.data.map((d) => ({ id: d.id, codigo: d.codigo, nombre: d.nombre }))
            );
          }
          break;
        }
      }
    },
    [enabled, delegacionQuery, aplicarResultadoCapa]
  );

  const cargarTodasLasCapas = useCallback(
    async (esInicial = false) => {
      if (!enabled) {
        setCargandoInicial(false);
        setRecargando(false);
        return;
      }

      if (abortAllRef.current) {
        abortAllRef.current.abort();
      }
      const controller = new AbortController();
      abortAllRef.current = controller;

      if (esInicial && !cargaInicialCompletadaRef.current) {
        setCargandoInicial(true);
      } else {
        setRecargando(true);
      }

      const filtroBase = delegacionQuery ? { delegacionId: delegacionQuery } : {};

      const [resInc, resPc, resRec, resUni, resDel] = await Promise.all([
        mapaIntegralService.listarIncidentesMapa(filtroBase, controller.signal),
        mapaIntegralService.listarPuntosCriticosMapa(filtroBase, controller.signal),
        mapaIntegralService.listarRecursosMapa(filtroBase, controller.signal),
        mapaIntegralService.listarUnidadesEnTerrenoMapa(filtroBase, controller.signal),
        mapaIntegralService.listarLimitesDelegaciones(filtroBase, controller.signal),
      ]);

      if (!activoRef.current || controller.signal.aborted) {
        return;
      }

      const todosCancelados =
        resInc.cancelado &&
        resPc.cancelado &&
        resRec.cancelado &&
        resUni.cancelado &&
        resDel.cancelado;
      if (todosCancelados) return;

      const resultados = [resInc, resPc, resRec, resUni, resDel];
      const huboAlgunExito = resultados.some((r) => r.exito);
      const todosForbidden =
        !huboAlgunExito &&
        resultados.every((r) => r.esForbidden || r.cancelado) &&
        resultados.some((r) => r.esForbidden);

      setEsForbidden(todosForbidden);

      aplicarResultadoCapa('incidentes', resInc, setIncidentes);
      aplicarResultadoCapa('puntosCriticos', resPc, setPuntosCriticos);
      aplicarResultadoCapa('recursos', resRec, setRecursos);
      aplicarResultadoCapa('unidadesTerreno', resUni, setUnidadesTerreno);
      aplicarResultadoCapa('delegaciones', resDel, setLimitesDelegaciones);

      if (resDel.exito && !delegacionQuery && resDel.data.length > 0) {
        setDelegacionesCatalogo(
          resDel.data.map((d) => ({ id: d.id, codigo: d.codigo, nombre: d.nombre }))
        );
      }

      if (huboAlgunExito) {
        setUltimaActualizacion(new Date().toISOString());
      }

      cargaInicialCompletadaRef.current = true;
      setCargandoInicial(false);
      setRecargando(false);
    },
    [enabled, delegacionQuery, aplicarResultadoCapa]
  );

  const programarRefrescoCapa = useCallback(
    (capas: CapaMapaIntegralId[]) => {
      for (const capa of capas) {
        const timerPrevio = debounceTimersRef.current.get(capa);
        if (timerPrevio) {
          clearTimeout(timerPrevio);
        }
        const timer = setTimeout(() => {
          debounceTimersRef.current.delete(capa);
          if (!activoRef.current || !enabled) return;
          void cargarCapaIndividual(capa).then(() => {
            if (activoRef.current) {
              setUltimaActualizacion(new Date().toISOString());
            }
          });
        }, DEBOUNCE_SOCKET_MS);
        debounceTimersRef.current.set(capa, timer);
      }
    },
    [enabled, cargarCapaIndividual]
  );

  // Hidratación inicial y ante cambio de delegación
  useEffect(() => {
    activoRef.current = true;

    if (!enabled) {
      queueMicrotask(() => {
        if (!activoRef.current) return;
        setCargandoInicial(false);
        setRecargando(false);
        setEstadoConexion('sin_permiso');
      });
      return () => {
        activoRef.current = false;
      };
    }

    queueMicrotask(() => {
      if (!activoRef.current) return;
      void cargarTodasLasCapas(true);
    });

    const timersMap = debounceTimersRef.current;

    return () => {
      activoRef.current = false;
      if (abortAllRef.current) {
        abortAllRef.current.abort();
        abortAllRef.current = null;
      }
      for (const timer of timersMap.values()) {
        clearTimeout(timer);
      }
      timersMap.clear();
    };
  }, [enabled, cargarTodasLasCapas]);

  // Suscripción en tiempo real a salas 'mapa' y 'supervisor'
  useEffect(() => {
    if (!enabled) {
      sinPermisoSocketRef.current = true;
      return;
    }

    let montado = true;
    sinPermisoSocketRef.current = false;
    huboDesconexionRef.current = false;

    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    const manejarAckMapa = (ack?: { ok?: boolean; error?: string }) => {
      if (!montado) return;
      if (ack && ack.ok === false) {
        if (esErrorAutenticacionSocket(ack.error)) {
          sinPermisoSocketRef.current = true;
          setEstadoConexion('sin_permiso');
        } else {
          setEstadoConexion('reconectando');
        }
        return;
      }
      if (!sinPermisoSocketRef.current) {
        setEstadoConexion('en_vivo');
      }
    };

    const desuscribirSalas = suscribirSalasSocket(socket, [
      {
        sala: 'mapa',
        eventosJoin: ['join'],
        eventosLeave: ['leave'],
        onJoinAck: manejarAckMapa,
      },
      {
        sala: 'supervisor',
        eventosJoin: ['join'],
        eventosLeave: ['leave'],
      },
    ]);

    const onConnect = () => {
      if (!montado || sinPermisoSocketRef.current) return;
      setEstadoConexion('en_vivo');
      if (huboDesconexionRef.current) {
        huboDesconexionRef.current = false;
        void cargarTodasLasCapas(false);
      }
    };

    const onDisconnect = () => {
      if (!montado) return;
      huboDesconexionRef.current = true;
      if (!sinPermisoSocketRef.current) {
        setEstadoConexion('reconectando');
      }
    };

    const onConnectError = (err?: unknown) => {
      if (!montado) return;
      const msg =
        err instanceof Error ? err.message : typeof err === 'string' ? err : '';
      if (esErrorAutenticacionSocket(msg)) {
        sinPermisoSocketRef.current = true;
        setEstadoConexion('sin_permiso');
        return;
      }
      huboDesconexionRef.current = true;
      if (!sinPermisoSocketRef.current) {
        setEstadoConexion('reconectando');
      }
    };

    const onTelemetriaPosicion = (payload: unknown) => {
      if (!montado || sinPermisoSocketRef.current) return;
      if (!esPosicionUnidadValida(payload)) return;

      const claveEntrante = construirClaveUnidadTelemetria(payload.tipoUnidad, payload.unidadId);
      const entranteTsMs = obtenerMarcaTemporalMs(payload);

      setEstadoConexion('en_vivo');
      setUltimaActualizacion(new Date().toISOString());

      let requiereHidratarMetadatos = false;
      setUnidadesTerreno((prev) => {
        const idx = prev.findIndex(
          (u) => construirClaveUnidadTelemetria(u.tipoUnidad, u.unidadId) === claveEntrante
        );

        if (idx === -1) {
          if (delegacionQuery) {
            // Si hay filtro de delegación activo, verificar contra el backend antes de agregar
            if (payload.delegacion?.id && payload.delegacion.id !== delegacionQuery) {
              return prev;
            }
            if (!payload.delegacion?.id) {
              requiereHidratarMetadatos = true;
              return prev;
            }
          } else {
            requiereHidratarMetadatos = true;
          }

          return [
            ...prev,
            {
              ...payload,
              senalActiva: true,
            },
          ];
        }

        const actual = prev[idx];
        if (entranteTsMs < obtenerMarcaTemporalMs(actual)) {
          return prev;
        }

        const next = [...prev];
        next[idx] = {
          ...actual,
          ...payload,
          senalActiva: true,
          codigo: payload.codigo ?? actual.codigo,
          nombre: payload.nombre ?? actual.nombre,
          estado: payload.estado ?? actual.estado,
          delegacion: payload.delegacion ?? actual.delegacion,
          misionActiva: payload.misionActiva ?? actual.misionActiva,
        };
        return next;
      });

      if (requiereHidratarMetadatos) {
        programarRefrescoCapa(['unidadesTerreno']);
      }
    };

    const onTelemetriaInactiva = (payload: unknown) => {
      if (!montado || !payload || typeof payload !== 'object') return;
      const candidate = payload as Partial<TelemetriaInactivaDTO>;
      if (
        typeof candidate.unidadId !== 'string' ||
        (candidate.tipoUnidad !== 'PATRULLA' && candidate.tipoUnidad !== 'CUADRILLA')
      ) {
        return;
      }

      const claveTarget = construirClaveUnidadTelemetria(
        candidate.tipoUnidad,
        candidate.unidadId
      );

      setUnidadesTerreno((prev) =>
        prev.map((u) =>
          construirClaveUnidadTelemetria(u.tipoUnidad, u.unidadId) === claveTarget
            ? {
                ...u,
                senalActiva: false,
                rumbo: null,
                precision: null,
                velocidad: null,
              }
            : u
        )
      );

      // Consultar estado persistido/operativo real en backend (retira si pasó a DISPONIBLE)
      programarRefrescoCapa(['unidadesTerreno']);
    };

    const onIncidenteActualizado = () => programarRefrescoCapa(['incidentes']);
    const onMisionCambio = () => programarRefrescoCapa(['incidentes', 'unidadesTerreno']);
    const onPuntoCriticoCambio = () => programarRefrescoCapa(['puntosCriticos']);
    const onRecursoCambio = () => programarRefrescoCapa(['recursos']);
    const onUnidadCambio = () => programarRefrescoCapa(['unidadesTerreno']);
    const onCuadrillaActualizada = () => programarRefrescoCapa(['unidadesTerreno', 'recursos']);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    socket.on('telemetria:posicion', onTelemetriaPosicion);
    socket.on('telemetria:inactiva', onTelemetriaInactiva);

    socket.on('incidente:actualizado', onIncidenteActualizado);
    socket.on('mision:asignada', onMisionCambio);
    socket.on('mision:actualizada', onMisionCambio);

    socket.on('punto_critico:creado', onPuntoCriticoCambio);
    socket.on('punto_critico:actualizado', onPuntoCriticoCambio);
    socket.on('punto_critico:eliminado', onPuntoCriticoCambio);
    socket.on('prevencion:creada', onPuntoCriticoCambio);
    socket.on('recuperacion:creada', onPuntoCriticoCambio);
    socket.on('recuperacion:actualizada', onPuntoCriticoCambio);
    socket.on('evento_atp:creado', onPuntoCriticoCambio);

    socket.on('recurso:eliminado', onRecursoCambio);
    socket.on('recurso:actualizado', onRecursoCambio);

    socket.on('patrulla:creada', onUnidadCambio);
    socket.on('patrulla:actualizada', onUnidadCambio);
    socket.on('patrulla:liberada', onUnidadCambio);
    socket.on('patrulla:desactivada', onUnidadCambio);
    socket.on('cuadrilla:actualizada', onCuadrillaActualizada);

    return () => {
      montado = false;
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);

      socket.off('telemetria:posicion', onTelemetriaPosicion);
      socket.off('telemetria:inactiva', onTelemetriaInactiva);

      socket.off('incidente:actualizado', onIncidenteActualizado);
      socket.off('mision:asignada', onMisionCambio);
      socket.off('mision:actualizada', onMisionCambio);

      socket.off('punto_critico:creado', onPuntoCriticoCambio);
      socket.off('punto_critico:actualizado', onPuntoCriticoCambio);
      socket.off('punto_critico:eliminado', onPuntoCriticoCambio);
      socket.off('prevencion:creada', onPuntoCriticoCambio);
      socket.off('recuperacion:creada', onPuntoCriticoCambio);
      socket.off('recuperacion:actualizada', onPuntoCriticoCambio);
      socket.off('evento_atp:creado', onPuntoCriticoCambio);

      socket.off('recurso:eliminado', onRecursoCambio);
      socket.off('recurso:actualizado', onRecursoCambio);

      socket.off('patrulla:creada', onUnidadCambio);
      socket.off('patrulla:actualizada', onUnidadCambio);
      socket.off('patrulla:liberada', onUnidadCambio);
      socket.off('patrulla:desactivada', onUnidadCambio);
      socket.off('cuadrilla:actualizada', onCuadrillaActualizada);

      desuscribirSalas();
    };
  }, [enabled, delegacionQuery, cargarTodasLasCapas, programarRefrescoCapa]);

  const refrescarTodo = useCallback(async () => {
    await cargarTodasLasCapas(false);
  }, [cargarTodasLasCapas]);

  return {
    incidentes,
    puntosCriticos,
    recursos,
    unidadesTerreno,
    limitesDelegaciones,
    delegacionesCatalogo,
    cargandoInicial,
    recargando,
    esForbidden,
    erroresPorCapa,
    truncadoPorCapa,
    estadoConexion,
    ultimaActualizacion,
    refrescarTodo,
  };
}
