'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import { mapaService } from '@/services/mapaService';
import type {
  IncidenteMapaFeature,
  RecursoTerrenoMapaFeature,
} from '@/types/mapa';
import type { EstadoConexionTelemetria } from '@/types/telemetria';

export interface UseMapaEncargadoOptions {
  enabled?: boolean;
  delegacionId?: string;
}

export interface UseMapaEncargadoResult {
  incidentes: IncidenteMapaFeature[];
  recursosTerreno: RecursoTerrenoMapaFeature[];
  cargando: boolean;
  error: string | null;
  esForbidden: boolean;
  estadoConexion: EstadoConexionTelemetria;
  ultimaActualizacion: string | null;
  refrescar: () => Promise<void>;
}

const ESTADOS_INCIDENTE_CERRADOS = new Set(['RESUELTO', 'NO_ABORDABLE']);

interface TelemetriaPosicionEvento {
  unidadId?: string;
  tipoUnidad?: 'PATRULLA' | 'CUADRILLA' | 'ASISTENTE_SOCIAL';
  lat?: number;
  lng?: number;
  timestamp?: string;
  recibidoEn?: string;
}

interface IncidenteCreadoEvento {
  datos?: {
    id?: string;
    codigo?: string;
    tipoAfectacion?: string;
    direccion?: string;
    latitud?: number;
    longitud?: number;
    estado?: string;
    prioridad?: string;
    creadoEn?: string;
  };
}

interface IncidenteActualizadoEvento {
  datos?: {
    id?: string;
    nuevoEstado?: string;
    prioridad?: string;
    requiereAsistenciaSocial?: boolean;
    tipoAfectacion?: string;
  };
}

/**
 * Hook principal de datos geoespaciales y tiempo real para el Mapa del Encargado (H19).
 * - Hidrata incidentes activos desde GET /api/incidentes/mapa (GeoJSON).
 * - Hidrata unidades desde GET /api/recursos/terreno/mapa (GeoJSON, personal.ultima_ubicacion).
 * - Se suscribe con JWT a la sala Socket.io 'mapa' para actualizaciones en vivo.
 */
