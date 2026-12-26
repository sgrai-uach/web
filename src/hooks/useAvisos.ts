import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { useCallCenterSocket } from '@/hooks/useCallCenterSocket';
import { NOMBRES_CUADRANTES_ESTANDAR } from '@/services/catalogosService';
import {
  useAplicarCuadranteInicial,
  resolverNombreCuadranteEnOpciones,
} from '@/hooks/useCuadranteInicialUsuario';
import { listarAvisos } from '@/services/avisosService';
import { getErrorMessage } from '@/lib/utils/errorUtils';
import type {
  AvisoItem,
  CampoOrdenAvisos,
  FiltroCuadrante,
  FiltroEstado,
  FiltroOrigen,
  FiltroSemaforo,
  OperadorInfo,
  SocketAvisoDescartadoPayload,
  SocketAvisoNuevoPayload,
  SocketAvisoVerificadoPayload,
} from '@/types/avisos';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import { normalizarEstadoAviso, obtenerCuadranteAviso } from '@/types/avisos';
import { OPERADORES_PREDEFINIDOS } from '@/components/callcenter/AvisosHeader';
import { formatearFuenteOrigen } from '@/lib/utils/estadoUtils';

function mapearEstadoParaApi(
  filtro: FiltroEstado
): 'NO_VERIFICADO' | 'VERIFICADO' | 'DESCARTADO' | 'TODOS' {
  switch (filtro) {
    case 'VERIFICADO':
      return 'VERIFICADO';
    case 'RECHAZADO':
      return 'DESCARTADO';
    case 'PENDIENTE':
      return 'NO_VERIFICADO';
    case 'TODOS':
    default:
      return 'TODOS';
  }
}

