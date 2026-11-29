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
 * - Re-hidrata automáticamente tras reconexión del socket.
 * - Expira localmente posiciones cuya 'recibidoEn' supere 300 s (TTL Redis).
 * - Nunca bloquea la interacción del mapa ante errores 401/403 o caídas temporales.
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
  const huboDesconexionRef = useRef<boolean>(false);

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

      setPosicionesPorClave((prev) => {
        const next: Record<string, PosicionUnidadActivaDTO> = {};

        for (const pos of resultado.data) {
          if (!esPosicionVigente(pos, ahoraMs, ttlMs)) continue;
          const clave = construirClaveUnidadTelemetria(pos.tipoUnidad, pos.unidadId);
          next[clave] = pos;
        }

        // Conservar eventos WebSocket más recientes recibidos mientras el fetch estaba en vuelo
        for (const [clave, existente] of Object.entries(prev)) {
          if (!esPosicionVigente(existente, ahoraMs, ttlMs)) continue;
          const existenteMs = Date.parse(existente.recibidoEn || existente.timestamp);
          const desdeRest = next[clave];
          if (!desdeRest) {
            if (!Number.isNaN(existenteMs) && existenteMs > inicioConsultaMs) {
              next[clave] = existente;
            }
          } else {
            const restMs = Date.parse(desdeRest.recibidoEn || desdeRest.timestamp);
            if (!Number.isNaN(existenteMs) && !Number.isNaN(restMs) && existenteMs > restMs) {
              next[clave] = existente;
            }
          }
        }

        return next;
      });
    },
    [enabled, tipoUnidad, ttlMs]
  );

  // Ciclo de vida: hidratación inicial, suscripción WebSocket y limpieza por TTL
  useEffect(() => {
    activoRef.current = true;

    if (!enabled) {
      sinPermisoRef.current = true;
      queueMicrotask(() => {
        if (!activoRef.current) return;
        setSinPermiso(true);
        setCargandoInicial(false);
        setEstadoConexion('sin_permiso');
        setPosicionesPorClave({});
        setErrorNoBloqueante(null);
      });
      return () => {
        activoRef.current = false;
      };
    }

    sinPermisoRef.current = false;
    huboDesconexionRef.current = false;
    telemetriaMapaRefCount += 1;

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
          const errLower = (ack.error || '').toLowerCase();
          const esErrorAuth =
            errLower.includes('auth') ||
            errLower.includes('token') ||
            errLower.includes('jwt') ||
            errLower.includes('permiso') ||
            errLower.includes('forbidden') ||
            errLower.includes('unauthorized') ||
            errLower.includes('401') ||
            errLower.includes('403') ||
            errLower.includes('autoriz');

          if (esErrorAuth) {
            sinPermisoRef.current = true;
            setSinPermiso(true);
            setEstadoConexion('sin_permiso');
            setErrorNoBloqueante(null);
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

    const handleConnectError = () => {
      if (!activoRef.current) return;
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
      setEstadoConexion('en_vivo');
      setErrorNoBloqueante(null);
      setUltimaSincronizacion(new Date(ahoraMs).toISOString());

      setPosicionesPorClave((prev) => ({
        ...prev,
        [clave]: payload,
      }));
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

      telemetriaMapaRefCount = Math.max(0, telemetriaMapaRefCount - 1);
      if (telemetriaMapaRefCount === 0) {
        socket.emit('leave', 'mapa');
      }
    };
  }, [enabled, tipoUnidad, ttlMs, intervaloLimpiezaMs, hidratarPosiciones]);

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