export function useMapaEncargado({
  enabled = true,
  delegacionId,
}: UseMapaEncargadoOptions = {}): UseMapaEncargadoResult {
  const [incidentes, setIncidentes] = useState<IncidenteMapaFeature[]>([]);
  const [recursosTerreno, setRecursosTerreno] = useState<RecursoTerrenoMapaFeature[]>([]);
  const [cargando, setCargando] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);
  const [estadoConexion, setEstadoConexion] = useState<EstadoConexionTelemetria>(
    enabled ? 'conectando' : 'sin_permiso'
  );
  const [ultimaActualizacion, setUltimaActualizacion] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const activoRef = useRef<boolean>(true);
  const delegacionIdRef = useRef<string | undefined>(delegacionId);

  useEffect(() => {
    delegacionIdRef.current = delegacionId;
  }, [delegacionId]);

  const cargarDatos = useCallback(async () => {
    if (!enabled) {
      setCargando(false);
      setEstadoConexion('sin_permiso');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setCargando(true);
    setError(null);

    const queryDelegacion = delegacionIdRef.current
      ? { delegacionId: delegacionIdRef.current }
      : {};

    const [resIncidentes, resRecursos] = await Promise.all([
      mapaService.obtenerIncidentesMapa(queryDelegacion, controller.signal),
      mapaService.obtenerRecursosTerrenoMapa(queryDelegacion, controller.signal),
    ]);

    if (!activoRef.current || controller.signal.aborted) return;

    if (resIncidentes.esForbidden || resRecursos.esForbidden) {
      setEsForbidden(true);
      setEstadoConexion('sin_permiso');
      setError(resIncidentes.mensaje || resRecursos.mensaje);
      setCargando(false);
      return;
    }

    setEsForbidden(false);

    if (resIncidentes.exito) {
      setIncidentes(resIncidentes.features);
    } else if (!resIncidentes.esNoAutorizado) {
      setError(resIncidentes.mensaje);
    }

    if (resRecursos.exito) {
      setRecursosTerreno(resRecursos.features);
    } else if (!resRecursos.esNoAutorizado && !resIncidentes.exito) {
      setError(resRecursos.mensaje);
    }

    setUltimaActualizacion(new Date().toISOString());
    setCargando(false);
  }, [enabled]);

  useEffect(() => {
    activoRef.current = true;
    const timer = setTimeout(() => {
      if (activoRef.current) {
        void cargarDatos();
      }
    }, 0);

    return () => {
      clearTimeout(timer);
      activoRef.current = false;
      abortRef.current?.abort();
    };
  }, [cargarDatos, delegacionId]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const socket = getSocket();
    let mounted = true;

    let limpiarSalas: (() => void) | null = null;

    const unirseSalaMapa = () => {
      limpiarSalas?.();
      limpiarSalas = suscribirSalasSocket(socket, [{ sala: 'mapa', eventosJoin: ['join'] }]);
      socket.emit('join', 'mapa', (ack?: { ok?: boolean }) => {
        if (!mounted) return;
        if (ack && ack.ok === false) {
          setEstadoConexion('sin_permiso');
        } else {
          setEstadoConexion('en_vivo');
        }
      });
    };

    if (socket.connected) {
      unirseSalaMapa();
    }

    const onConnect = () => {
      if (!mounted) return;
      unirseSalaMapa();
      void cargarDatos();
    };

    const onDisconnect = () => {
      if (!mounted) return;
      setEstadoConexion('reconectando');
    };

    const onConnectError = () => {
      if (!mounted) return;
      setEstadoConexion('error');
    };

    const onTelemetriaPosicion = (payload: TelemetriaPosicionEvento) => {
      if (!mounted || !payload?.unidadId || !payload?.tipoUnidad) return;
      const { unidadId, tipoUnidad, lat, lng, timestamp, recibidoEn } = payload;
      if (
        typeof lat !== 'number' ||
        typeof lng !== 'number' ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lng)
      ) {
        return;
      }

      const fechaIso = timestamp || recibidoEn || new Date().toISOString();

      setRecursosTerreno((prev) => {
        const idx = prev.findIndex(
          (f) => f.properties.id === unidadId && f.properties.tipoUnidad === tipoUnidad
        );
        if (idx === -1) {
          return prev;
        }
        const copia = [...prev];
        const actual = copia[idx];
        copia[idx] = {
          ...actual,
          geometry: {
            ...actual.geometry,
            coordinates: [lng, lat],
          },
          properties: {
            ...actual.properties,
            ultimaActualizacionUbicacion: fechaIso,
            ubicacionReciente: true,
          },
        };
        return copia;
      });
      setUltimaActualizacion(new Date().toISOString());
    };

    const onIncidenteCreado = (payload: IncidenteCreadoEvento) => {
      if (!mounted) return;
      const datos = payload?.datos;
      if (
        datos?.id &&
        typeof datos.latitud === 'number' &&
        typeof datos.longitud === 'number' &&
        !delegacionIdRef.current
      ) {
        const nuevoFeature: IncidenteMapaFeature = {
          type: 'Feature',
          id: datos.id,
          geometry: {
            type: 'Point',
            coordinates: [datos.longitud, datos.latitud],
          },
          properties: {
            id: datos.id,
            folio: null,
            codigo: datos.codigo ?? 'INC',
            tipoAfectacion: datos.tipoAfectacion ?? 'Incidente',
            prioridad: datos.prioridad ?? 'MEDIA',
            estado: datos.estado ?? 'REPORTADO',
            direccionTexto: datos.direccion ?? '',
            requiereAsistenciaSocial: false,
            delegacionId: null,
            delegacionNombre: null,
            misionActivaId: null,
            creadoEn: datos.creadoEn ?? new Date().toISOString(),
          },
        };
        setIncidentes((prev) => {
          if (prev.some((f) => f.id === datos.id)) return prev;
          return [nuevoFeature, ...prev];
        });
      }
      // Refrescar desde API para obtener delegación/folio completos
      void cargarDatos();
    };

    const onIncidenteActualizado = (payload: IncidenteActualizadoEvento) => {
      if (!mounted) return;
      const datos = payload?.datos;
      if (!datos?.id) return;

      if (datos.nuevoEstado && ESTADOS_INCIDENTE_CERRADOS.has(datos.nuevoEstado)) {
        setIncidentes((prev) => prev.filter((f) => f.properties.id !== datos.id));
        return;
      }

      setIncidentes((prev) =>
        prev.map((f) => {
          if (f.properties.id !== datos.id) return f;
          return {
            ...f,
            properties: {
              ...f.properties,
              estado: datos.nuevoEstado ?? f.properties.estado,
              prioridad: datos.prioridad ?? f.properties.prioridad,
              requiereAsistenciaSocial:
                datos.requiereAsistenciaSocial ?? f.properties.requiereAsistenciaSocial,
              tipoAfectacion: datos.tipoAfectacion ?? f.properties.tipoAfectacion,
            },
          };
        })
      );
    };

    const onRefrescarRecursos = () => {
      if (!mounted) return;
      void cargarDatos();
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('telemetria:posicion', onTelemetriaPosicion);
    socket.on('telemetria:inactiva', onRefrescarRecursos);
    socket.on('incidente:creado', onIncidenteCreado);
    socket.on('incidente:actualizado', onIncidenteActualizado);
    socket.on('patrulla:actualizada', onRefrescarRecursos);
    socket.on('patrulla:liberada', onRefrescarRecursos);
    socket.on('mision:asignada', onRefrescarRecursos);
    socket.on('mision:actualizada', onRefrescarRecursos);

    return () => {
      mounted = false;
      limpiarSalas?.();
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('telemetria:posicion', onTelemetriaPosicion);
      socket.off('telemetria:inactiva', onRefrescarRecursos);
      socket.off('incidente:creado', onIncidenteCreado);
      socket.off('incidente:actualizado', onIncidenteActualizado);
      socket.off('patrulla:actualizada', onRefrescarRecursos);
      socket.off('patrulla:liberada', onRefrescarRecursos);
      socket.off('mision:asignada', onRefrescarRecursos);
      socket.off('mision:actualizada', onRefrescarRecursos);
    };
  }, [enabled, cargarDatos]);

  return {
    incidentes,
    recursosTerreno,
    cargando: enabled ? cargando : false,
    error,
    esForbidden,
    estadoConexion: enabled ? estadoConexion : 'sin_permiso',
    ultimaActualizacion,
    refrescar: cargarDatos,
  };
}