export function useAvisos() {
  const { showInfo, showWarning, showError } = useToast();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Inicialización a partir de query parameters en la URL
  const initialParams = useMemo(() => {
    const q = searchParams?.get('q') || '';
    const origenRaw = searchParams?.get('origen');
    const origen: FiltroOrigen =
      origenRaw === 'WEB' ||
      origenRaw === 'CHATBOT' ||
      origenRaw === 'TELEFONO' ||
      origenRaw === 'LLAMADA_TELEFONICA'
        ? origenRaw
        : 'TODOS';
    const prioridadRaw = searchParams?.get('prioridad');
    const prioridad: FiltroSemaforo =
      prioridadRaw === 'EN_TIEMPO' || prioridadRaw === 'PRECAUCION' || prioridadRaw === 'URGENTE'
        ? prioridadRaw
        : 'TODOS';
    const cuadranteRaw = searchParams?.get('cuadrante');
    const cuadrante: FiltroCuadrante =
      cuadranteRaw === 'Norte' ||
      cuadranteRaw === 'Sur' ||
      cuadranteRaw === 'Costa' ||
      cuadranteRaw === 'Calle Calle' ||
      cuadranteRaw === 'Calle-Calle'
        ? (cuadranteRaw === 'Calle-Calle' ? 'Calle Calle' : (cuadranteRaw as FiltroCuadrante))
        : 'TODAS';
    const estadoRaw = searchParams?.get('estado')?.toUpperCase();
    const estado: FiltroEstado =
      estadoRaw === 'TODOS' || estadoRaw === 'VERIFICADO' || estadoRaw === 'RECHAZADO' || estadoRaw === 'PENDIENTE'
        ? (estadoRaw as FiltroEstado)
        : 'TODOS';

    return { q, origen, prioridad, cuadrante, estado };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [avisos, setAvisos] = useState<AvisoItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [paginaActual, setPaginaActual] = useState(1);
  const [limite, setLimite] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const [operadorActivo, setOperadorActivo] = useState<OperadorInfo>(
    OPERADORES_PREDEFINIDOS[0]
  );
  const [avisoSeleccionado, setAvisoSeleccionado] = useState<AvisoItem | null>(null);
  const avisosProcesadosLocalmenteRef = useRef<Map<string, number>>(new Map());

  const registrarAccionLocalAviso = useCallback((avisoId: string) => {
    const ahora = Date.now();
    // Limpiar entradas expiradas (> 15 s)
    for (const [id, ts] of avisosProcesadosLocalmenteRef.current.entries()) {
      if (ahora - ts > 15000) {
        avisosProcesadosLocalmenteRef.current.delete(id);
      }
    }
    avisosProcesadosLocalmenteRef.current.set(avisoId, ahora);
  }, []);

  const desregistrarAccionLocalAviso = useCallback((avisoId: string) => {
    avisosProcesadosLocalmenteRef.current.delete(avisoId);
  }, []);

  const esAccionLocalReciente = useCallback((avisoId: string) => {
    const ts = avisosProcesadosLocalmenteRef.current.get(avisoId);
    if (!ts) return false;
    if (Date.now() - ts > 15000) {
      avisosProcesadosLocalmenteRef.current.delete(avisoId);
      return false;
    }
    avisosProcesadosLocalmenteRef.current.delete(avisoId);
    return true;
  }, []);

  // Estados locales de filtrado
  const [busqueda, setBusqueda] = useState(initialParams.q);
  const [filtroOrigen, setFiltroOrigen] = useState<FiltroOrigen>(initialParams.origen);
  const [filtroSemaforo, setFiltroSemaforo] = useState<FiltroSemaforo>(initialParams.prioridad);
  const [filtroCuadrante, setFiltroCuadrante] = useState<FiltroCuadrante>(initialParams.cuadrante);
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>(initialParams.estado);
  const [ordenarPor, setOrdenarPor] = useState<CampoOrdenAvisos>('creadoEn');
  const [orden, setOrden] = useState<'asc' | 'desc'>('desc');

  useAplicarCuadranteInicial({
    tieneFiltroEnUrl: initialParams.cuadrante !== 'TODAS',
    onAplicar: ({ cuadranteNombre }) => {
      const opcion = resolverNombreCuadranteEnOpciones(
        cuadranteNombre,
        NOMBRES_CUADRANTES_ESTANDAR
      );
      if (opcion) {
        setFiltroCuadrante(opcion as FiltroCuadrante);
      }
    },
  });

  // Sincronización de filtros con los Query Strings de la URL
  const primerRenderRef = useRef(true);
  useEffect(() => {
    if (primerRenderRef.current) {
      primerRenderRef.current = false;
      return;
    }

    if (typeof window === 'undefined') return;

    const params = new URLSearchParams();
    if (busqueda.trim()) params.set('q', busqueda.trim());
    if (filtroOrigen !== 'TODOS') params.set('origen', filtroOrigen);
    if (filtroSemaforo !== 'TODOS') params.set('prioridad', filtroSemaforo);
    if (filtroCuadrante !== 'TODAS') params.set('cuadrante', filtroCuadrante);
    if (filtroEstado !== 'TODOS') params.set('estado', filtroEstado);

    const queryString = params.toString();
    const nuevaUrl = queryString ? `${pathname || '/callcenter'}?${queryString}` : (pathname || '/callcenter');

    window.history.replaceState(null, '', nuevaUrl);
  }, [busqueda, filtroOrigen, filtroSemaforo, filtroCuadrante, filtroEstado, pathname]);

  useEffect(() => {
    let activo = true;

    async function fetchData() {
      try {
        const estadoApi = mapearEstadoParaApi(filtroEstado);
        const respuesta = await listarAvisos({
          page: paginaActual,
          limit: limite,
          estado: estadoApi,
          cuadrante: filtroCuadrante !== 'TODAS' ? filtroCuadrante : undefined,
          ordenarPor,
          orden,
        });

        if (activo) {
          setAvisos(respuesta.data || []);
          setTotalItems(respuesta.pagination.total || 0);
          setTotalPaginas(respuesta.pagination.totalPages || 1);
          setCargando(false);
        }
      } catch (err: unknown) {
        if (activo) {
          showError(getErrorMessage(err), 'Error al cargar avisos');
          setCargando(false);
        }
      }
    }

    fetchData();

    return () => {
      activo = false;
    };
  }, [paginaActual, limite, filtroEstado, filtroCuadrante, ordenarPor, orden, showError]);

  const cargarAvisos = useCallback(
    async (silent = false) => {
      if (!silent) setCargando(true);
      try {
        const estadoApi = mapearEstadoParaApi(filtroEstado);
        const respuesta = await listarAvisos({
          page: paginaActual,
          limit: limite,
          estado: estadoApi,
          cuadrante: filtroCuadrante !== 'TODAS' ? filtroCuadrante : undefined,
          ordenarPor,
          orden,
        });

        setAvisos(respuesta.data || []);
        setTotalItems(respuesta.pagination.total || 0);
        setTotalPaginas(respuesta.pagination.totalPages || 1);
      } catch (err: unknown) {
        if (!silent) {
          showError(getErrorMessage(err), 'Error al cargar avisos');
        }
      } finally {
        if (!silent) setCargando(false);
      }
    },
    [paginaActual, limite, filtroEstado, filtroCuadrante, ordenarPor, orden, showError]
  );

  const handleRefrescarManual = useCallback(async () => {
    setRefrescando(true);
    await cargarAvisos(true);
    setRefrescando(false);
  }, [cargarAvisos]);

  const handleAvisoNuevo = useCallback(
    (nuevoAviso: SocketAvisoNuevoPayload) => {
      let esNuevo = false;

      setAvisos((prev) => {
        const existe = prev.some((a) => a.id === nuevoAviso.id);
        if (existe) {
          return prev.map((a) => (a.id === nuevoAviso.id ? nuevoAviso : a));
        }
        esNuevo = true;
        return [nuevoAviso, ...prev];
      });

      if (esNuevo) {
        setTotalItems((total) => total + 1);
        const fuenteLegible = formatearFuenteOrigen(nuevoAviso.origenReporte);
        showInfo(
          `Nuevo reporte: ${nuevoAviso.tipoPreliminarNombre || 'Aviso de emergencia'} (${fuenteLegible})`,
          'Nuevo Aviso Entrante',
          {
            icon: 'incidente',
            codeBadge: nuevoAviso.codigoSeguimiento,
            details: [
              { label: 'Canal de origen', value: fuenteLegible },
              ...(nuevoAviso.direccionTexto ? [{ label: 'Ubicación', value: nuevoAviso.direccionTexto }] : []),
            ],
          }
        );
      }
    },
    [showInfo]
  );

  const handleAvisoVerificado = useCallback(
    (payload: SocketAvisoVerificadoPayload) => {
      setAvisos((prev) => prev.filter((a) => a.id !== payload.avisoId));
      setTotalItems((prev) => Math.max(0, prev - 1));

      if (esAccionLocalReciente(payload.avisoId)) {
        if (avisoSeleccionado?.id === payload.avisoId) {
          setAvisoSeleccionado(null);
        }
        return;
      }

      if (avisoSeleccionado?.id === payload.avisoId) {
        setAvisoSeleccionado(null);
        showWarning(
          `El aviso fue promovido a Incidente con folio ${payload.folio} por otro operador.`,
          'Aviso Atendido',
          {
            icon: 'incidente',
            codeBadge: payload.folio,
          }
        );
      } else {
        showInfo(
          `Aviso promovido a Incidente (Folio: ${payload.folio})`,
          'Derivado a Operaciones',
          {
            icon: 'incidente',
            codeBadge: payload.folio,
          }
        );
      }
    },
    [avisoSeleccionado, esAccionLocalReciente, showInfo, showWarning]
  );

  const handleAvisoDescartado = useCallback(
    (payload: SocketAvisoDescartadoPayload) => {
      setAvisos((prev) => prev.filter((a) => a.id !== payload.avisoId));
      setTotalItems((prev) => Math.max(0, prev - 1));

      if (esAccionLocalReciente(payload.avisoId)) {
        if (avisoSeleccionado?.id === payload.avisoId) {
          setAvisoSeleccionado(null);
        }
        return;
      }

      if (avisoSeleccionado?.id === payload.avisoId) {
        setAvisoSeleccionado(null);
        showWarning(
          `Este aviso fue descartado por otro operador: "${payload.motivoDescarte}".`,
          'Aviso Descartado',
          {
            icon: 'rechazo',
            details: [{ label: 'Motivo', value: payload.motivoDescarte }],
          }
        );
      }
    },
    [avisoSeleccionado, esAccionLocalReciente, showWarning]
  );

  const { isConnected } = useCallCenterSocket({
    onAvisoNuevo: handleAvisoNuevo,
    onAvisoVerificado: handleAvisoVerificado,
    onAvisoDescartado: handleAvisoDescartado,
  });

  const metricas = useMemo(() => {
    let enTiempo = 0;
    let precaucion = 0;
    let urgentes = 0;

    avisos.forEach((a) => {
      if (a.minutosEnEspera > 30) {
        urgentes += 1;
      } else if (a.minutosEnEspera >= 15) {
        precaucion += 1;
      } else {
        enTiempo += 1;
      }
    });

    return {
      total: totalItems,
      enTiempo,
      precaucion,
      urgentes,
    };
  }, [avisos, totalItems]);

  // Filtrado multicriterio reactivo
  const avisosFiltrados = useMemo(() => {
    return avisos.filter((aviso) => {
      // 1. Filtro por término de búsqueda
      if (busqueda.trim()) {
        const query = busqueda.toLowerCase().trim();
        const coincideDesc = aviso.descripcion?.toLowerCase().includes(query);
        const coincideTipo = aviso.tipoPreliminarNombre?.toLowerCase().includes(query);
        const coincideDir = aviso.direccionTexto?.toLowerCase().includes(query);
        const coincideInf = aviso.informanteNombre?.toLowerCase().includes(query);
        const coincideSeg = aviso.codigoSeguimiento?.toLowerCase().includes(query);
        if (!coincideDesc && !coincideTipo && !coincideDir && !coincideInf && !coincideSeg) {
          return false;
        }
      }

      // 2. Filtro por canal de origen
      if (filtroOrigen !== 'TODOS') {
        const esTelefonoFiltro =
          filtroOrigen === 'TELEFONO' || filtroOrigen === 'LLAMADA_TELEFONICA';
        const origenNormalizado = String(aviso.origenReporte || '').toUpperCase();
        const esTelefonoAviso =
          origenNormalizado === 'TELEFONO' ||
          origenNormalizado === 'LLAMADA_TELEFONICA';
        if (esTelefonoFiltro ? !esTelefonoAviso : aviso.origenReporte !== filtroOrigen) {
          return false;
        }
      }

      // 3. Filtro por prioridad/semáforo de antigüedad
      if (filtroSemaforo === 'EN_TIEMPO' && aviso.minutosEnEspera >= 15) {
        return false;
      }
      if (
        filtroSemaforo === 'PRECAUCION' &&
        (aviso.minutosEnEspera < 15 || aviso.minutosEnEspera > 30)
      ) {
        return false;
      }
      if (filtroSemaforo === 'URGENTE' && aviso.minutosEnEspera <= 30) {
        return false;
      }

      // 4. Filtro por cuadrante territorial
      if (filtroCuadrante !== 'TODAS') {
        const cuadranteAviso = obtenerCuadranteAviso(aviso);
        if (!cuadranteAviso || cuadranteAviso.toLowerCase() !== filtroCuadrante.toLowerCase()) {
          return false;
        }
      }

      // 5. Filtro por estado del aviso
      if (filtroEstado !== 'TODOS') {
        const estadoNorm = normalizarEstadoAviso(aviso.estado);
        if (estadoNorm !== filtroEstado) {
          return false;
        }
      }

      return true;
    });
  }, [avisos, busqueda, filtroOrigen, filtroSemaforo, filtroCuadrante, filtroEstado]);

  // Indicador si hay filtros activos más allá de los valores por defecto
  const hayFiltrosActivos = useMemo(() => {
    return (
      Boolean(busqueda.trim()) ||
      filtroOrigen !== 'TODOS' ||
      filtroSemaforo !== 'TODOS' ||
      filtroCuadrante !== 'TODAS' ||
      filtroEstado !== 'TODOS'
    );
  }, [busqueda, filtroOrigen, filtroSemaforo, filtroCuadrante, filtroEstado]);

  // Restablecer todos los filtros a su estado original
  const limpiarFiltros = useCallback(() => {
    setBusqueda('');
    setFiltroOrigen('TODOS');
    setFiltroSemaforo('TODOS');
    setFiltroCuadrante('TODAS');
    setFiltroEstado('TODOS');
    setOrdenarPor('creadoEn');
    setOrden('desc');
    setPaginaActual(1);
  }, []);

  const handleOrdenar = useCallback(
    (campo: CampoOrdenAvisos) => {
      const next = toggleSortDirection(ordenarPor, orden, campo, ['creadoEn']);
      setOrdenarPor(next.field);
      setOrden(next.direction);
      setPaginaActual(1);
    },
    [ordenarPor, orden]
  );

  const handleSetBusqueda = useCallback((val: string) => {
    setBusqueda(val);
    setPaginaActual(1);
  }, []);

  const handleSetFiltroOrigen = useCallback((val: FiltroOrigen) => {
    setFiltroOrigen(val);
    setPaginaActual(1);
  }, []);

  const handleSetFiltroSemaforo = useCallback((val: FiltroSemaforo) => {
    setFiltroSemaforo(val);
    setPaginaActual(1);
  }, []);

  const handleSetFiltroCuadrante = useCallback((val: FiltroCuadrante) => {
    setFiltroCuadrante(val);
    setPaginaActual(1);
  }, []);

  const handleSetFiltroEstado = useCallback((val: FiltroEstado) => {
    setFiltroEstado(val);
    setPaginaActual(1);
  }, []);

  return {
    avisos: avisosFiltrados,
    cargando,
    refrescando,
    paginaActual,
    setPaginaActual,
    limite,
    setLimite,
    totalItems,
    totalPaginas,
    operadorActivo,
    setOperadorActivo,
    avisoSeleccionado,
    setAvisoSeleccionado,
    busqueda,
    setBusqueda: handleSetBusqueda,
    filtroOrigen,
    setFiltroOrigen: handleSetFiltroOrigen,
    filtroSemaforo,
    setFiltroSemaforo: handleSetFiltroSemaforo,
    filtroCuadrante,
    setFiltroCuadrante: handleSetFiltroCuadrante,
    filtroEstado,
    setFiltroEstado: handleSetFiltroEstado,
    hayFiltrosActivos,
    limpiarFiltros,
    cargarAvisos,
    handleRefrescarManual,
    isConnected,
    metricas,
    registrarAccionLocalAviso,
    desregistrarAccionLocalAviso,
    ordenarPor,
    orden,
    onOrdenar: handleOrdenar,
  };
}
