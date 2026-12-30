'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  obtenerKpisIncidentes,
  obtenerCuadrantes,
  DEFAULT_ENCARGADO_ID,
} from '@/services/incidentesService';
import type { IncidentesKpisData, CuadranteOpcion } from '@/types/incidentesKpis';
import { CUADRANTES_VALDIVIA_DEFAULT } from '@/types/incidentesKpis';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket, type SalaSuscripcionConfig } from '@/lib/socket/roomManager';
import { useSimulatedSession } from '@/context/SimulatedSessionContext';

export interface UseIncidentesKpisOptions {
  initialCuadranteId?: string;
  fecha?: string;
  userId?: string;
  enabled?: boolean;
  esRestringidoACuadrante?: boolean;
  cuadranteRestringidoId?: string | null;
}

export function useIncidentesKpis(options: UseIncidentesKpisOptions = {}) {
  const {
    initialCuadranteId = '',
    fecha,
    userId: propUserId,
    enabled = true,
    esRestringidoACuadrante = false,
    cuadranteRestringidoId = null,
  } = options;

  let sessionUserId: string | undefined;
  try {
    const session = useSimulatedSession();
    sessionUserId = session?.usuarioActivo?.id;
  } catch {
    // Modo fallback si se usa fuera del provider en pruebas unitarias
  }

  const userId = propUserId || sessionUserId || DEFAULT_ENCARGADO_ID;

  const [kpis, setKpis] = useState<IncidentesKpisData | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);
  const [cuadranteId, setCuadranteId] = useState<string>(initialCuadranteId);
  const [cuadrantes, setCuadrantes] = useState<CuadranteOpcion[]>(CUADRANTES_VALDIVIA_DEFAULT);
  const [conectado, setConectado] = useState<boolean>(false);
  const [ultimoRefresco, setUltimoRefresco] = useState<Date | null>(null);

  // Cargar lista de cuadrantes desde catálogo municipal
  useEffect(() => {
    let activo = true;
    obtenerCuadrantes().then((lista) => {
      if (activo && lista && lista.length > 0) {
        setCuadrantes(lista);
      }
    });
    return () => {
      activo = false;
    };
  }, []);

  const cuadranteEfectivo =
    esRestringidoACuadrante && cuadranteRestringidoId
      ? cuadranteRestringidoId
      : cuadranteId;

  // Función de consulta de KPIs
  const refrescarKpis = useCallback(
    async (mostrarCargando: boolean = false) => {
      if (!enabled) return;

      if (mostrarCargando) {
        setCargando(true);
      }

      try {
        const res = await obtenerKpisIncidentes(
          {
            fecha: fecha || undefined,
            cuadranteId: cuadranteEfectivo.trim() ? cuadranteEfectivo.trim() : undefined,
          },
          userId
        );

        if (res.codigoError === 403) {
          setEsForbidden(true);
          setError(res.mensaje);
          setCargando(false);
          return;
        }

        if (res.exito && res.datos) {
          setKpis(res.datos);
          setError(null);
          setEsForbidden(false);
          setUltimoRefresco(new Date());
        } else {
          setError(res.mensaje || 'Error al obtener indicadores.');
        }
      } catch {
        setError('Error de comunicación con el servidor municipal.');
      } finally {
        setCargando(false);
      }
    },
    [enabled, fecha, cuadranteEfectivo, userId]
  );

  // Consulta inicial y ante cambios de cuadranteId o fecha
  useEffect(() => {
    const timer = setTimeout(() => {
      refrescarKpis(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [refrescarKpis]);

  // Manejo de conexión reactiva vía WebSockets (Socket.io)
  const refrescarRef = useRef(refrescarKpis);
  useEffect(() => {
    refrescarRef.current = refrescarKpis;
  }, [refrescarKpis]);

  useEffect(() => {
    if (!enabled) return;

    const socket = getSocket();

    const salasKpis: SalaSuscripcionConfig[] =
      esRestringidoACuadrante && cuadranteRestringidoId
        ? [{ sala: `cuadrante:${cuadranteRestringidoId}`, eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] }]
        : [
            { sala: 'sala:encargados', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
            { sala: 'encargado', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
          ];
    const desuscribirSalas = suscribirSalasSocket(socket, salasKpis);

    const handleConnect = () => {
      setConectado(true);
    };

    const handleDisconnect = () => {
      setConectado(false);
    };

    const handleActualizacionIncidente = () => {
      // Invalidación reactiva: refresca contadores silenciosamente
      if (refrescarRef.current) {
        refrescarRef.current(false);
      }
    };

    if (socket.connected) {
      queueMicrotask(() => {
        setConectado(true);
      });
    } else {
      socket.connect();
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('incidente:creado', handleActualizacionIncidente);
    socket.on('incidente:actualizado', handleActualizacionIncidente);
    socket.on('mision:actualizada', handleActualizacionIncidente);
    socket.on('mision:rechazada', handleActualizacionIncidente);
    socket.on('mision:asignada', handleActualizacionIncidente);

    return () => {
      desuscribirSalas();
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('incidente:creado', handleActualizacionIncidente);
      socket.off('incidente:actualizado', handleActualizacionIncidente);
      socket.off('mision:actualizada', handleActualizacionIncidente);
      socket.off('mision:rechazada', handleActualizacionIncidente);
      socket.off('mision:asignada', handleActualizacionIncidente);
    };
  }, [enabled, esRestringidoACuadrante, cuadranteRestringidoId]);

  return {
    kpis,
    cargando,
    error,
    esForbidden,
    cuadranteId,
    setCuadranteId,
    cuadrantes,
    refrescarKpis,
    conectado,
    ultimoRefresco,
  };
}
