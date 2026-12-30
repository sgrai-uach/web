'use client';

import { useState, useEffect, useCallback } from 'react';
import type { CatalogosResponse } from '@/types/catalogos';
import {
  catalogosService,
  CUADRANTES_FALLBACK,
  NOMBRES_CUADRANTES_ESTANDAR,
  normalizarNombreCuadrante,
  suscribirActualizacionCatalogos,
} from '@/services/catalogosService';
import { getSocket } from '@/lib/socket/client';
import { getErrorMessage } from '@/lib/utils/errorUtils';

const CATALOGOS_INICIALES: CatalogosResponse = {
  roles: [],
  cuadrantes: CUADRANTES_FALLBACK,
  especialidades: [],
  cargos: [],
};

export function useCatalogos() {
  const [catalogos, setCatalogos] = useState<CatalogosResponse>(CATALOGOS_INICIALES);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async (forzar = false) => {
    setCargando(true);
    setError(null);
    try {
      const datos = await catalogosService.getCatalogos(forzar);
      setCatalogos(datos);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Error al cargar los catálogos'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let montado = true;

    catalogosService
      .getCatalogos()
      .then((datos) => {
        if (montado) setCatalogos(datos);
      })
      .catch((err: unknown) => {
        if (montado) setError(getErrorMessage(err, 'Error al cargar los catálogos'));
      })
      .finally(() => {
        if (montado) setCargando(false);
      });

    const unsubLocal = suscribirActualizacionCatalogos(() => {
      if (montado) {
        void cargar(true);
      }
    });

    const socket = getSocket();
    const onCuadrantesActualizados = () => {
      if (montado) {
        void cargar(true);
      }
    };
    socket.on('cuadrantes:actualizados', onCuadrantesActualizados);

    return () => {
      montado = false;
      unsubLocal();
      socket.off('cuadrantes:actualizados', onCuadrantesActualizados);
    };
  }, [cargar]);

  const resolverId = useCallback(
    (nombreCuadrante: string): string | undefined => {
      return catalogosService.resolverCuadranteId(nombreCuadrante, catalogos.cuadrantes);
    },
    [catalogos.cuadrantes]
  );

  const resolverNombre = useCallback(
    (idCuadrante: string): string | undefined => {
      return catalogosService.resolverCuadranteNombre(idCuadrante, catalogos.cuadrantes);
    },
    [catalogos.cuadrantes]
  );

  const nombresCuadrantes =
    catalogos.cuadrantes.length > 0
      ? Array.from(new Set(catalogos.cuadrantes.map((d) => d.nombre)))
      : Array.from(NOMBRES_CUADRANTES_ESTANDAR);

  return {
    catalogos,
    cuadrantes: catalogos.cuadrantes,
    nombresCuadrantes,
    roles: catalogos.roles,
    especialidades: catalogos.especialidades,
    cargos: catalogos.cargos,
    cargando,
    error,
    resolverId,
    resolverNombre,
    normalizarNombreCuadrante,
    recargarCatalogos: () => cargar(true),
  };
}
