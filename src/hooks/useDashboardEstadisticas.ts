'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { dashboardService } from '@/services/dashboardService';
import type {
  DashboardEstadisticasData,
  FiltrosDashboardConsulta,
} from '@/types/dashboard';

export interface UseDashboardEstadisticasResult {
  estadisticas: DashboardEstadisticasData | null;
  cargando: boolean;
  error: string | null;
  codigoError: number | null;
  recargar: () => Promise<void>;
}

export function useDashboardEstadisticas(
  userId: string | undefined,
  habilitado: boolean,
  filtros: FiltrosDashboardConsulta
): UseDashboardEstadisticasResult {
  const [estadisticas, setEstadisticas] = useState<DashboardEstadisticasData | null>(null);
  const [cargando, setCargando] = useState<boolean>(habilitado);
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | null>(null);

  const secuenciaRef = useRef(0);

  const cargar = useCallback(async () => {
    if (!habilitado) {
      setCargando(false);
      return;
    }

    const solicitudId = ++secuenciaRef.current;
    setCargando(true);
    setError(null);
    setCodigoError(null);

    const res = await dashboardService.obtenerEstadisticas(filtros, userId);

    if (solicitudId !== secuenciaRef.current) {
      return;
    }

    if (res.exito && res.datos) {
      setEstadisticas(res.datos);
      setError(null);
      setCodigoError(null);
    } else {
      setError(res.mensaje);
      setCodigoError(res.codigoError ?? 500);
    }

    setCargando(false);
  }, [habilitado, filtros, userId]);

  useEffect(() => {
    let montado = true;
    if (!habilitado) {
      return;
    }

    void Promise.resolve().then(() => {
      if (montado) {
        return cargar();
      }
      return undefined;
    });

    return () => {
      montado = false;
    };
  }, [cargar, habilitado]);

  return {
    estadisticas,
    cargando,
    error,
    codigoError,
    recargar: cargar,
  };
}
