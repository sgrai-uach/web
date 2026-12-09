'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import {
  geolocalizacionService,
  esPosicionUnidadValida,
} from '@/services/geolocalizacionService';
import {
  construirClaveUnidadTelemetria,
  TELEMETRIA_TTL_MS,
  type EstadoConexionTelemetria,
  type JoinMapaAck,
  type PosicionUnidadActivaDTO,
  type TelemetriaInactivaDTO,
  type TipoUnidadTelemetria,
} from '@/types/telemetria';

const INTERVALO_LIMPIEZA_TTL_DEFECTO_MS = 15_000;

/**
 * Contador de instancias activas de useMapaTelemetria para coordinar 'leave' en la sala 'mapa'
 * (soporta React StrictMode y múltiples consumidores sin cerrar el socket global).
 */
let telemetriaMapaRefCount = 0;

export function __resetTelemetriaRefCountForTests(): void {
  telemetriaMapaRefCount = 0;
}

export function esPosicionVigente(
  posicion: PosicionUnidadActivaDTO,
  ahoraMs: number = Date.now(),
  ttlMs: number = TELEMETRIA_TTL_MS
): boolean {
  const refIso = posicion.recibidoEn || posicion.timestamp;
  if (!refIso) return false;
  const refMs = Date.parse(refIso);
  if (Number.isNaN(refMs)) return false;
  return ahoraMs - refMs < ttlMs;
}

function obtenerMarcaTemporalMs(posicion: PosicionUnidadActivaDTO): number {
  const tsMs = Date.parse(posicion.timestamp);
  if (!Number.isNaN(tsMs)) return tsMs;
  const recMs = Date.parse(posicion.recibidoEn);
  return Number.isNaN(recMs) ? 0 : recMs;
}

function esErrorAutenticacionMensaje(mensaje?: string | null): boolean {
  if (!mensaje) return false;
  const errLower = mensaje.toLowerCase();
  return (
    errLower.includes('auth') ||
    errLower.includes('autentic') ||
    errLower.includes('token') ||
    errLower.includes('jwt') ||
    errLower.includes('permiso') ||
    errLower.includes('forbidden') ||
    errLower.includes('unauthorized') ||
    errLower.includes('expirad') ||
    errLower.includes('401') ||
    errLower.includes('403') ||
    errLower.includes('autoriz')
  );
}

export interface UseMapaTelemetriaOptions {
  /** Controla si el usuario tiene permiso RBAC ('misiones:leer' o 'ADMIN') para consumir telemetría */
  enabled?: boolean;
  /** Filtro opcional por tipo de unidad para la hidratación REST */
  tipoUnidad?: TipoUnidadTelemetria;
  /** Tiempo de vida local de cada posición en ms (por defecto 300 000 ms = 5 min) */
  ttlMs?: number;
  /** Frecuencia de purga local de posiciones vencidas en ms (por defecto 15 000 ms) */
  intervaloLimpiezaMs?: number;
}

export interface UseMapaTelemetriaResult {
  posiciones: PosicionUnidadActivaDTO[];
  posicionesPorClave: Record<string, PosicionUnidadActivaDTO>;
  cargandoInicial: boolean;
  estadoConexion: EstadoConexionTelemetria;
  sinPermiso: boolean;
  errorNoBloqueante: string | null;
  ultimaSincronizacion: string | null;
  refrescar: () => Promise<void>;
}

/**
 * Hook de telemetría GPS en tiempo real para el Mapa del Centro de Mando (HU-70).
 * - Hidrata posiciones activas vía GET /api/geolocalizacion/posiciones al montar.
 * - Suscribe con JWT autenticado a la sala Socket.io 'mapa' ('telemetria:posicion' / 'telemetria:inactiva').
 * - Aplica monotonicidad temporal y protección contra resurrección de unidades inactivas durante fetch REST en vuelo.
 * - Abandona la sala 'mapa' de inmediato si el backend revoca/deniega acceso (401/403 o handshake rechazado).
 * - Re-hidrata automáticamente tras reconexión del socket y purga localmente posiciones vencidas (> 300 s).
 */
