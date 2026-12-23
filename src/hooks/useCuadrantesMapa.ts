'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import apiClient from '@/lib/api/client';
import { getSocket } from '@/lib/socket/client';
import type { CuadranteLimiteItem } from '@/types/mapaIntegral';

const STORAGE_KEY_DALTONISMO = 'sgrai:mapa:modo-daltonismo';

export interface UseCuadrantesMapaOptions {
  enabled?: boolean;
  cuadranteId?: string;
  incluirConteoIncidentes?: boolean;
}

export function useCuadrantesMapa({
  enabled = true,
  cuadranteId,
  incluirConteoIncidentes = false,
}: UseCuadrantesMapaOptions = {}) {
  const [cuadrantes, setCuadrantes] = useState<CuadranteLimiteItem[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [mostrarCuadrantes, setMostrarCuadrantes] = useState<boolean>(true);
  const [modoDaltonismo, setModoDaltonismoState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY_DALTONISMO) === 'true';
    } catch {
      return false;
    }
  });

  const setModoDaltonismo = useCallback((valor: boolean | ((prev: boolean) => boolean)) => {
    setModoDaltonismoState((prev) => {
      const next = typeof valor === 'function' ? valor(prev) : valor;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(STORAGE_KEY_DALTONISMO, String(next));
        } catch {
          // Ignorar errores de almacenamiento privado
        }
      }
      return next;
    });
  }, []);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const cargar = useCallback(async () => {
    if (!enabled || !mountedRef.current) return;
    setCargando(true);
    try {
      const query: Record<string, string> = {};
      if (cuadranteId) query.cuadranteId = cuadranteId;
      if (incluirConteoIncidentes) query.incluirConteoIncidentes = 'true';

      const { data, response } = await apiClient.GET('/api/cuadrantes/limites', {
        params: { query },
      });

      if (mountedRef.current && response?.ok && data && Array.isArray(data.data)) {
        setCuadrantes(data.data);
      }
    } catch {
      // Degradación silenciosa sin bloquear el mapa principal
    } finally {
      if (mountedRef.current) {
        setCargando(false);
      }
    }
  }, [enabled, cuadranteId, incluirConteoIncidentes]);

  useEffect(() => {
    if (!enabled) return;
    let activo = true;
    void Promise.resolve().then(() => {
      if (activo) {
        void cargar();
      }
    });

    const socket = getSocket();
    const onActualizados = () => {
      if (activo) {
        void cargar();
      }
    };
    socket.on('cuadrantes:actualizados', onActualizados);

    return () => {
      activo = false;
      socket.off('cuadrantes:actualizados', onActualizados);
    };
  }, [enabled, cargar]);

  return {
    cuadrantes,
    cargando,
    mostrarCuadrantes,
    setMostrarCuadrantes,
    modoDaltonismo,
    setModoDaltonismo,
    recargar: cargar,
  };
}
