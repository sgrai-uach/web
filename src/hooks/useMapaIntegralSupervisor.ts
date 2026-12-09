'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  ListarIncidentesMapaQuery,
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
  /** Filtro opcional de estado de incidentes activos (H51). */
  estado?: string;
  /** Inicio inclusivo del rango de fechas para incidentes en mapa (YYYY-MM-DD, H51). */
  fechaDesde?: string;
  /** Fin inclusivo del rango de fechas para incidentes en mapa (YYYY-MM-DD, H51). */
  fechaHasta?: string;
  /** Filtro opcional de Evento ATP para incidentes en mapa (UUID, H51). */
  eventoAtpId?: string;
  /** Búsqueda textual libre para incidentes en mapa (H51). */
  busqueda?: string;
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
  estado,
  fechaDesde,
  fechaHasta,
  eventoAtpId,
  busqueda,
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
  const abortCapaRef = useRef<Map<CapaMapaIntegralId, AbortController>>(new Map());
  const debounceTimersRef = useRef<Map<CapaMapaIntegralId, ReturnType<typeof setTimeout>>>(new Map());
  const inactivasRecientesRef = useRef<Map<string, number>>(new Map());
  const abandonarSalasRef = useRef<(() => void) | null>(null);
  const cargaInicialCompletadaRef = useRef<boolean>(false);

  const delegacionQuery = delegacionId?.trim() ? delegacionId.trim() : undefined;
  const estadoQuery = estado?.trim() ? estado.trim() : undefined;
  const fechaDesdeQuery = fechaDesde?.trim() ? fechaDesde.trim() : undefined;
  const fechaHastaQuery = fechaHasta?.trim() ? fechaHasta.trim() : undefined;
  const eventoAtpQuery = eventoAtpId?.trim() ? eventoAtpId.trim() : undefined;
  const busquedaQuery = busqueda?.trim() ? busqueda.trim() : undefined;

  const filtroIncidentes = useMemo<ListarIncidentesMapaQuery>(() => {
    const query: ListarIncidentesMapaQuery = {};
    if (delegacionQuery) query.delegacionId = delegacionQuery;
    if (estadoQuery) query.estado = estadoQuery as ListarIncidentesMapaQuery['estado'];
    if (fechaDesdeQuery) query.fechaDesde = fechaDesdeQuery;
    if (fechaHastaQuery) query.fechaHasta = fechaHastaQuery;
    if (eventoAtpQuery) query.eventoAtpId = eventoAtpQuery;
    if (busquedaQuery) query.busqueda = busquedaQuery;
    return query;
  }, [
    delegacionQuery,
    estadoQuery,
    fechaDesdeQuery,
    fechaHastaQuery,
    eventoAtpQuery,
    busquedaQuery,
  ]);

  const claveSoloIncidentes = useMemo(
    () =>
      JSON.stringify({
        estado: estadoQuery ?? '',
        fechaDesde: fechaDesdeQuery ?? '',
        fechaHasta: fechaHastaQuery ?? '',
        eventoAtpId: eventoAtpQuery ?? '',
        busqueda: busquedaQuery ?? '',
      }),
    [estadoQuery, fechaDesdeQuery, fechaHastaQuery, eventoAtpQuery, busquedaQuery]
  );

  const claveFiltrosIncidentes = useMemo(
    () =>
      JSON.stringify({
        delegacionId: delegacionQuery ?? '',
        estado: estadoQuery ?? '',
        fechaDesde: fechaDesdeQuery ?? '',
        fechaHasta: fechaHastaQuery ?? '',
        eventoAtpId: eventoAtpQuery ?? '',
        busqueda: busquedaQuery ?? '',
      }),
    [
      delegacionQuery,
      estadoQuery,
      fechaDesdeQuery,
      fechaHastaQuery,
      eventoAtpQuery,
      busquedaQuery,
    ]
  );

  const delegacionActivaRef = useRef<string | undefined>(delegacionQuery);
  const filtroIncidentesRef = useRef<ListarIncidentesMapaQuery>(filtroIncidentes);
  const claveFiltrosIncidentesRef = useRef<string>(claveFiltrosIncidentes);
  const claveSoloIncidentesRef = useRef<string>(claveSoloIncidentes);
  const ultimoFiltroSoloIncidentesRef = useRef<string>(claveSoloIncidentes);

  useEffect(() => {
    delegacionActivaRef.current = delegacionQuery;
    filtroIncidentesRef.current = filtroIncidentes;
    claveFiltrosIncidentesRef.current = claveFiltrosIncidentes;
    claveSoloIncidentesRef.current = claveSoloIncidentes;
  }, [delegacionQuery, filtroIncidentes, claveFiltrosIncidentes, claveSoloIncidentes]);

  const abortarConsultasCapas = useCallback(() => {
    for (const controller of abortCapaRef.current.values()) {
      controller.abort();
    }
    abortCapaRef.current.clear();
  }, []);

  const limpiarTimersDebounce = useCallback(() => {
    for (const timer of debounceTimersRef.current.values()) {
      clearTimeout(timer);
    }
    debounceTimersRef.current.clear();
  }, []);

  const revocarSuscripcionPorSinPermiso = useCallback(
    (marcarForbidden: boolean) => {
      sinPermisoSocketRef.current = true;
      setEstadoConexion('sin_permiso');
      if (marcarForbidden) {
        setEsForbidden(true);
      }
      if (abortAllRef.current) {
        abortAllRef.current.abort();
        abortAllRef.current = null;
      }
      abortarConsultasCapas();
      limpiarTimersDebounce();
      setIncidentes([]);
      setPuntosCriticos([]);
      setRecursos([]);
      setUnidadesTerreno([]);
      setLimitesDelegaciones([]);
      setTruncadoPorCapa({});
      abandonarSalasRef.current?.();
      abandonarSalasRef.current = null;
    },
    [abortarConsultasCapas, limpiarTimersDebounce]
  );

  const aplicarResultadoCapa = useCallback(
    <T,>(
      capaId: CapaMapaIntegralId,
      resultado: ResultadoCapaMapa<T>,
      setter: React.Dispatch<React.SetStateAction<T[]>>,
      inicioConsultaMs?: number
    ) => {
      if (!activoRef.current || resultado.cancelado) return;

      if (resultado.exito) {
        let datosFinales = resultado.data;

        // Proteger contra snapshots REST previos a un evento telemetria:inactiva reciente
        if (capaId === 'unidadesTerreno' && inicioConsultaMs !== undefined) {
          const ahoraMs = Date.now();
          for (const [clave, inactivaMs] of Array.from(inactivasRecientesRef.current.entries())) {
            if (ahoraMs - inactivaMs > 300_000) {
              inactivasRecientesRef.current.delete(clave);
            }
          }

          datosFinales = (resultado.data as unknown as PosicionUnidadActivaDTO[]).map((pos) => {
            const clave = construirClaveUnidadTelemetria(pos.tipoUnidad, pos.unidadId);
            const inactivaMs = inactivasRecientesRef.current.get(clave);
            const posRecibidoMs = Date.parse(pos.recibidoEn || pos.timestamp);
            if (
              inactivaMs !== undefined &&
              pos.senalActiva !== false &&
              (inactivaMs >= inicioConsultaMs ||
                (!Number.isNaN(posRecibidoMs) && posRecibidoMs <= inactivaMs))
            ) {
              return {
                ...pos,
                senalActiva: false,
                rumbo: null,
                precision: null,
                velocidad: null,
              };
            }
            return pos;
          }) as unknown as T[];
        }

        setter(datosFinales);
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

      setErroresPorCapa((prev) => ({ ...prev, [capaId]: resultado.mensaje }));
    },
    []
  );

  const cargarCapaIndividual = useCallback(
    async (
      capaId: CapaMapaIntegralId,
      filtroIncidentesOverride?: ListarIncidentesMapaQuery
    ) => {
      if (!enabled || sinPermisoSocketRef.current) return;

      const controllerPrevio = abortCapaRef.current.get(capaId);
      if (controllerPrevio) {
        controllerPrevio.abort();
      }
      const controller = new AbortController();
      abortCapaRef.current.set(capaId, controller);

      const delegacionEnCurso = delegacionQuery;
      const filtroBase = delegacionEnCurso ? { delegacionId: delegacionEnCurso } : {};
      const filtroIncEnCurso = filtroIncidentesOverride ?? filtroIncidentesRef.current;
      const claveIncEnCurso = JSON.stringify({
        delegacionId: filtroIncEnCurso.delegacionId ?? '',
        estado: filtroIncEnCurso.estado ?? '',
        fechaDesde: filtroIncEnCurso.fechaDesde ?? '',
        fechaHasta: filtroIncEnCurso.fechaHasta ?? '',
        eventoAtpId: filtroIncEnCurso.eventoAtpId ?? '',
        busqueda: filtroIncEnCurso.busqueda ?? '',
      });
      const inicioConsultaMs = Date.now();

      let res: ResultadoCapaMapa<unknown>;
      switch (capaId) {
        case 'incidentes': {
          const r = await mapaIntegralService.listarIncidentesMapa(
            filtroIncEnCurso,
            controller.signal
          );
          res = r;
          if (
            !activoRef.current ||
            controller.signal.aborted ||
            claveFiltrosIncidentesRef.current !== claveIncEnCurso
          ) {
            return;
          }
          aplicarResultadoCapa('incidentes', r, setIncidentes, inicioConsultaMs);
          break;
        }
        case 'puntosCriticos': {
          const r = await mapaIntegralService.listarPuntosCriticosMapa(
            filtroBase,
            controller.signal
          );
          res = r;
          if (
            !activoRef.current ||
            controller.signal.aborted ||
            delegacionActivaRef.current !== delegacionEnCurso
          ) {
            return;
          }
          aplicarResultadoCapa('puntosCriticos', r, setPuntosCriticos, inicioConsultaMs);
          break;
        }
        case 'recursos': {
          const r = await mapaIntegralService.listarRecursosMapa(filtroBase, controller.signal);
          res = r;
          if (
            !activoRef.current ||
            controller.signal.aborted ||
            delegacionActivaRef.current !== delegacionEnCurso
          ) {
            return;
          }
          aplicarResultadoCapa('recursos', r, setRecursos, inicioConsultaMs);
          break;
        }
        case 'unidadesTerreno': {
          const r = await mapaIntegralService.listarUnidadesEnTerrenoMapa(
            filtroBase,
            controller.signal
          );
          res = r;
          if (
            !activoRef.current ||
            controller.signal.aborted ||
            delegacionActivaRef.current !== delegacionEnCurso
          ) {
            return;
          }
          aplicarResultadoCapa('unidadesTerreno', r, setUnidadesTerreno, inicioConsultaMs);
          break;
        }
        case 'delegaciones': {
          const r = await mapaIntegralService.listarLimitesDelegaciones(
            filtroBase,
            controller.signal
          );
          res = r;
          if (
            !activoRef.current ||
            controller.signal.aborted ||
            delegacionActivaRef.current !== delegacionEnCurso
          ) {
            return;
          }
          aplicarResultadoCapa('delegaciones', r, setLimitesDelegaciones, inicioConsultaMs);
          if (r.exito && !delegacionEnCurso && r.data.length > 0) {
            setDelegacionesCatalogo(
              r.data.map((d) => ({ id: d.id, codigo: d.codigo, nombre: d.nombre }))
            );
          }
          break;
        }
      }

      if (abortCapaRef.current.get(capaId) === controller) {
        abortCapaRef.current.delete(capaId);
      }

      if (res.esNoAutorizado) {
        revocarSuscripcionPorSinPermiso(false);
      } else if (res.esForbidden && capaId === 'delegaciones') {
        revocarSuscripcionPorSinPermiso(true);
      }
    },
    [enabled, delegacionQuery, aplicarResultadoCapa, revocarSuscripcionPorSinPermiso]
  );

  const cargarTodasLasCapas = useCallback(
    async (
      esInicial = false,
      filtroIncidentesOverride?: ListarIncidentesMapaQuery
    ) => {
      if (!enabled) {
        setCargandoInicial(false);
        setRecargando(false);
        return;
      }

      if (abortAllRef.current) {
        abortAllRef.current.abort();
      }
      abortarConsultasCapas();
      const controller = new AbortController();
      abortAllRef.current = controller;

      if (esInicial && !cargaInicialCompletadaRef.current) {
        setCargandoInicial(true);
      } else {
        setRecargando(true);
      }

      const delegacionEnCurso = delegacionQuery;
      const filtroBase = delegacionEnCurso ? { delegacionId: delegacionEnCurso } : {};
      const filtroIncEnCurso = filtroIncidentesOverride ?? filtroIncidentesRef.current;
      const claveIncEnCurso = JSON.stringify({
        delegacionId: filtroIncEnCurso.delegacionId ?? '',
        estado: filtroIncEnCurso.estado ?? '',
        fechaDesde: filtroIncEnCurso.fechaDesde ?? '',
        fechaHasta: filtroIncEnCurso.fechaHasta ?? '',
        eventoAtpId: filtroIncEnCurso.eventoAtpId ?? '',
        busqueda: filtroIncEnCurso.busqueda ?? '',
      });
      const inicioConsultaMs = Date.now();

      const [resInc, resPc, resRec, resUni, resDel] = await Promise.all([
        mapaIntegralService.listarIncidentesMapa(filtroIncEnCurso, controller.signal),
        mapaIntegralService.listarPuntosCriticosMapa(filtroBase, controller.signal),
        mapaIntegralService.listarRecursosMapa(filtroBase, controller.signal),
        mapaIntegralService.listarUnidadesEnTerrenoMapa(filtroBase, controller.signal),
        mapaIntegralService.listarLimitesDelegaciones(filtroBase, controller.signal),
      ]);

      if (
        !activoRef.current ||
        controller.signal.aborted ||
        delegacionActivaRef.current !== delegacionEnCurso
      ) {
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
      const todosNoAutorizado =
        !huboAlgunExito &&
        resultados.every((r) => r.esNoAutorizado || r.esForbidden || r.cancelado) &&
        resultados.some((r) => r.esNoAutorizado);

      if (todosForbidden || todosNoAutorizado) {
        revocarSuscripcionPorSinPermiso(todosForbidden);
        cargaInicialCompletadaRef.current = true;
        setCargandoInicial(false);
        setRecargando(false);
        return;
      }

      setEsForbidden(false);

      if (claveFiltrosIncidentesRef.current === claveIncEnCurso) {
        aplicarResultadoCapa('incidentes', resInc, setIncidentes, inicioConsultaMs);
      }
      aplicarResultadoCapa('puntosCriticos', resPc, setPuntosCriticos, inicioConsultaMs);
      aplicarResultadoCapa('recursos', resRec, setRecursos, inicioConsultaMs);
      aplicarResultadoCapa('unidadesTerreno', resUni, setUnidadesTerreno, inicioConsultaMs);
      aplicarResultadoCapa('delegaciones', resDel, setLimitesDelegaciones, inicioConsultaMs);

      if (resDel.exito && !delegacionEnCurso && resDel.data.length > 0) {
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
    [
      enabled,
      delegacionQuery,
      aplicarResultadoCapa,
      abortarConsultasCapas,
      revocarSuscripcionPorSinPermiso,
    ]
  );

  const programarRefrescoCapa = useCallback(
    (capas: CapaMapaIntegralId[]) => {
      if (sinPermisoSocketRef.current) return;
      for (const capa of capas) {
        const timerPrevio = debounceTimersRef.current.get(capa);
        if (timerPrevio) {
          clearTimeout(timerPrevio);
        }
        const timer = setTimeout(() => {
          debounceTimersRef.current.delete(capa);
          if (!activoRef.current || !enabled || sinPermisoSocketRef.current) return;
          void cargarCapaIndividual(capa).then(() => {
            if (activoRef.current && !sinPermisoSocketRef.current) {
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
      ultimoFiltroSoloIncidentesRef.current = claveSoloIncidentesRef.current;
      void cargarTodasLasCapas(true, filtroIncidentesRef.current);
    });

    return () => {
      activoRef.current = false;
      if (abortAllRef.current) {
        abortAllRef.current.abort();
        abortAllRef.current = null;
      }
      abortarConsultasCapas();
      limpiarTimersDebounce();
    };
  }, [enabled, cargarTodasLasCapas, abortarConsultasCapas, limpiarTimersDebounce]);

  // Refresco selectivo solo de la capa de incidentes al cambiar criterios exclusivos H51
  useEffect(() => {
    if (!enabled || !cargaInicialCompletadaRef.current) {
      return;
    }
    if (ultimoFiltroSoloIncidentesRef.current === claveSoloIncidentes) {
      return;
    }

    ultimoFiltroSoloIncidentesRef.current = claveSoloIncidentes;
    queueMicrotask(() => {
      if (!activoRef.current || sinPermisoSocketRef.current) return;
      setRecargando(true);
      void cargarCapaIndividual('incidentes', filtroIncidentes).finally(() => {
        if (!activoRef.current) return;
        setUltimaActualizacion(new Date().toISOString());
        setRecargando(false);
      });
    });
  }, [enabled, claveSoloIncidentes, filtroIncidentes, cargarCapaIndividual]);

  // Suscripción en tiempo real a salas 'mapa' y 'supervisor'
  useEffect(() => {
    if (!enabled) {
      sinPermisoSocketRef.current = true;
      abandonarSalasRef.current?.();
      abandonarSalasRef.current = null;
      return;
    }

    let montado = true;
    sinPermisoSocketRef.current = false;
    huboDesconexionRef.current = false;

    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    let desuscribirSalas: (() => void) | null = null;
    let ackRechazadoSincrono = false;
    const liberarSalasLocales = () => {
      if (desuscribirSalas) {
        const fn = desuscribirSalas;
        desuscribirSalas = null;
        fn();
      } else {
        ackRechazadoSincrono = true;
      }
      abandonarSalasRef.current = null;
    };

    const manejarAckMapa = (ack?: { ok?: boolean; error?: string }) => {
      if (!montado) return;
      if (ack && ack.ok === false) {
        if (esErrorAutenticacionSocket(ack.error)) {
          sinPermisoSocketRef.current = true;
          setEstadoConexion('sin_permiso');
          liberarSalasLocales();
        } else {
          setEstadoConexion('reconectando');
        }
        return;
      }
      if (!sinPermisoSocketRef.current) {
        setEstadoConexion('en_vivo');
      }
    };

    desuscribirSalas = suscribirSalasSocket(socket, [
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
    if (ackRechazadoSincrono) {
      liberarSalasLocales();
    } else {
      abandonarSalasRef.current = liberarSalasLocales;
    }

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
        liberarSalasLocales();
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

      const inactivaPreviaMs = inactivasRecientesRef.current.get(claveEntrante);
      if (inactivaPreviaMs !== undefined && entranteTsMs >= inactivaPreviaMs) {
        inactivasRecientesRef.current.delete(claveEntrante);
      }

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
      if (!montado || sinPermisoSocketRef.current || !payload || typeof payload !== 'object') return;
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
      const detenidoMs =
        typeof candidate.detenidoEn === 'string' && !Number.isNaN(Date.parse(candidate.detenidoEn))
          ? Date.parse(candidate.detenidoEn)
          : Date.now();
      inactivasRecientesRef.current.set(claveTarget, Math.max(Date.now(), detenidoMs));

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

    const onIncidenteCambio = () => programarRefrescoCapa(['incidentes']);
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

    socket.on('incidente:creado', onIncidenteCambio);
    socket.on('incidente:actualizado', onIncidenteCambio);
    socket.on('mision:asignada', onMisionCambio);
    socket.on('mision:actualizada', onMisionCambio);
    socket.on('mision:rechazada', onMisionCambio);
    socket.on('mision:reasignada', onMisionCambio);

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
    socket.on('cuadrilla:creada', onUnidadCambio);
    socket.on('cuadrilla:desactivada', onUnidadCambio);
    socket.on('cuadrilla:actualizada', onCuadrillaActualizada);

    return () => {
      montado = false;
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);

      socket.off('telemetria:posicion', onTelemetriaPosicion);
      socket.off('telemetria:inactiva', onTelemetriaInactiva);

      socket.off('incidente:creado', onIncidenteCambio);
      socket.off('incidente:actualizado', onIncidenteCambio);
      socket.off('mision:asignada', onMisionCambio);
      socket.off('mision:actualizada', onMisionCambio);
      socket.off('mision:rechazada', onMisionCambio);
      socket.off('mision:reasignada', onMisionCambio);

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
      socket.off('cuadrilla:creada', onUnidadCambio);
      socket.off('cuadrilla:desactivada', onUnidadCambio);
      socket.off('cuadrilla:actualizada', onCuadrillaActualizada);

      liberarSalasLocales();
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