export function useMapaTelemetria({
  enabled = true,
  tipoUnidad,
  ttlMs = TELEMETRIA_TTL_MS,
  intervaloLimpiezaMs = INTERVALO_LIMPIEZA_TTL_DEFECTO_MS,
}: UseMapaTelemetriaOptions = {}): UseMapaTelemetriaResult {
  const [posicionesPorClave, setPosicionesPorClave] = useState<
    Record<string, PosicionUnidadActivaDTO>
  >({});
  const [cargandoInicial, setCargandoInicial] = useState<boolean>(enabled);
  const [estadoConexion, setEstadoConexion] = useState<EstadoConexionTelemetria>(
    enabled ? 'conectando' : 'sin_permiso'
  );
  const [sinPermiso, setSinPermiso] = useState<boolean>(!enabled);
  const [errorNoBloqueante, setErrorNoBloqueante] = useState<string | null>(null);
  const [ultimaSincronizacion, setUltimaSincronizacion] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const activoRef = useRef<boolean>(true);
  const sinPermisoRef = useRef<boolean>(!enabled);
  const estuvoHabilitadoRef = useRef<boolean>(enabled);
  const huboDesconexionRef = useRef<boolean>(false);
  const unidoSalaMapaRef = useRef<boolean>(false);
  /** Registra claves retiradas por telemetria:inactiva para impedir resurrección con snapshots REST obsoletos */
  const inactivasRecientesRef = useRef<Map<string, number>>(new Map());

  const abandonarSalaMapaSiCorresponde = useCallback(() => {
    if (!unidoSalaMapaRef.current) return;
    unidoSalaMapaRef.current = false;
    telemetriaMapaRefCount = Math.max(0, telemetriaMapaRefCount - 1);
    if (telemetriaMapaRefCount === 0) {
      try {
        const socket = getSocket();
        socket.emit('leave', 'mapa');
      } catch {
        // Ignorar errores de transporte al liberar sala
      }
    }
  }, []);

  const hidratarPosiciones = useCallback(
    async (esCargaInicial = false) => {
      if (!enabled) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (esCargaInicial) {
        setCargandoInicial(true);
      }

      const inicioConsultaMs = Date.now();
      const resultado = await geolocalizacionService.obtenerPosicionesActivas(
        tipoUnidad ? { tipoUnidad } : {},
        controller.signal
      );

      if (!activoRef.current || resultado.cancelado) {
        return;
      }

      if (esCargaInicial) {
        setCargandoInicial(false);
      }

      if (resultado.esForbidden || resultado.esNoAutorizado) {
        sinPermisoRef.current = true;
        setSinPermiso(true);
        setEstadoConexion('sin_permiso');
        setPosicionesPorClave({});
        setErrorNoBloqueante(null);
        abandonarSalaMapaSiCorresponde();
        return;
      }

      if (!resultado.exito) {
        setErrorNoBloqueante(resultado.mensaje);
        setEstadoConexion((prev) => (prev === 'en_vivo' ? 'en_vivo' : 'reconectando'));
        return;
      }

      const ahoraMs = Date.now();
      if (sinPermisoRef.current) {
        return;
      }
      setErrorNoBloqueante(null);
      setUltimaSincronizacion(new Date(ahoraMs).toISOString());

      // Purgar registros antiguos del mapa de inactivas (> ttlMs)
      for (const [clave, inactivaMs] of Array.from(inactivasRecientesRef.current.entries())) {
        if (ahoraMs - inactivaMs > ttlMs) {
          inactivasRecientesRef.current.delete(clave);
        }
      }

      setPosicionesPorClave((prev) => {
        const next: Record<string, PosicionUnidadActivaDTO> = {};

        for (const pos of resultado.data) {
          if (!esPosicionVigente(pos, ahoraMs, ttlMs)) continue;
          const clave = construirClaveUnidadTelemetria(pos.tipoUnidad, pos.unidadId);

          // Evitar resucitar una unidad retirada por telemetria:inactiva mientras el fetch estuvo en vuelo
          const inactivaMs = inactivasRecientesRef.current.get(clave);
          const posRecibidoMs = Date.parse(pos.recibidoEn || pos.timestamp);
          if (
            inactivaMs !== undefined &&
            (inactivaMs >= inicioConsultaMs ||
              (!Number.isNaN(posRecibidoMs) && posRecibidoMs <= inactivaMs))
          ) {
            continue;
          }

          next[clave] = pos;
        }

        // Conservar eventos WebSocket más recientes recibidos mientras el fetch estuvo en vuelo
        for (const [clave, existente] of Object.entries(prev)) {
          if (!esPosicionVigente(existente, ahoraMs, ttlMs)) continue;
          const existenteRecMs = Date.parse(existente.recibidoEn || existente.timestamp);
          const existenteTsMs = obtenerMarcaTemporalMs(existente);
          const desdeRest = next[clave];
          if (!desdeRest) {
            if (!Number.isNaN(existenteRecMs) && existenteRecMs > inicioConsultaMs) {
              next[clave] = existente;
            }
          } else {
            const restTsMs = obtenerMarcaTemporalMs(desdeRest);
            const restRecMs = Date.parse(desdeRest.recibidoEn || desdeRest.timestamp);
            if (
              existenteTsMs > restTsMs ||
              (existenteTsMs === restTsMs &&
                !Number.isNaN(existenteRecMs) &&
                !Number.isNaN(restRecMs) &&
                existenteRecMs > restRecMs)
            ) {
              next[clave] = existente;
            }
          }
        }

        return next;
      });
    },
    [enabled, tipoUnidad, ttlMs, abandonarSalaMapaSiCorresponde]
  );

  // Ciclo de vida: hidratación inicial, suscripción WebSocket y limpieza por TTL
  useEffect(() => {
    activoRef.current = true;

    if (!enabled) {
      sinPermisoRef.current = true;
      abandonarSalaMapaSiCorresponde();
      if (estuvoHabilitadoRef.current) {
        estuvoHabilitadoRef.current = false;
        queueMicrotask(() => {
          if (!activoRef.current) return;
          setSinPermiso(true);
          setCargandoInicial(false);
          setEstadoConexion('sin_permiso');
          setPosicionesPorClave({});
          setErrorNoBloqueante(null);
        });
      }
      return () => {
        activoRef.current = false;
      };
    }

    estuvoHabilitadoRef.current = true;

    sinPermisoRef.current = false;
    huboDesconexionRef.current = false;
    inactivasRecientesRef.current.clear();

    if (!unidoSalaMapaRef.current) {
      unidoSalaMapaRef.current = true;
      telemetriaMapaRefCount += 1;
    }

    queueMicrotask(() => {
      if (!activoRef.current || sinPermisoRef.current) return;
      setSinPermiso(false);
      void hidratarPosiciones(true);
    });

    const socket = getSocket();

    const emitirJoinMapa = () => {
      if (sinPermisoRef.current) return;
      socket.emit('join', 'mapa', (ack?: JoinMapaAck) => {
        if (!activoRef.current) return;
        if (ack && ack.ok === false) {
          if (esErrorAutenticacionMensaje(ack.error)) {
            sinPermisoRef.current = true;
            setSinPermiso(true);
            setEstadoConexion('sin_permiso');
            setPosicionesPorClave({});
            setErrorNoBloqueante(null);
            abandonarSalaMapaSiCorresponde();
          } else {
            setEstadoConexion('reconectando');
            setErrorNoBloqueante(ack.error || 'No fue posible suscribirse a telemetría en vivo.');
          }
          return;
        }

        if (!sinPermisoRef.current) {
          setEstadoConexion('en_vivo');
          setErrorNoBloqueante(null);
        }
      });
    };

    const handleConnect = () => {
      if (!activoRef.current || sinPermisoRef.current) return;
      emitirJoinMapa();

      if (huboDesconexionRef.current) {
        huboDesconexionRef.current = false;
        void hidratarPosiciones(false);
      }
    };

    const handleDisconnect = () => {
      if (!activoRef.current) return;
      huboDesconexionRef.current = true;
      if (!sinPermisoRef.current) {
        setEstadoConexion('reconectando');
      }
    };

    const handleConnectError = (err?: unknown) => {
      if (!activoRef.current) return;
      const mensajeError =
        err instanceof Error
          ? err.message
          : typeof err === 'string'
            ? err
            : '';

      if (esErrorAutenticacionMensaje(mensajeError)) {
        sinPermisoRef.current = true;
        setSinPermiso(true);
        setEstadoConexion('sin_permiso');
        setPosicionesPorClave({});
        setErrorNoBloqueante(null);
        abandonarSalaMapaSiCorresponde();
        return;
      }

      huboDesconexionRef.current = true;
      if (!sinPermisoRef.current) {
        setEstadoConexion('reconectando');
      }
    };

    const handlePosicionRecibida = (payload: unknown) => {
      if (!activoRef.current || sinPermisoRef.current) return;
      if (!esPosicionUnidadValida(payload)) return;
      if (tipoUnidad && payload.tipoUnidad !== tipoUnidad) return;

      const ahoraMs = Date.now();
      if (!esPosicionVigente(payload, ahoraMs, ttlMs)) return;

      const clave = construirClaveUnidadTelemetria(payload.tipoUnidad, payload.unidadId);
      const entranteTsMs = obtenerMarcaTemporalMs(payload);

      // Limpiar marca de inactividad previa si llega un nuevo pulso válido posterior
      const inactivaPreviaMs = inactivasRecientesRef.current.get(clave);
      if (inactivaPreviaMs !== undefined && entranteTsMs >= inactivaPreviaMs) {
        inactivasRecientesRef.current.delete(clave);
      }

      setEstadoConexion('en_vivo');
      setErrorNoBloqueante(null);
      setUltimaSincronizacion(new Date(ahoraMs).toISOString());

      setPosicionesPorClave((prev) => {
        const existente = prev[clave];
        if (existente) {
          const existenteTsMs = obtenerMarcaTemporalMs(existente);
          // Control de monotonicidad: ignorar tramas GPS más antiguas que la ya reflejada en pantalla
          if (entranteTsMs < existenteTsMs) {
            return prev;
          }
        }
        return {
          ...prev,
          [clave]: payload,
        };
      });
    };

    const handleTelemetriaInactiva = (payload: unknown) => {
      if (!activoRef.current) return;
      if (!payload || typeof payload !== 'object') return;
      const candidate = payload as Partial<TelemetriaInactivaDTO>;
      if (
        typeof candidate.unidadId !== 'string' ||
        (candidate.tipoUnidad !== 'PATRULLA' && candidate.tipoUnidad !== 'CUADRILLA')
      ) {
        return;
      }

      const clave = construirClaveUnidadTelemetria(candidate.tipoUnidad, candidate.unidadId);
      const detenidoMs =
        typeof candidate.detenidoEn === 'string' && !Number.isNaN(Date.parse(candidate.detenidoEn))
          ? Math.max(Date.parse(candidate.detenidoEn), Date.now())
          : Date.now();
      inactivasRecientesRef.current.set(clave, detenidoMs);

      setPosicionesPorClave((prev) => {
        if (!(clave in prev)) return prev;
        const next = { ...prev };
        delete next[clave];
        return next;
      });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('telemetria:posicion', handlePosicionRecibida);
    socket.on('telemetria:inactiva', handleTelemetriaInactiva);

    if (socket.connected) {
      emitirJoinMapa();
    } else {
      socket.connect();
    }

    const ttlInterval = setInterval(() => {
      if (!activoRef.current) return;
      const ahoraMs = Date.now();
      setPosicionesPorClave((prev) => {
        let huboCambios = false;
        const next: Record<string, PosicionUnidadActivaDTO> = {};
        for (const [clave, pos] of Object.entries(prev)) {
          if (esPosicionVigente(pos, ahoraMs, ttlMs)) {
            next[clave] = pos;
          } else {
            huboCambios = true;
          }
        }
        return huboCambios ? next : prev;
      });
    }, intervaloLimpiezaMs);

    return () => {
      activoRef.current = false;
      clearInterval(ttlInterval);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('telemetria:posicion', handlePosicionRecibida);
      socket.off('telemetria:inactiva', handleTelemetriaInactiva);

      abandonarSalaMapaSiCorresponde();
    };
  }, [
    enabled,
    tipoUnidad,
    ttlMs,
    intervaloLimpiezaMs,
    hidratarPosiciones,
    abandonarSalaMapaSiCorresponde,
  ]);

  const posiciones = useMemo(
    () => Object.values(posicionesPorClave),
    [posicionesPorClave]
  );

  const refrescar = useCallback(async () => {
    await hidratarPosiciones(false);
  }, [hidratarPosiciones]);

  return {
    posiciones,
    posicionesPorClave,
    cargandoInicial,
    estadoConexion,
    sinPermiso,
    errorNoBloqueante,
    ultimaSincronizacion,
    refrescar,
  };
}
