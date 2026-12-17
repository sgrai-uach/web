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
  const [haConsultado, setHaConsultado] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | null>(null);

  const secuenciaRef = useRef(0);

  const cargar = useCallback(async () => {
    if (!habilitado) {
      secuenciaRef.current += 1;
      setEstadisticas(null);
      setError(null);
      setCodigoError(null);
      setCargando(false);
      return;
    }

    const solicitudId = ++secuenciaRef.current;
    setCargando(true);
    setError(null);
    setCodigoError(null);

    try {
      const res = await dashboardService.obtenerEstadisticas(filtros, userId);

      if (solicitudId !== secuenciaRef.current) {
        return;
      }

      if (res.exito && res.datos) {
        setEstadisticas(res.datos);
        setError(null);
        setCodigoError(null);
      } else {
        setEstadisticas(null);
        setError(res.mensaje);
        setCodigoError(res.codigoError ?? 500);
      }
    } catch {
      if (solicitudId !== secuenciaRef.current) {
        return;
      }
      setEstadisticas(null);
      setError('No fue posible conectar con el servicio de estadísticas.');
      setCodigoError(500);
    } finally {
      if (solicitudId === secuenciaRef.current) {
        setHaConsultado(true);
        setCargando(false);
      }
    }
  }, [habilitado, filtros, userId]);

  useEffect(() => {
    let montado = true;
    if (!habilitado) {
      secuenciaRef.current += 1;
      void Promise.resolve().then(() => {
        if (!montado) return;
        setEstadisticas(null);
        setError(null);
        setCodigoError(null);
        setCargando(false);
        setHaConsultado(false);
      });
      return () => {
        montado = false;
      };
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
    estadisticas: habilitado ? estadisticas : null,
    cargando: habilitado && (cargando || (!haConsultado && !error)),
    error: habilitado ? error : null,
    codigoError: habilitado ? codigoError : null,
    recargar: cargar,
  };
}
