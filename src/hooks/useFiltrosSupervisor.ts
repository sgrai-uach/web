'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  FILTROS_SUPERVISOR_VACIOS,
  construirUrlSupervisorConFiltros,
  contarFiltrosSupervisorActivos,
  parsearFiltrosSupervisorDesdeSearchParams,
  serializarFiltrosSupervisorASearchParams,
  validarRangoFechasFiltrosSupervisor,
  type ConstruirUrlSupervisorOpciones,
  type FiltrosSupervisorState,
  type VistaSupervisor,
} from '@/types/supervisorFiltros';

export interface UseFiltrosSupervisorOptions {
  vista: VistaSupervisor;
  estadosPermitidos?: readonly string[];
  debounceMs?: number;
  clavesExtrasAlLimpiar?: readonly string[];
}

export function useFiltrosSupervisor(opciones: UseFiltrosSupervisorOptions) {
  const {
    vista,
    estadosPermitidos,
    debounceMs = 300,
    clavesExtrasAlLimpiar = [],
  } = opciones;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filtrosUrl = useMemo(
    () =>
      parsearFiltrosSupervisorDesdeSearchParams(searchParams, {
        estadosPermitidos,
      }),
    [searchParams, estadosPermitidos]
  );

  // Estado local de borrador para búsqueda con debounce, sincronizado sin setState en useEffect
  const [busquedaBorrador, setBusquedaBorrador] = useState<{
    urlBase: string;
    valor: string;
  }>(() => ({
    urlBase: filtrosUrl.busqueda,
    valor: filtrosUrl.busqueda,
  }));

  const busquedaInput =
    busquedaBorrador.urlBase === filtrosUrl.busqueda
      ? busquedaBorrador.valor
      : filtrosUrl.busqueda;

  const filtros: FiltrosSupervisorState = useMemo(
    () => ({
      ...filtrosUrl,
      busqueda: busquedaInput,
    }),
    [filtrosUrl, busquedaInput]
  );

  // Referencia estable a searchParams actuales para construir URLs en callbacks y timer
  const searchParamsString = searchParams.toString();
  const searchParamsRef = useRef(searchParamsString);
  useEffect(() => {
    searchParamsRef.current = searchParamsString;
  }, [searchParamsString]);

  const navegarConParams = useCallback(
    (params: URLSearchParams) => {
      const qs = params.toString();
      const destino = qs ? `${pathname}?${qs}` : pathname;
      router.replace(destino, { scroll: false });
    },
    [pathname, router]
  );

  // Sincronización diferida (debounce) del término de búsqueda hacia URLSearchParams
  useEffect(() => {
    const valorNormalizado = busquedaInput.trim().slice(0, 120);
    if (valorNormalizado === filtrosUrl.busqueda) {
      return;
    }

    const timer = setTimeout(() => {
      const params = serializarFiltrosSupervisorASearchParams(
        {
          ...filtrosUrl,
          busqueda: valorNormalizado,
        },
        searchParamsRef.current,
        { reiniciarPagina: true }
      );
      navegarConParams(params);
    }, debounceMs);

    return () => {
      clearTimeout(timer);
    };
  }, [busquedaInput, debounceMs, filtrosUrl, navegarConParams]);

  const actualizarFiltros = useCallback(
    (parcial: Partial<FiltrosSupervisorState>) => {
      const tieneCambioBusqueda = Object.prototype.hasOwnProperty.call(
        parcial,
        'busqueda'
      );

      if (tieneCambioBusqueda) {
        const nuevaBusqueda = parcial.busqueda ?? '';
        setBusquedaBorrador({
          urlBase: filtrosUrl.busqueda,
          valor: nuevaBusqueda,
        });

        // Si solo cambió búsqueda y no es borrado explícito inmediato, esperar al debounce
        const otrasClaves = Object.keys(parcial).filter((k) => k !== 'busqueda');
        if (otrasClaves.length === 0 && nuevaBusqueda !== '') {
          return;
        }
      }

      const siguientes: FiltrosSupervisorState = {
        ...filtrosUrl,
        ...parcial,
        busqueda: tieneCambioBusqueda
          ? (parcial.busqueda ?? '').trim().slice(0, 120)
          : filtrosUrl.busqueda,
      };

      const params = serializarFiltrosSupervisorASearchParams(
        siguientes,
        searchParamsRef.current,
        { reiniciarPagina: true }
      );
      navegarConParams(params);
    },
    [filtrosUrl, navegarConParams]
  );

  const actualizarFiltro = useCallback(
    <K extends keyof FiltrosSupervisorState>(
      campo: K,
      valor: FiltrosSupervisorState[K]
    ) => {
      actualizarFiltros({ [campo]: valor } as Partial<FiltrosSupervisorState>);
    },
    [actualizarFiltros]
  );

  const limpiarFiltros = useCallback(() => {
    setBusquedaBorrador({ urlBase: '', valor: '' });
    const params = serializarFiltrosSupervisorASearchParams(
      FILTROS_SUPERVISOR_VACIOS,
      searchParamsRef.current,
      { reiniciarPagina: true }
    );

    for (const claveExtra of clavesExtrasAlLimpiar) {
      params.delete(claveExtra);
    }

    navegarConParams(params);
  }, [clavesExtrasAlLimpiar, navegarConParams]);

  const errorRangoFechas = useMemo(
    () =>
      validarRangoFechasFiltrosSupervisor(
        filtrosUrl.fechaDesde,
        filtrosUrl.fechaHasta
      ),
    [filtrosUrl.fechaDesde, filtrosUrl.fechaHasta]
  );

  const totalFiltrosActivos = useMemo(
    () => contarFiltrosSupervisorActivos(filtrosUrl),
    [filtrosUrl]
  );

  const hayFiltrosActivos = totalFiltrosActivos > 0;

  const construirHrefConFiltros = useCallback(
    (rutaDestino: string, opts?: ConstruirUrlSupervisorOpciones) =>
      construirUrlSupervisorConFiltros(rutaDestino, filtrosUrl, opts),
    [filtrosUrl]
  );

  return {
    vista,
    filtros,
    filtrosAplicados: filtrosUrl,
    errorRangoFechas,
    actualizarFiltro,
    actualizarFiltros,
    limpiarFiltros,
    hayFiltrosActivos,
    totalFiltrosActivos,
    construirHrefConFiltros,
  };
}
