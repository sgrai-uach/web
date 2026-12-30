'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  useAplicarCuadranteInicial,
  resolverNombreCuadranteEnOpciones,
} from '@/hooks/useCuadranteInicialUsuario';
import { NOMBRES_CUADRANTES_ESTANDAR } from '@/services/catalogosService';
import {
  listarIncidentes,
  DEFAULT_ENCARGADO_ID,
  type IncidenteResumen,
  type EstadoIncidente,
  type PrioridadIncidente,
  type PaginacionMeta,
  type ListarIncidentesQuery,
  type EstadoTrazabilidadNotificacion,
} from '@/services/incidentesService';
import { obtenerDetalleMision } from '@/services/misionesService';
import {
  useEncargadoKanbanSocket,
  type IncidenteCreadoPayload,
  type IncidenteActualizadoPayload,
  type MisionRechazadaPayload,
  type MisionActualizadaPayload,
  type CuadrillaActualizadaPayload,
  type RecursoActualizadoPayload,
  type NotificacionTrazabilidadPayload,
  type AsistenciaSocialSocketPayload,
} from './useEncargadoKanbanSocket';
import { useEventoAtpEliminadoSocket } from './useEventoAtpEliminadoSocket';
import type { ResumenAsistenciaSocialIncidente } from '@/types/asistenciaSocial';
import {
  getIncidentePorMision,
  getSnapshotTrazabilidadIncidentes,
  limpiarTrazabilidadIncidente,
  limpiarTrazabilidadMision,
  setTrazabilidadEstado,
  subscribeTrazabilidad,
  vincularMisionIncidente,
} from '@/lib/socket/trazabilidadStore';
import { obtenerConfigHito } from '@/lib/utils/misionHitos';
import {
  compararPrioridadDescendente,
  type OrdenNivelAmenaza,
} from '@/lib/utils/prioridadIncidente';
import { useOptionalToast } from '@/components/ui/Toast';
import type {
  MisionApoyoSolicitadoPayload,
  MisionHitoRegistradoPayload,
} from '@/types/misiones';

export const ESTADOS_KANBAN: EstadoIncidente[] = [
  'REPORTADO',
  'DERIVADO_CUADRANTE',
  'VERIFICANDO',
  'EN_ATENCION',
  'RESUELTO',
  'NO_ABORDABLE',
];

import { catalogosService } from '@/services/catalogosService';
import { useSimulatedSession } from '@/context/SimulatedSessionContext';
import {
  esReporteCierreCuadrilla,
  esSolicitudApoyoCuadrilla,
  fueTipologiaModificada,
} from '@/lib/utils/estadoUtils';
import { validarRangoFechasFiltrosSupervisor } from '@/types/supervisorFiltros';

export interface FiltrosKanban {
  busqueda: string;
  cuadrante: string; // Nombre: 'TODAS', 'Norte', 'Sur', 'Costa', 'Calle Calle'
  estado: string; // 'TODOS' o EstadoIncidente
  prioridad: PrioridadIncidente | '';
  tipoAfectacion: string;
  fuenteOrigen: string; // '', 'CHATBOT', 'LLAMADA_TELEFONICA', 'FUNCIONARIO_TERRENO', 'WEB'
  cuadranteId?: string;
  soloHoy?: boolean;
  fechaDesde?: string;
  fechaHasta?: string;
  eventoAtpId?: string;
  /** Criterio de orden dentro de cada columna; por defecto prioridad (crítica primero). */
  ordenNivelAmenaza?: OrdenNivelAmenaza;
}

export interface UseIncidentesKanbanOptions {
  initialUserId?: string;
  enabled?: boolean;
  esRestringidoACuadrante?: boolean;
  cuadranteRestringidoId?: string | null;
  ocultarReportados?: boolean;
  puedeGestionarSolicitudesApoyo?: boolean;
  onSolicitudApoyoCreada?: (payload: unknown) => void;
  onSolicitudApoyoActualizada?: (payload: unknown) => void;
  onMisionRechazada?: (payload: MisionRechazadaPayload) => void;
  onMisionAceptada?: (payload: MisionActualizadaPayload) => void;
  onMisionActualizada?: (payload: MisionActualizadaPayload) => void;
  onMisionApoyoSolicitado?: (payload: MisionApoyoSolicitadoPayload) => void;
  onCuadrillaActualizada?: (payload: CuadrillaActualizadaPayload) => void;
  onRecursoActualizado?: (payload: RecursoActualizadoPayload) => void;
  onReporteTerrenoRecibido?: (payload: IncidenteActualizadoPayload) => void;
  onIncidenteCreadoSocket?: (payload: IncidenteCreadoPayload) => void;
  onIncidenteActualizadoSocket?: (payload: IncidenteActualizadoPayload) => void;
  onAsistenciaSocialCreada?: (payload: AsistenciaSocialSocketPayload) => void;
  onAsistenciaSocialActualizada?: (payload: AsistenciaSocialSocketPayload) => void;
  onEventoAtpVinculado?: (payload: unknown) => void;
}

const PESO_PRIORIDAD_KANBAN: Record<string, number> = {
  CRITICA: 4,
  ALTA: 3,
  MEDIA: 2,
  BAJA: 1,
};

function obtenerPesoPrioridad(prioridad?: string | null): number {
  return PESO_PRIORIDAD_KANBAN[(prioridad || '').trim().toUpperCase()] ?? 0;
}

/**
 * Ordena incidentes para cualquier columna del Kanban:
 * 1. Prioridad (CRITICA -> ALTA -> MEDIA -> BAJA).
 * 2. Señal táctica propia de la columna (verificado en VERIFICANDO; apoyo/faenas en EN_ATENCION).
 * 3. Fecha de creación descendente.
 */
function compararIncidentesPorCriterioOperativo(
  a: IncidenteResumen,
  b: IncidenteResumen,
  estado: EstadoIncidente
): number {
  if (estado === 'VERIFICANDO') {
    const aVerif = a.verificado ? 1 : 0;
    const bVerif = b.verificado ? 1 : 0;
    if (aVerif !== bVerif) {
      return bVerif - aVerif; // Verificados (1) primero
    }
  }
  if (estado === 'EN_ATENCION') {
    const aApoyo = a.apoyoSolicitado ? (a.requiereCuadrillaAdicional ? 2 : 1) : 0;
    const bApoyo = b.apoyoSolicitado ? (b.requiereCuadrillaAdicional ? 2 : 1) : 0;
    if (aApoyo !== bApoyo) {
      return bApoyo - aApoyo; // Cuadrilla adicional (2) > Apoyo simple (1) > Normal (0)
    }
    const aFin = a.faenasCuadrillaCompletadas ? 1 : 0;
    const bFin = b.faenasCuadrillaCompletadas ? 1 : 0;
    if (aFin !== bFin) {
      return bFin - aFin; // Faenas finalizadas (1) primero
    }
  }
  return 0;
}

export function ordenarIncidentesColumna(
  incidentes: IncidenteResumen[],
  estado: EstadoIncidente,
  ordenNivelAmenaza: OrdenNivelAmenaza = 'prioridad'
): IncidenteResumen[] {
  if (ordenNivelAmenaza !== 'prioridad' && estado !== 'VERIFICANDO' && estado !== 'EN_ATENCION') {
    return incidentes;
  }

  return [...incidentes].sort((a, b) => {
    if (ordenNivelAmenaza === 'prioridad') {
      const porPrioridad = compararPrioridadDescendente(a.prioridad, b.prioridad);
      if (porPrioridad !== 0) {
        return porPrioridad;
      }
    }
    const porCriterioOperativo = compararIncidentesPorCriterioOperativo(a, b, estado);
    if (porCriterioOperativo !== 0) {
      return porCriterioOperativo;
    }
    return new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime();
  });
}

export function useIncidentesKanban(options?: UseIncidentesKanbanOptions | string) {
  const toast = useOptionalToast();
  const optionsObj: UseIncidentesKanbanOptions = useMemo(
    () => (typeof options === 'string' ? { initialUserId: options } : options || {}),
    [options]
  );
  const initialUserId = optionsObj.initialUserId;
  const enabled = optionsObj.enabled ?? true;
  const esRestringidoACuadrante = optionsObj.esRestringidoACuadrante ?? false;
  const cuadranteRestringidoId = optionsObj.cuadranteRestringidoId ?? null;
  const ocultarReportados = optionsObj.ocultarReportados ?? false;
  const puedeGestionarSolicitudesApoyo =
    optionsObj.puedeGestionarSolicitudesApoyo ?? false;

  const onMisionRechazadaRef = useRef(optionsObj.onMisionRechazada);
  useEffect(() => {
    onMisionRechazadaRef.current = optionsObj.onMisionRechazada;
  }, [optionsObj.onMisionRechazada]);

  const onMisionAceptadaRef = useRef(optionsObj.onMisionAceptada);
  useEffect(() => {
    onMisionAceptadaRef.current = optionsObj.onMisionAceptada;
  }, [optionsObj.onMisionAceptada]);

  const toastAceptacionRef = useRef<Map<string, number>>(new Map());

  const onCuadrillaActualizadaRef = useRef(optionsObj.onCuadrillaActualizada);
  useEffect(() => {
    onCuadrillaActualizadaRef.current = optionsObj.onCuadrillaActualizada;
  }, [optionsObj.onCuadrillaActualizada]);

  const onMisionActualizadaRef = useRef(optionsObj.onMisionActualizada);
  useEffect(() => {
    onMisionActualizadaRef.current = optionsObj.onMisionActualizada;
  }, [optionsObj.onMisionActualizada]);

  const onMisionApoyoSolicitadoRef = useRef(optionsObj.onMisionApoyoSolicitado);
  useEffect(() => {
    onMisionApoyoSolicitadoRef.current = optionsObj.onMisionApoyoSolicitado;
  }, [optionsObj.onMisionApoyoSolicitado]);

  const onRecursoActualizadoRef = useRef(optionsObj.onRecursoActualizado);
  useEffect(() => {
    onRecursoActualizadoRef.current = optionsObj.onRecursoActualizado;
  }, [optionsObj.onRecursoActualizado]);

  const onAsistenciaSocialCreadaRef = useRef(optionsObj.onAsistenciaSocialCreada);
  useEffect(() => {
    onAsistenciaSocialCreadaRef.current = optionsObj.onAsistenciaSocialCreada;
  }, [optionsObj.onAsistenciaSocialCreada]);

  const onAsistenciaSocialActualizadaRef = useRef(optionsObj.onAsistenciaSocialActualizada);
  useEffect(() => {
    onAsistenciaSocialActualizadaRef.current = optionsObj.onAsistenciaSocialActualizada;
  }, [optionsObj.onAsistenciaSocialActualizada]);
  let sessionUserId: string | undefined;
  let sessionSetUser: ((id: string) => void) | undefined;
  try {
    const session = useSimulatedSession();
    sessionUserId = session.usuarioActivo.id;
    sessionSetUser = session.cambiarUsuarioPorId;
  } catch {
    // Modo fallback en pruebas unitarias fuera del provider
  }

  const [localUserId, setLocalUserId] = useState<string>(
    initialUserId || sessionUserId || DEFAULT_ENCARGADO_ID
  );

  const userId = sessionUserId || localUserId;
  const setUserId = sessionSetUser || setLocalUserId;
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);

  const [columnas, setColumnas] = useState<Record<EstadoIncidente, IncidenteResumen[]>>({
    REPORTADO: [],
    DERIVADO_CUADRANTE: [],
    VERIFICANDO: [],
    EN_ATENCION: [],
    RESUELTO: [],
    NO_ABORDABLE: [],
  });

  const columnasRef = useRef(columnas);
  useEffect(() => {
    columnasRef.current = columnas;
  }, [columnas]);

  const reportesContadosRef = useRef<Set<string>>(new Set());

  const [paginacionColumna, setPaginacionColumna] = useState<
    Record<EstadoIncidente, PaginacionMeta | null>
  >({
    REPORTADO: null,
    DERIVADO_CUADRANTE: null,
    VERIFICANDO: null,
    EN_ATENCION: null,
    RESUELTO: null,
    NO_ABORDABLE: null,
  });

  const [cargandoColumna, setCargandoColumna] = useState<Record<EstadoIncidente, boolean>>({
    REPORTADO: false,
    DERIVADO_CUADRANTE: false,
    VERIFICANDO: false,
    EN_ATENCION: false,
    RESUELTO: false,
    NO_ABORDABLE: false,
  });

  const [filtros, setFiltros] = useState<FiltrosKanban>({
    busqueda: '',
    cuadrante: 'TODAS',
    estado: 'TODOS',
    prioridad: '',
    tipoAfectacion: '',
    fuenteOrigen: '',
  });

  const ordenNivelAmenaza: OrdenNivelAmenaza =
    filtros.ordenNivelAmenaza === 'operativo' ? 'operativo' : 'prioridad';
  const ordenNivelAmenazaRef = useRef<OrdenNivelAmenaza>(ordenNivelAmenaza);
  useEffect(() => {
    ordenNivelAmenazaRef.current = ordenNivelAmenaza;
  }, [ordenNivelAmenaza]);

  useAplicarCuadranteInicial({
    onAplicar: ({ cuadranteId, cuadranteNombre }) => {
      const nombreEnSelect =
        resolverNombreCuadranteEnOpciones(cuadranteNombre, NOMBRES_CUADRANTES_ESTANDAR) || 'TODAS';
      setFiltros((prev) => {
        if (prev.cuadranteId || (prev.cuadrante && prev.cuadrante !== 'TODAS')) {
          return prev;
        }
        return {
          ...prev,
          cuadrante: nombreEnSelect,
          cuadranteId,
        };
      });
    },
  });

  const [incidenteSeleccionadoId, setIncidenteSeleccionadoId] = useState<string | null>(null);
  const [trazabilidadPorIncidente, setTrazabilidadPorIncidente] = useState<
    Record<string, EstadoTrazabilidadNotificacion>
  >({});

  useEffect(() => {
    let activo = true;
    queueMicrotask(() => {
      if (activo) {
        setTrazabilidadPorIncidente(getSnapshotTrazabilidadIncidentes());
      }
    });
    const unsubscribe = subscribeTrazabilidad(() => {
      if (activo) {
        setTrazabilidadPorIncidente(getSnapshotTrazabilidadIncidentes());
      }
    });
    return () => {
      activo = false;
      unsubscribe();
    };
  }, []);

  // Columnas visibles según el filtro de Estado y alcance territorial
  const estadosVisibles: EstadoIncidente[] = useMemo(() => {
    const base = ocultarReportados
      ? ESTADOS_KANBAN.filter((e) => e !== 'REPORTADO')
      : ESTADOS_KANBAN;
    if (filtros.estado && filtros.estado !== 'TODOS') {
      const match = base.find((e) => e === filtros.estado);
      if (match) return [match];
    }
    return base;
  }, [filtros.estado, ocultarReportados]);

  const errorRangoFechas = useMemo(
    () =>
      validarRangoFechasFiltrosSupervisor(
        filtros.fechaDesde ?? '',
        filtros.fechaHasta ?? ''
      ),
    [filtros.fechaDesde, filtros.fechaHasta]
  );

  // Carga inicial o recarga completa por columnas
  const ejecutarConsulta = useCallback(
    async (mostrarCargando: boolean = false) => {
      if (!enabled) {
        setCargando(false);
        return;
      }
      if (errorRangoFechas) {
        setCargando(false);
        return;
      }
      if (mostrarCargando) {
        setCargando(true);
        setError(null);
        setEsForbidden(false);
      }

      try {
        const cuadranteIdResuelta =
          (esRestringidoACuadrante && cuadranteRestringidoId
            ? cuadranteRestringidoId
            : undefined) ||
          filtros.cuadranteId?.trim() ||
          catalogosService.resolverCuadranteId(filtros.cuadrante) ||
          undefined;

        const baseEstados = ocultarReportados
          ? ESTADOS_KANBAN.filter((e) => e !== 'REPORTADO')
          : ESTADOS_KANBAN;
        const columnasAConsultar =
          filtros.estado &&
          filtros.estado !== 'TODOS' &&
          baseEstados.includes(filtros.estado as EstadoIncidente)
            ? [filtros.estado as EstadoIncidente]
            : baseEstados;

        const promesas = columnasAConsultar.map((estado) =>
          listarIncidentes(
            {
              page: 1,
              limit: 20,
              estado,
              cuadranteId: cuadranteIdResuelta,
              fuenteOrigen: (filtros.fuenteOrigen as ListarIncidentesQuery['fuenteOrigen']) || undefined,
              prioridad: filtros.prioridad || undefined,
              tipoAfectacion: filtros.tipoAfectacion || undefined,
              busqueda: filtros.busqueda.trim() || undefined,
              soloHoy: filtros.soloHoy ? true : undefined,
              fechaDesde: !filtros.soloHoy && filtros.fechaDesde ? filtros.fechaDesde : undefined,
              fechaHasta: !filtros.soloHoy && filtros.fechaHasta ? filtros.fechaHasta : undefined,
              eventoAtpId: filtros.eventoAtpId || undefined,
              ...(ordenNivelAmenaza === 'prioridad'
                ? { ordenarPor: 'prioridad' as const, orden: 'desc' as const }
                : {}),
            },
            userId
          )
        );

        const resultados = await Promise.all(promesas);

        // Verificar si hubo 403 en alguna petición
        const prohibido = resultados.find((r) => r.codigoError === 403);
        if (prohibido) {
          setEsForbidden(true);
          setError(prohibido.mensaje);
          setCargando(false);
          return;
        }

        // Verificar si hubo errores de servidor/red (evitar mostrar tablero vacío silenciosamente)
        const fallidos = resultados.filter((r) => !r.exito);
        if (fallidos.length > 0) {
          setError(
            fallidos[0].mensaje ||
              'Error al cargar los incidentes del tablero. Intente nuevamente.'
          );
          if (fallidos.length === resultados.length) {
            return;
          }
        }

        const nuevasColumnas: Record<EstadoIncidente, IncidenteResumen[]> = {
          REPORTADO: [],
          DERIVADO_CUADRANTE: [],
          VERIFICANDO: [],
          EN_ATENCION: [],
          RESUELTO: [],
          NO_ABORDABLE: [],
        };

        const nuevasPaginaciones: Record<EstadoIncidente, PaginacionMeta | null> = {
          REPORTADO: null,
          DERIVADO_CUADRANTE: null,
          VERIFICANDO: null,
          EN_ATENCION: null,
          RESUELTO: null,
          NO_ABORDABLE: null,
        };

        columnasAConsultar.forEach((estado, idx) => {
          const res = resultados[idx];
          if (res.exito) {
            nuevasColumnas[estado] = res.incidentes;
            nuevasPaginaciones[estado] = res.paginacion || null;
          }
        });

        // Sanitización defensiva: Si un incidente posee una misión EN_CURSO (aceptada en terreno),
        // debe ubicarse inequívocamente en la columna VERIFICANDO (En Verificación)
        if (nuevasColumnas.REPORTADO && nuevasColumnas.REPORTADO.length > 0) {
          const aMoverAVerificando: IncidenteResumen[] = [];
          nuevasColumnas.REPORTADO = nuevasColumnas.REPORTADO.filter((inc) => {
            if (
              inc.tieneMisionEnCurso &&
              inc.estado !== 'NO_ABORDABLE' &&
              inc.estado !== 'RESUELTO'
            ) {
              aMoverAVerificando.push({ ...inc, estado: 'VERIFICANDO' });
              return false;
            }
            return true;
          });
          if (aMoverAVerificando.length > 0) {
            const idsEnVerificando = new Set(nuevasColumnas.VERIFICANDO.map((i) => i.id));
            const nuevosEnVerificando = aMoverAVerificando.filter(
              (inc) => !idsEnVerificando.has(inc.id)
            );
            nuevasColumnas.VERIFICANDO = ordenarIncidentesColumna(
              [...nuevosEnVerificando, ...nuevasColumnas.VERIFICANDO],
              'VERIFICANDO',
              ordenNivelAmenaza
            );
            if (nuevasPaginaciones.REPORTADO) {
              nuevasPaginaciones.REPORTADO = {
                ...nuevasPaginaciones.REPORTADO,
                total: Math.max(0, nuevasPaginaciones.REPORTADO.total - aMoverAVerificando.length),
              };
            }
            if (nuevasPaginaciones.VERIFICANDO && nuevosEnVerificando.length > 0) {
              nuevasPaginaciones.VERIFICANDO = {
                ...nuevasPaginaciones.VERIFICANDO,
                total: nuevasPaginaciones.VERIFICANDO.total + nuevosEnVerificando.length,
              };
            }
          }
        }

        // Hidratar store de trazabilidad con la misión más reciente proyectada por REST
        resultados.forEach((res) => {
          if (!res.exito) return;
          res.incidentes.forEach((inc) => {
            if (inc.trazabilidadMisionId && inc.trazabilidadNotificacion) {
              setTrazabilidadEstado(
                inc.trazabilidadMisionId,
                inc.trazabilidadNotificacion,
                inc.id,
                {
                  tipoUnidad: inc.trazabilidadTipoUnidad ?? undefined,
                  reemplazarMisionActiva: true,
                }
              );
            } else if (!inc.tieneMisionDespachada) {
              limpiarTrazabilidadIncidente(inc.id);
            }
          });
        });

        // Preservar la marca local de misión despachada mientras el backend la propaga
        setColumnas((prev) => {
          const preservadas: Record<EstadoIncidente, IncidenteResumen[]> = { ...nuevasColumnas };
          ESTADOS_KANBAN.forEach((estado) => {
            preservadas[estado] = ordenarIncidentesColumna(
              nuevasColumnas[estado].map((inc) => {
                const previo = prev[estado]?.find((p) => p.id === inc.id);
                return previo?.tieneMisionDespachada
                  ? { ...inc, tieneMisionDespachada: true }
                  : inc;
              }),
              estado,
              ordenNivelAmenaza
            );
          });
          return preservadas;
        });
        setPaginacionColumna(nuevasPaginaciones);
      } catch {
        setError('Error al conectar con el servidor.');
      } finally {
        setCargando(false);
      }
    },
    [
      filtros,
      ordenNivelAmenaza,
      userId,
      enabled,
      errorRangoFechas,
      esRestringidoACuadrante,
      cuadranteRestringidoId,
      ocultarReportados,
    ]
  );

  const cargarTablero = useCallback(() => {
    return ejecutarConsulta(true);
  }, [ejecutarConsulta]);

  const ejecutarConsultaRef = useRef(ejecutarConsulta);
  useEffect(() => {
    ejecutarConsultaRef.current = ejecutarConsulta;
  }, [ejecutarConsulta]);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const timer = setTimeout(() => {
      ejecutarConsulta(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [ejecutarConsulta, enabled]);

  // Cargar más registros en una columna específica (Paginación histórica)
  const cargarMas = useCallback(
    async (estado: EstadoIncidente) => {
      if (errorRangoFechas) return;
      const meta = paginacionColumna[estado];
      if (!meta || !meta.tieneSiguiente || cargandoColumna[estado]) return;

      setCargandoColumna((prev) => ({ ...prev, [estado]: true }));

      try {
        const cuadranteIdResuelta =
          (esRestringidoACuadrante && cuadranteRestringidoId
            ? cuadranteRestringidoId
            : undefined) ||
          filtros.cuadranteId?.trim() ||
          catalogosService.resolverCuadranteId(filtros.cuadrante) ||
          undefined;

        const res = await listarIncidentes(
          {
            page: meta.pagina + 1,
            limit: meta.limite,
            estado,
            cuadranteId: cuadranteIdResuelta,
            fuenteOrigen: (filtros.fuenteOrigen as ListarIncidentesQuery['fuenteOrigen']) || undefined,
            prioridad: filtros.prioridad || undefined,
            tipoAfectacion: filtros.tipoAfectacion || undefined,
            busqueda: filtros.busqueda.trim() || undefined,
            soloHoy: filtros.soloHoy ? true : undefined,
            fechaDesde: !filtros.soloHoy && filtros.fechaDesde ? filtros.fechaDesde : undefined,
            fechaHasta: !filtros.soloHoy && filtros.fechaHasta ? filtros.fechaHasta : undefined,
            eventoAtpId: filtros.eventoAtpId || undefined,
            ...(ordenNivelAmenaza === 'prioridad'
              ? { ordenarPor: 'prioridad' as const, orden: 'desc' as const }
              : {}),
          },
          userId
        );

        if (res.exito) {
          setColumnas((prev) => ({
            ...prev,
            [estado]: ordenarIncidentesColumna(
              [...prev[estado], ...res.incidentes],
              estado,
              ordenNivelAmenazaRef.current
            ),
          }));
          setPaginacionColumna((prev) => ({
            ...prev,
            [estado]: res.paginacion || null,
          }));
        }
      } finally {
        setCargandoColumna((prev) => ({ ...prev, [estado]: false }));
      }
    },
    [
      cargandoColumna,
      filtros,
      ordenNivelAmenaza,
      paginacionColumna,
      userId,
      errorRangoFechas,
      esRestringidoACuadrante,
      cuadranteRestringidoId,
    ]
  );

  const limpiarFiltros = useCallback(() => {
    setFiltros({
      busqueda: '',
      cuadrante: 'TODAS',
      estado: 'TODOS',
      prioridad: '',
      tipoAfectacion: '',
      fuenteOrigen: '',
      cuadranteId: undefined,
      soloHoy: false,
      fechaDesde: undefined,
      fechaHasta: undefined,
      eventoAtpId: undefined,
    });
  }, []);

  // Manejo de eventos de Socket en tiempo real
  const handleIncidenteCreado = useCallback(
    (payload: IncidenteCreadoPayload) => {
      if (ocultarReportados) return;
      const { datos } = payload;
      if (!datos || !datos.id) return;

      // Con un filtro de Evento ATP o rango de fechas activo se recarga el tablero
      // filtrado desde la API para no mostrar incidentes fuera de los criterios activos.
      if (filtros.eventoAtpId || filtros.fechaDesde || filtros.fechaHasta) {
        cargarTablero();
        optionsObj.onIncidenteCreadoSocket?.(payload);
        return;
      }

      // Resumen sintético para añadir a la columna REPORTADO
      const nuevoResumen: IncidenteResumen = {
        id: datos.id,
        codigo: datos.codigo,
        codigoSeguimiento: datos.codigo.replace('INC-', ''),
        tipoAfectacion: datos.tipoAfectacion,
        descripcion: null,
        direccion: datos.direccion,
        latitud: datos.latitud,
        longitud: datos.longitud,
        estado: 'REPORTADO',
        prioridad: datos.prioridad,
        requiereAsistenciaSocial: false,
        fuenteOrigen: 'CHATBOT',
        informanteNombre: null,
        cuadranteNombre: null,
        totalMisiones: 0,
        eventoAtpId: null,
        verificado: false,
        cuadrillaAceptada: false,
        apoyoSolicitado: false,
        requiereCuadrillaAdicional: false,
        creadoEn: datos.creadoEn,
        actualizadoEn: datos.creadoEn,
      };

      if (!columnasRef.current.REPORTADO.some((i) => i.id === nuevoResumen.id)) {
        columnasRef.current = {
          ...columnasRef.current,
          REPORTADO: ordenarIncidentesColumna(
            [nuevoResumen, ...columnasRef.current.REPORTADO],
            'REPORTADO',
            ordenNivelAmenazaRef.current
          ),
        };
      }

      setColumnas((prev) => {
        // Evitar duplicados si ya existe
        const yaExiste = prev.REPORTADO.some((i) => i.id === nuevoResumen.id);
        if (yaExiste) return prev;
        return {
          ...prev,
          REPORTADO: ordenarIncidentesColumna(
            [nuevoResumen, ...prev.REPORTADO],
            'REPORTADO',
            ordenNivelAmenazaRef.current
          ),
        };
      });

      setPaginacionColumna((prev) => {
        const metaActual = prev.REPORTADO;
        if (!metaActual) return prev;
        return {
          ...prev,
          REPORTADO: {
            ...metaActual,
            total: metaActual.total + 1,
          },
        };
      });

      optionsObj.onIncidenteCreadoSocket?.(payload);
    },
    [
      optionsObj,
      filtros.eventoAtpId,
      filtros.fechaDesde,
      filtros.fechaHasta,
      cargarTablero,
      ocultarReportados,
    ]
  );

  const handleIncidenteActualizado = useCallback(
    (payload: IncidenteActualizadoPayload) => {
      const { datos } = payload;
      if (!datos || !datos.id) return;

      const reporteIdClave = datos.reporteTerreno?.id
        ? `${datos.id}:${datos.reporteTerreno.id}`
        : null;
      const yaContado = reporteIdClave
        ? reportesContadosRef.current.has(reporteIdClave)
        : false;
      if (reporteIdClave) {
        reportesContadosRef.current.add(reporteIdClave);
      }

      let columnaOrigenDetectada: EstadoIncidente | null = null;
      let incPrevioDetectado: IncidenteResumen | undefined;

      for (const est of ESTADOS_KANBAN) {
        const incExistente = columnasRef.current[est].find((i) => i.id === datos.id);
        if (incExistente) {
          columnaOrigenDetectada = est;
          incPrevioDetectado = incExistente;
          break;
        }
      }
      const tipoAnteriorDetectado = incPrevioDetectado?.tipoAfectacion;

      setColumnas((prev) => {
        let incidenteEncontrado: IncidenteResumen | null = null;
        let columnaOrigen: EstadoIncidente | null = null;

        // Localizar el incidente en alguna de las columnas
        for (const est of ESTADOS_KANBAN) {
          const idx = prev[est].findIndex((i) => i.id === datos.id);
          if (idx !== -1) {
            columnaOrigen = est;
            const incActual = prev[est][idx];
            const esSintetico = Boolean(payload.esSintetico);
            const nuevaPrioridad =
              !esSintetico && datos.prioridad ? datos.prioridad : incActual.prioridad;
            const huboCambioPrioridad = Boolean(
              !esSintetico && datos.prioridad && datos.prioridad !== incActual.prioridad
            );
            const nuevaPrioridadSugerida =
              datos.prioridadSugerida !== undefined
                ? datos.prioridadSugerida
                : incActual.prioridadSugerida;
            const nuevaJustificacionPrioridad =
              datos.justificacionPrioridad !== undefined
                ? datos.justificacionPrioridad
                : incActual.justificacionPrioridad;
            const nuevoTipo = datos.tipoAfectacion || incActual.tipoAfectacion;
            const huboCambioTipologia = fueTipologiaModificada(
              incActual.tipoAfectacion,
              datos.tipoAfectacion
            );
            const reclasificado = Boolean(
              huboCambioTipologia ||
              incActual.reclasificadoEnTerreno
            );
            const esRetornoVerificandoDesdeAtencion =
              est === 'EN_ATENCION' && datos.nuevoEstado === 'VERIFICANDO';
            const esRetornoAReportado =
              est !== 'REPORTADO' && datos.nuevoEstado === 'REPORTADO';
            const esTransicionAVerificando =
              datos.nuevoEstado === 'VERIFICANDO' && est === 'REPORTADO';
            const yaContabaMision = Boolean(
              incActual.tieneMisionDespachada || (incActual.totalMisiones || 0) > 0
            );

            const totalReportesPrevios = Number(incActual.totalReportesTerreno ?? 0);
            const nuevoTotalReportes = datos.reporteTerreno
              ? yaContado
                ? Math.max(
                    Number(datos.reporteTerreno.versionReporte || 1),
                    totalReportesPrevios
                  )
                : Math.max(
                    Number(datos.reporteTerreno.versionReporte || 1),
                    totalReportesPrevios + 1
                  )
              : totalReportesPrevios;

            const esCierreNoAbordable = datos.nuevoEstado === 'NO_ABORDABLE';
            const esCierreCuadrilla = esReporteCierreCuadrilla(datos.reporteTerreno);
            const esApoyoCuadrillaReporte = esSolicitudApoyoCuadrilla(datos.reporteTerreno);
            const esDespachoPendienteCuadrilla = datos.cuadrillaAceptada === false;
            // H68: El cierre de cuadrilla nunca cierra automáticamente el incidente a RESUELTO (espera H86)
            const estadoDestinoResuelto: EstadoIncidente =
              esCierreCuadrilla && datos.nuevoEstado === 'RESUELTO'
                ? (incActual.estado === 'EN_ATENCION' ? 'EN_ATENCION' : incActual.estado)
                : datos.nuevoEstado;
            const esInicioNuevaMision =
              !esCierreCuadrilla &&
              !esCierreNoAbordable &&
              !esDespachoPendienteCuadrilla &&
              (Boolean(payload.esSintetico) ||
                (datos.cuadrillaAceptada === true && !incActual.cuadrillaAceptada) ||
                (estadoDestinoResuelto === 'EN_ATENCION' && est !== 'EN_ATENCION') ||
                (estadoDestinoResuelto === 'VERIFICANDO' && est === 'REPORTADO'));
            const dictamenResuelto =
              datos.dictamen ??
              datos.reporteTerreno?.dictamen ??
              incActual.dictamenTerreno ??
              (esCierreNoAbordable ? 'NO_ABORDABLE' : undefined);
            const esCierreVerificacion =
              esCierreNoAbordable ||
              dictamenResuelto === 'REQUIERE_CUADRILLA' ||
              datos.reporteTerreno?.tipoReporte === 'VERIFICACION_CIERRE';
            const motivoNoAbordableResuelto =
              datos.motivoNoAbordable !== undefined
                ? datos.motivoNoAbordable
                : datos.reporteTerreno?.motivoNoAbordable !== undefined
                  ? datos.reporteTerreno.motivoNoAbordable
                  : incActual.motivoNoAbordable;
            const fechaCierreResuelta =
              esCierreCuadrilla
                ? incActual.fechaCierre
                : datos.fechaCierre !== undefined
                  ? datos.fechaCierre
                  : incActual.fechaCierre;

            const nuevoVerificado =
              datos.verificado !== undefined
                ? datos.verificado
                : esCierreNoAbordable
                  ? true
                  : esSintetico
                    ? Boolean(incActual.verificado)
                    : Boolean(
                        incActual.verificado ||
                          esRetornoVerificandoDesdeAtencion ||
                          datos.reporteTerreno ||
                          huboCambioTipologia ||
                          datos.justificacion
                      );

            const nuevaJustificacionReclasificacion =
              !esSintetico && !datos.reporteTerreno && (huboCambioTipologia || datos.justificacion)
                ? datos.justificacion || incActual.justificacionReclasificacion
                : incActual.justificacionReclasificacion;

            const esEventoEnAtencionSinReporte =
              estadoDestinoResuelto === 'EN_ATENCION' &&
              !datos.reporteTerreno &&
              !esCierreCuadrilla &&
              !esCierreNoAbordable;
            const esAceptacionEnAtencion =
              estadoDestinoResuelto === 'EN_ATENCION' &&
              (datos.cuadrillaAceptada === true ||
                datos.tieneMisionEnCurso === true ||
                (payload.esSintetico === true && !datos.reporteTerreno));
            const esDespachoEnAtencion =
              esEventoEnAtencionSinReporte && !esAceptacionEnAtencion;
            const totalMisionesActual = Number(incActual.totalMisiones ?? 0);

            incidenteEncontrado = {
              ...incActual,
              estado: estadoDestinoResuelto,
              prioridad: nuevaPrioridad,
              prioridadSugerida: nuevaPrioridadSugerida,
              justificacionPrioridad: nuevaJustificacionPrioridad,
              totalReportesTerreno: nuevoTotalReportes,
              requiereAsistenciaSocial:
                datos.requiereAsistenciaSocial !== undefined
                  ? datos.requiereAsistenciaSocial
                  : datos.reporteTerreno?.requiereAsistenciaSocial !== undefined
                    ? datos.reporteTerreno.requiereAsistenciaSocial
                    : incActual.requiereAsistenciaSocial,
              tipoAfectacion: nuevoTipo,
              tipoIncidenteId: datos.tipoIncidenteId || incActual.tipoIncidenteId,
              verificado: nuevoVerificado,
              cambioPrioridadMotivo: huboCambioPrioridad
                ? nuevaJustificacionPrioridad ||
                  datos.justificacion ||
                  'Ajustada tras verificación presencial en terreno'
                : incActual.cambioPrioridadMotivo,
              faenasCuadrillaCompletadas:
                datos.faenasCuadrillaCompletadas !== undefined
                  ? datos.faenasCuadrillaCompletadas
                  : esCierreCuadrilla
                    ? true
                    : esInicioNuevaMision
                      ? false
                      : incActual.faenasCuadrillaCompletadas,
              estadoTerrenoFinal: esCierreCuadrilla
                ? datos.reporteTerreno?.estadoTerreno ?? incActual.estadoTerrenoFinal
                : incActual.estadoTerrenoFinal,
              horasHombreRegistradas: esCierreCuadrilla
                ? datos.reporteTerreno?.horasHombre ?? incActual.horasHombreRegistradas
                : incActual.horasHombreRegistradas,
              dictamenTerreno: dictamenResuelto,
              motivoNoAbordable: motivoNoAbordableResuelto,
              fechaCierre: fechaCierreResuelta,
              tieneMisionEnCurso:
                datos.tieneMisionEnCurso !== undefined
                  ? datos.tieneMisionEnCurso
                  : esCierreNoAbordable ||
                      esCierreCuadrilla ||
                      esCierreVerificacion ||
                      esDespachoPendienteCuadrilla ||
                      esRetornoVerificandoDesdeAtencion ||
                      esRetornoAReportado
                    ? false
                    : esAceptacionEnAtencion ||
                        esTransicionAVerificando ||
                        (esInicioNuevaMision && estadoDestinoResuelto !== 'EN_ATENCION')
                      ? true
                      : incActual.tieneMisionEnCurso,
              tieneMisionDespachada:
                esCierreNoAbordable ||
                esCierreCuadrilla ||
                esAceptacionEnAtencion ||
                esCierreVerificacion ||
                esTransicionAVerificando ||
                esRetornoVerificandoDesdeAtencion ||
                esRetornoAReportado
                  ? false
                  : esDespachoEnAtencion || esDespachoPendienteCuadrilla
                    ? true
                    : esInicioNuevaMision && estadoDestinoResuelto !== 'EN_ATENCION'
                      ? false
                      : incActual.tieneMisionDespachada,
              cuadrillaAceptada:
                datos.cuadrillaAceptada !== undefined
                  ? datos.cuadrillaAceptada
                  : esCierreCuadrilla ||
                      (esInicioNuevaMision && estadoDestinoResuelto === 'EN_ATENCION')
                    ? true
                    : incActual.cuadrillaAceptada,
              apoyoSolicitado:
                datos.apoyoSolicitado !== undefined
                  ? datos.apoyoSolicitado
                  : esApoyoCuadrillaReporte
                    ? true
                    : incActual.apoyoSolicitado,
              requiereCuadrillaAdicional:
                datos.apoyoSolicitado === false
                  ? false
                  : datos.requiereCuadrillaAdicional !== undefined
                    ? datos.requiereCuadrillaAdicional
                    : esApoyoCuadrillaReporte &&
                        datos.reporteTerreno?.requiereCuadrillaAdicional !== undefined
                      ? Boolean(datos.reporteTerreno.requiereCuadrillaAdicional) ||
                        Boolean(incActual.requiereCuadrillaAdicional)
                      : incActual.requiereCuadrillaAdicional,
              detalleApoyoRequerido:
                datos.apoyoSolicitado === false
                  ? null
                  : datos.detalleApoyoRequerido !== undefined
                    ? datos.detalleApoyoRequerido
                    : esApoyoCuadrillaReporte &&
                        datos.reporteTerreno?.detalleApoyoRequerido !== undefined
                      ? datos.reporteTerreno.detalleApoyoRequerido
                      : incActual.detalleApoyoRequerido,
              reclasificadoEnTerreno: reclasificado,
              justificacionReclasificacion: nuevaJustificacionReclasificacion,
              totalMisiones:
                esTransicionAVerificando && !yaContabaMision
                  ? 1
                  : esDespachoEnAtencion ||
                      (esInicioNuevaMision && estadoDestinoResuelto === 'EN_ATENCION')
                    ? Math.max(totalMisionesActual, 1)
                    : incActual.totalMisiones,
              ...(datos.eventoAsistenciaSocial !== undefined
                ? {
                    eventoAsistenciaSocial: datos.eventoAsistenciaSocial,
                    asistenciaSocial: datos.eventoAsistenciaSocial,
                  }
                : {}),
              actualizadoEn: datos.actualizadoEn || new Date().toISOString(),
            };
            break;
          }
        }

        if (!incidenteEncontrado) {
          return prev;
        }

        const estadoFinalColumna = incidenteEncontrado.estado;

        // Si el estado no cambió de columna, solo actualizarlo in situ y mantener orden de verificación
        if (columnaOrigen === estadoFinalColumna) {
          return {
            ...prev,
            [columnaOrigen]: ordenarIncidentesColumna(
              prev[columnaOrigen].map((i) =>
                i.id === datos.id ? incidenteEncontrado! : i
              ),
              columnaOrigen,
              ordenNivelAmenazaRef.current
            ),
          };
        }

        // Remover de la columna origen y agregar al inicio de la nueva columna
        return {
          ...prev,
          [columnaOrigen!]: prev[columnaOrigen!].filter((i) => i.id !== datos.id),
          [estadoFinalColumna]: ordenarIncidentesColumna(
            [incidenteEncontrado, ...prev[estadoFinalColumna]],
            estadoFinalColumna,
            ordenNivelAmenazaRef.current
          ),
        };
      });

      // Mantener columnasRef sincronizado ante ráfagas de eventos en el mismo lote React 19
      if (columnaOrigenDetectada && columnaOrigenDetectada !== datos.nuevoEstado && incPrevioDetectado) {
        columnasRef.current = {
          ...columnasRef.current,
          [columnaOrigenDetectada]: columnasRef.current[columnaOrigenDetectada].filter(
            (i) => i.id !== datos.id
          ),
          [datos.nuevoEstado]: [
            { ...incPrevioDetectado, estado: datos.nuevoEstado },
            ...columnasRef.current[datos.nuevoEstado],
          ],
        };
      }

      // Actualizar dinámicamente paginacionColumna si cambió de columna
      const estadoObjetivo =
        esReporteCierreCuadrilla(datos.reporteTerreno) && datos.nuevoEstado === 'RESUELTO'
          ? 'EN_ATENCION'
          : datos.nuevoEstado;
      if (columnaOrigenDetectada && columnaOrigenDetectada !== estadoObjetivo) {
        setPaginacionColumna((prev) => {
          const metaOrigen = prev[columnaOrigenDetectada!];
          const metaDestino = prev[estadoObjetivo];
          return {
            ...prev,
            [columnaOrigenDetectada!]: metaOrigen
              ? { ...metaOrigen, total: Math.max(0, metaOrigen.total - 1) }
              : null,
            [estadoObjetivo]: metaDestino
              ? { ...metaDestino, total: metaDestino.total + 1 }
              : {
                  total: 1,
                  pagina: 1,
                  limite: 20,
                  totalPaginas: 1,
                  tieneSiguiente: false,
                  tieneAnterior: false,
                },
          };
        });
      }

      const payloadEnriquecido: IncidenteActualizadoPayload =
        datos.tipoAnterior || !tipoAnteriorDetectado
          ? payload
          : {
              ...payload,
              datos: {
                ...datos,
                tipoAnterior: tipoAnteriorDetectado,
              },
            };

      if (datos.reporteTerreno) {
        optionsObj.onReporteTerrenoRecibido?.(payloadEnriquecido);
      } else {
        optionsObj.onIncidenteActualizadoSocket?.(payloadEnriquecido);
      }
    },
    [optionsObj]
  );

  // Función para mover un incidente de columna de forma inmediata e imperativa
  const moverIncidenteAEstado = useCallback(
    (
      incidenteId: string,
      nuevoEstado: EstadoIncidente,
      prioridad?: PrioridadIncidente,
      updatesParciales?: Partial<IncidenteResumen>
    ) => {
      const columnaOrigenDetectada =
        ESTADOS_KANBAN.find((est) =>
          columnasRef.current[est].some((i) => i.id === incidenteId)
        ) ?? null;

      setColumnas((prev) => {
        let incidenteEncontrado: IncidenteResumen | null = null;
        let columnaOrigen: EstadoIncidente | null = null;

        for (const est of ESTADOS_KANBAN) {
          const idx = prev[est].findIndex((i) => i.id === incidenteId);
          if (idx !== -1) {
            columnaOrigen = est;
            incidenteEncontrado = {
              ...prev[est][idx],
              estado: nuevoEstado,
              prioridad: prioridad || prev[est][idx].prioridad,
              tieneMisionDespachada:
                nuevoEstado === 'REPORTADO' ? prev[est][idx].tieneMisionDespachada : false,
              totalMisiones:
                nuevoEstado === 'VERIFICANDO' && est === 'REPORTADO'
                  ? Math.max(1, (prev[est][idx].totalMisiones || 0) + 1)
                  : prev[est][idx].totalMisiones,
              ...updatesParciales,
              actualizadoEn: new Date().toISOString(),
            };
            break;
          }
        }

        if (!incidenteEncontrado) return prev;

        if (columnaOrigen === nuevoEstado) {
          return {
            ...prev,
            [columnaOrigen]: ordenarIncidentesColumna(
              prev[columnaOrigen].map((i) =>
                i.id === incidenteId ? incidenteEncontrado! : i
              ),
              columnaOrigen
            ),
          };
        }

        return {
          ...prev,
          [columnaOrigen!]: prev[columnaOrigen!].filter((i) => i.id !== incidenteId),
          [nuevoEstado]: ordenarIncidentesColumna(
            [incidenteEncontrado, ...prev[nuevoEstado]],
            nuevoEstado
          ),
        };
      });

      // Sincronizar columnasRef inmediatamente para evitar doble conteo ante eventos consecutivos
      if (columnaOrigenDetectada && columnaOrigenDetectada !== nuevoEstado) {
        const incRef = columnasRef.current[columnaOrigenDetectada].find(
          (i) => i.id === incidenteId
        );
        if (incRef) {
          columnasRef.current = {
            ...columnasRef.current,
            [columnaOrigenDetectada]: columnasRef.current[columnaOrigenDetectada].filter(
              (i) => i.id !== incidenteId
            ),
            [nuevoEstado]: ordenarIncidentesColumna(
              [
                { ...incRef, estado: nuevoEstado, prioridad: prioridad || incRef.prioridad },
                ...columnasRef.current[nuevoEstado],
              ],
              nuevoEstado
            ),
          };
        }
      }

      // Actualizar contadores locales de paginación dinámicamente según origen y destino
      if (columnaOrigenDetectada && columnaOrigenDetectada !== nuevoEstado) {
        setPaginacionColumna((prev) => {
          const metaOrigen = prev[columnaOrigenDetectada];
          const metaDestino = prev[nuevoEstado];

          return {
            ...prev,
            [columnaOrigenDetectada]: metaOrigen
              ? { ...metaOrigen, total: Math.max(0, metaOrigen.total - 1) }
              : null,
            [nuevoEstado]: metaDestino
              ? { ...metaDestino, total: metaDestino.total + 1 }
              : {
                  total: 1,
                  pagina: 1,
                  limite: 20,
                  totalPaginas: 1,
                  tieneSiguiente: false,
                  tieneAnterior: false,
                },
          };
        });
      }
    },
    []
  );

  const handleMisionRechazada = useCallback(
    (payload: MisionRechazadaPayload) => {
      if (payload.incidenteId) {
        if (payload.misionId) {
          limpiarTrazabilidadMision(payload.misionId, payload.incidenteId);
        } else {
          limpiarTrazabilidadIncidente(payload.incidenteId);
        }

        const columnaOrigenDetectada =
          ESTADOS_KANBAN.find((est) =>
            columnasRef.current[est].some((i) => i.id === payload.incidenteId)
          ) ?? null;
        const incidentePrevio = columnaOrigenDetectada
          ? (columnasRef.current[columnaOrigenDetectada].find(
              (i) => i.id === payload.incidenteId
            ) ?? null)
          : null;
        const esRechazoCuadrilla =
          payload.tipoMision === 'ATENCION_CUADRILLA' ||
          Boolean(payload.cuadrillaId || payload.cuadrillaNombre);
        const estadoBackend =
          typeof payload.incidenteEstado === 'string'
            ? (payload.incidenteEstado.toUpperCase() as EstadoIncidente)
            : null;
        const columnaDestinoDetectada: EstadoIncidente =
          estadoBackend && ESTADOS_KANBAN.includes(estadoBackend)
            ? estadoBackend
            : esRechazoCuadrilla && incidentePrevio?.verificado
              ? 'VERIFICANDO'
              : 'REPORTADO';

        setColumnas((prev) => {
          let incidenteEncontrado: IncidenteResumen | null = null;
          let columnaOrigen: EstadoIncidente | null = null;
          let destinoFinal: EstadoIncidente | null = null;

          for (const est of ESTADOS_KANBAN) {
            const idx = prev[est].findIndex((i) => i.id === payload.incidenteId);
            if (idx !== -1) {
              const actual = prev[est][idx];
              const mantieneEnAtencion = estadoBackend === 'EN_ATENCION';
              const estadoDestino: EstadoIncidente = columnaDestinoDetectada;
              const limpiarTrazabilidadTarjeta =
                !mantieneEnAtencion ||
                !payload.misionId ||
                actual.trazabilidadMisionId === payload.misionId;
              incidenteEncontrado = {
                ...actual,
                estado: estadoDestino,
                tieneMisionDespachada: false,
                ...(limpiarTrazabilidadTarjeta
                  ? {
                      trazabilidadNotificacion: undefined,
                      trazabilidadMisionId: null,
                      trazabilidadTipoUnidad: null,
                    }
                  : {}),
                ...(esRechazoCuadrilla && !mantieneEnAtencion
                  ? { cuadrillaAceptada: false, tieneMisionEnCurso: false }
                  : {}),
                actualizadoEn: payload.rechazadoEn || new Date().toISOString(),
              };
              columnaOrigen = est;
              destinoFinal = estadoDestino;
              break;
            }
          }

          if (!incidenteEncontrado || !columnaOrigen || !destinoFinal) return prev;

          if (columnaOrigen === destinoFinal) {
            return {
              ...prev,
              [destinoFinal]: ordenarIncidentesColumna(
                prev[destinoFinal].map((i) =>
                  i.id === payload.incidenteId ? incidenteEncontrado! : i
                ),
                destinoFinal
              ),
            };
          }

          return {
            ...prev,
            [columnaOrigen]: prev[columnaOrigen].filter((i) => i.id !== payload.incidenteId),
            [destinoFinal]: ordenarIncidentesColumna(
              [incidenteEncontrado, ...prev[destinoFinal]],
              destinoFinal,
              ordenNivelAmenazaRef.current
            ),
          };
        });

        // Sincronizar columnasRef antes de que llegue el evento incidente:actualizado complementario de sgrai-api
        if (
          columnaOrigenDetectada &&
          columnaOrigenDetectada !== columnaDestinoDetectada &&
          incidentePrevio
        ) {
          columnasRef.current = {
            ...columnasRef.current,
            [columnaOrigenDetectada]: columnasRef.current[columnaOrigenDetectada].filter(
              (i) => i.id !== payload.incidenteId
            ),
            [columnaDestinoDetectada]: [
              {
                ...incidentePrevio,
                estado: columnaDestinoDetectada,
                tieneMisionDespachada: false,
                tieneMisionEnCurso: false,
              },
              ...columnasRef.current[columnaDestinoDetectada],
            ],
          };
        }

        if (!columnaOrigenDetectada) {
          void ejecutarConsultaRef.current(false);
        } else if (columnaOrigenDetectada !== columnaDestinoDetectada) {
          setPaginacionColumna((prev) => ({
            ...prev,
            [columnaDestinoDetectada]: prev[columnaDestinoDetectada]
              ? {
                  ...prev[columnaDestinoDetectada]!,
                  total: prev[columnaDestinoDetectada]!.total + 1,
                }
              : {
                  total: 1,
                  pagina: 1,
                  limite: 20,
                  totalPaginas: 1,
                  tieneSiguiente: false,
                  tieneAnterior: false,
                },
            [columnaOrigenDetectada]: prev[columnaOrigenDetectada]
              ? {
                  ...prev[columnaOrigenDetectada]!,
                  total: Math.max(0, prev[columnaOrigenDetectada]!.total - 1),
                }
              : null,
          }));
        }
      }

      onMisionRechazadaRef.current?.(payload);
    },
    []
  );

  const handleCuadrillaActualizada = useCallback(
    (payload: CuadrillaActualizadaPayload) => {
      onCuadrillaActualizadaRef.current?.(payload);
    },
    []
  );

  const notificarToastAceptacionCuadrilla = useCallback(
    (misionId: string, codigo?: string) => {
      const clave = misionId.trim();
      const ahora = Date.now();
      if (clave) {
        const ultimaVez = toastAceptacionRef.current.get(clave);
        if (ultimaVez && ahora - ultimaVez < 5000) {
          return;
        }
        toastAceptacionRef.current.set(clave, ahora);
      }

      const etiquetaMision = codigo?.trim() || misionId;
      toast?.showInfo(
        `La cuadrilla ha aceptado la asignación de la misión ${etiquetaMision}. El equipo se encuentra Ocupado y el incidente pasa a En Atención.`,
        'Asignación Aceptada por Cuadrilla'
      );
    },
    [toast]
  );

  const marcarCuadrillaEnTerreno = useCallback((incidenteId: string) => {
    setColumnas((prev) => ({
      ...prev,
      VERIFICANDO: prev.VERIFICANDO.map((inc) =>
        inc.id === incidenteId
          ? {
              ...inc,
              cuadrillaEnTerreno: true,
              tieneMisionEnCurso: true,
              cuadrillaAceptada: true,
            }
          : inc
      ),
      EN_ATENCION: prev.EN_ATENCION.map((inc) =>
        inc.id === incidenteId
          ? {
              ...inc,
              cuadrillaEnTerreno: true,
              tieneMisionEnCurso: true,
              cuadrillaAceptada: true,
            }
          : inc
      ),
    }));
  }, []);

  const handleMisionActualizada = useCallback(
    (payload: MisionActualizadaPayload) => {
      if (payload.incidenteId) {
        vincularMisionIncidente(payload.misionId, payload.incidenteId);
      }

      const estadoMisionPayload = payload.estado?.toUpperCase() ?? '';
      const esMisionCuadrillaPayload =
        payload.tipoMision === 'ATENCION_CUADRILLA' || Boolean(payload.cuadrillaId);

      // Cancelación de misión de cuadrilla: liberar bloqueo de resolución en la tarjeta.
      if (
        payload.incidenteId &&
        esMisionCuadrillaPayload &&
        estadoMisionPayload === 'CANCELADA'
      ) {
        setColumnas((prev) => {
          let encontrado = false;
          const siguiente = { ...prev };
          for (const estado of ESTADOS_KANBAN) {
            if (prev[estado].some((i) => i.id === payload.incidenteId)) {
              siguiente[estado] = prev[estado].map((inc) =>
                inc.id === payload.incidenteId
                  ? {
                      ...inc,
                      tieneMisionDespachada: false,
                      tieneMisionEnCurso: false,
                      cuadrillaAceptada: false,
                      actualizadoEn: payload.actualizadoEn || new Date().toISOString(),
                    }
                  : inc
              );
              encontrado = true;
            }
          }
          return encontrado ? siguiente : prev;
        });
        onMisionActualizadaRef.current?.(payload);
        return;
      }

      if (
        payload.estado?.toUpperCase() === 'COMPLETADA' &&
        payload.tipoMision === 'ATENCION_CUADRILLA' &&
        payload.incidenteId
      ) {
        const repIdClave = payload.reporteTerreno?.id
          ? `${payload.incidenteId}:${payload.reporteTerreno.id}`
          : null;
        const yaContado = repIdClave
          ? reportesContadosRef.current.has(repIdClave)
          : false;
        if (repIdClave) {
          reportesContadosRef.current.add(repIdClave);
        }

        setColumnas((prev) => {
          const idx = prev.EN_ATENCION.findIndex(
            (i) => i.id === payload.incidenteId
          );
          if (idx === -1) return prev;
          const actual = prev.EN_ATENCION[idx];
          const prevReportes = Number(actual.totalReportesTerreno ?? 0);
          const actualizado: IncidenteResumen = {
            ...actual,
            faenasCuadrillaCompletadas: true,
            tieneMisionEnCurso: false,
            tieneMisionDespachada: false,
            cuadrillaAceptada: true,
            estadoTerrenoFinal:
              payload.reporteTerreno?.estadoTerreno ?? actual.estadoTerrenoFinal,
            horasHombreRegistradas:
              typeof payload.reporteTerreno?.horasHombre === 'number'
                ? payload.reporteTerreno.horasHombre
                : actual.horasHombreRegistradas,
            totalReportesTerreno: yaContado
              ? Math.max(1, prevReportes)
              : actual.faenasCuadrillaCompletadas
                ? prevReportes
                : Math.max(1, prevReportes + 1),
            actualizadoEn: payload.fechaCierre || new Date().toISOString(),
          };
          const nuevaLista = prev.EN_ATENCION.map((item, i) =>
            i === idx ? actualizado : item
          );
          return {
            ...prev,
            EN_ATENCION: ordenarIncidentesColumna(
              nuevaLista,
              'EN_ATENCION',
              ordenNivelAmenazaRef.current
            ),
          };
        });
        onMisionActualizadaRef.current?.(payload);
        return;
      }

      const esMisionCuadrilla =
        Boolean(payload.cuadrillaId) || payload.tipoMision === 'ATENCION_CUADRILLA';
      const hitoNombre =
        typeof payload.hito === 'string' ? payload.hito : payload.hito?.hito;
      const hitoConfig = hitoNombre ? obtenerConfigHito(hitoNombre) : null;

      if (hitoConfig?.esLlegadaTerreno && esMisionCuadrilla) {
        const incId = payload.incidenteId || getIncidentePorMision(payload.misionId);
        if (incId) {
          marcarCuadrillaEnTerreno(incId);
        }
        onMisionActualizadaRef.current?.(payload);
        return;
      }

      const estadoMisionNormalizado = String(payload.estado ?? '').toUpperCase();
      const esAceptacion =
        Boolean(hitoConfig?.esAceptacion) ||
        ((estadoMisionNormalizado === 'EN_CURSO' ||
          estadoMisionNormalizado === 'EN_PROCESO') &&
          esMisionCuadrilla);

      if (esAceptacion) {
        if (payload.incidenteId && esMisionCuadrilla) {
          moverIncidenteAEstado(payload.incidenteId, 'EN_ATENCION', undefined, {
            cuadrillaAceptada: true,
            tieneMisionEnCurso: true,
            tieneMisionDespachada: false,
            faenasCuadrillaCompletadas: false,
          });
        }
        if (esMisionCuadrilla && !onMisionActualizadaRef.current) {
          notificarToastAceptacionCuadrilla(payload.misionId, payload.codigo);
        }
        onMisionAceptadaRef.current?.(payload);
      }

      onMisionActualizadaRef.current?.(payload);
    },
    [marcarCuadrillaEnTerreno, moverIncidenteAEstado, notificarToastAceptacionCuadrilla]
  );

  const handleRecursoActualizado = useCallback(
    (payload: RecursoActualizadoPayload) => {
      onRecursoActualizadoRef.current?.(payload);
    },
    []
  );

  const marcarIncidenteMisionDespachada = useCallback(
    (incidenteId: string, despachada: boolean = true) => {
      setColumnas((prev) => ({
        ...prev,
        REPORTADO: prev.REPORTADO.map((inc) =>
          inc.id === incidenteId ? { ...inc, tieneMisionDespachada: despachada } : inc
        ),
      }));
    },
    []
  );

  const marcarIncidenteDerivadoSocial = useCallback(
    (incidenteId: string, evento: ResumenAsistenciaSocialIncidente) => {
      setColumnas((prev) => {
        let modificado = false;
        const siguiente = { ...prev };
        for (const estado of ESTADOS_KANBAN) {
          const lista = prev[estado];
          if (lista.some((inc) => inc.id === incidenteId)) {
            siguiente[estado] = lista.map((inc) =>
              inc.id === incidenteId
                ? {
                    ...inc,
                    asistenciaSocial: {
                      ...inc.asistenciaSocial,
                      ...evento,
                    },
                    eventoAsistenciaSocial: {
                      ...(inc.eventoAsistenciaSocial ?? inc.asistenciaSocial),
                      ...evento,
                    },
                    actualizadoEn: evento.actualizadoEn || new Date().toISOString(),
                  }
                : inc
            );
            modificado = true;
          }
        }
        return modificado ? siguiente : prev;
      });
    },
    []
  );

  const handleAsistenciaSocialEvento = useCallback(
    (payload: AsistenciaSocialSocketPayload, esCreacion: boolean) => {
      if (payload.incidenteId) {
        marcarIncidenteDerivadoSocial(payload.incidenteId, {
          id: payload.id,
          codigo: payload.codigo || payload.id,
          estado: payload.estado,
          asistenteSocialId: payload.asistenteSocialId ?? null,
          asistenteSocialNombre: payload.asistenteSocialNombre ?? null,
          creadoEn: payload.creadoEn,
          actualizadoEn: payload.actualizadoEn,
        });
      }
      if (esCreacion) {
        onAsistenciaSocialCreadaRef.current?.(payload);
      } else {
        onAsistenciaSocialActualizadaRef.current?.(payload);
      }
    },
    [marcarIncidenteDerivadoSocial]
  );

  const handleAsistenciaSocialCreada = useCallback(
    (payload: AsistenciaSocialSocketPayload) => {
      handleAsistenciaSocialEvento(payload, true);
    },
    [handleAsistenciaSocialEvento]
  );

  const handleAsistenciaSocialActualizada = useCallback(
    (payload: AsistenciaSocialSocketPayload) => {
      handleAsistenciaSocialEvento(payload, false);
    },
    [handleAsistenciaSocialEvento]
  );

  const handleTrazabilidadActualizada = useCallback(
    (payload: NotificacionTrazabilidadPayload) => {
      if (!payload?.misionId) {
        return;
      }

      const tipoUnidadResuelto =
        payload.tipoUnidad ??
        (payload.cuadrillaId
          ? 'CUADRILLA'
          : payload.patrullaId
            ? 'PATRULLA'
            : undefined);

      const aplicarEnColumnas = (incId: string) => {
        setColumnas((prev) => {
          let cambio = false;
          const actualizado: Record<EstadoIncidente, IncidenteResumen[]> = { ...prev };
          (Object.keys(prev) as EstadoIncidente[]).forEach((est) => {
            actualizado[est] = prev[est].map((inc) => {
              if (inc.id !== incId) return inc;
              cambio = true;
              return {
                ...inc,
                trazabilidadNotificacion: payload.estado,
                trazabilidadMisionId: payload.misionId,
                ...(tipoUnidadResuelto
                  ? { trazabilidadTipoUnidad: tipoUnidadResuelto }
                  : {}),
              };
            });
          });
          return cambio ? actualizado : prev;
        });
      };

      const incIdConocido =
        payload.incidenteId ?? getIncidentePorMision(payload.misionId);
      if (incIdConocido) {
        aplicarEnColumnas(incIdConocido);
        return;
      }

      void obtenerDetalleMision(payload.misionId, userId)
        .then((res) => {
          const incId = res.exito ? res.datos?.incidente?.id : undefined;
          if (incId) {
            setTrazabilidadEstado(payload.misionId, payload.estado, incId, {
              tipoUnidad: tipoUnidadResuelto,
              reemplazarMisionActiva: true,
            });
            aplicarEnColumnas(incId);
          }
        })
        .catch(() => {
          // Ignorar fallo auxiliar de resolución de vínculo misión-incidente
        });
    },
    [userId]
  );

  useEventoAtpEliminadoSocket({
    enabled: !esForbidden,
    onEliminado: (payload) => {
      if (filtros.eventoAtpId === payload.id) {
        setFiltros((prev) => ({ ...prev, eventoAtpId: undefined }));
      }
    },
  });
  const handleMisionHitoRegistrado = useCallback(
    (payload: MisionHitoRegistradoPayload) => {
      const config = obtenerConfigHito(payload.hito);
      const etiquetaMision = payload.codigoMision?.trim() || payload.misionId;

      if (config.esLlegadaTerreno) {
        const incidenteIdResuelto =
          (payload as { incidenteId?: string }).incidenteId ||
          getIncidentePorMision(payload.misionId);

        if (incidenteIdResuelto) {
          marcarCuadrillaEnTerreno(incidenteIdResuelto);
        } else {
          obtenerDetalleMision(payload.misionId, userId)
            .then((res) => {
              const incId = res.datos?.incidente?.id;
              if (res.exito && incId) {
                vincularMisionIncidente(payload.misionId, incId);
                marcarCuadrillaEnTerreno(incId);
              }
            })
            .catch(() => {
              // Ignorar fallo auxiliar de resolución de vínculo misión-incidente
            });
        }

        toast?.showInfo(
          `La cuadrilla ha reportado su llegada a terreno para la misión ${etiquetaMision}.`,
          'Llegada a Terreno'
        );
        return;
      }

      if (config.esAceptacion) {
        notificarToastAceptacionCuadrilla(payload.misionId, payload.codigoMision);
      }
    },
    [marcarCuadrillaEnTerreno, notificarToastAceptacionCuadrilla, toast, userId]
  );

  const handleMisionApoyoSolicitado = useCallback(
    (payload: MisionApoyoSolicitadoPayload) => {
      const incidenteIdResuelto =
        payload.incidenteId || getIncidentePorMision(payload.misionId);

      if (incidenteIdResuelto) {
        setColumnas((prev) => {
          let huboCambio = false;
          const siguientes = { ...prev };

          for (const est of ESTADOS_KANBAN) {
            const idx = prev[est].findIndex((i) => i.id === incidenteIdResuelto);
            if (idx !== -1) {
              huboCambio = true;
              const actual = prev[est][idx];
              const apoyoActivo = Boolean(payload.requiereApoyoAdicional ?? true);
              const actualizado: IncidenteResumen = {
                ...actual,
                apoyoSolicitado: apoyoActivo,
                requiereCuadrillaAdicional: apoyoActivo
                  ? Boolean(payload.requiereCuadrillaAdicional)
                  : false,
                detalleApoyoRequerido: apoyoActivo
                  ? payload.detalleApoyoRequerido ?? actual.detalleApoyoRequerido ?? null
                  : null,
                actualizadoEn: payload.solicitadoEn || new Date().toISOString(),
              };
              const nuevaLista = prev[est].map((item, i) =>
                i === idx ? actualizado : item
              );
              siguientes[est] = ordenarIncidentesColumna(
                nuevaLista,
                est,
                ordenNivelAmenazaRef.current
              );
              break;
            }
          }

          return huboCambio ? siguientes : prev;
        });
      }

      onMisionApoyoSolicitadoRef.current?.(payload);
    },
    []
  );

  const { conectado, ultimoEvento } = useEncargadoKanbanSocket({
    onIncidenteCreado: handleIncidenteCreado,
    onIncidenteActualizado: handleIncidenteActualizado,
    onMisionRechazada: handleMisionRechazada,
    onMisionActualizada: handleMisionActualizada,
    onMisionHitoRegistrado: handleMisionHitoRegistrado,
    onMisionApoyoSolicitado: handleMisionApoyoSolicitado,
    onCuadrillaActualizada: handleCuadrillaActualizada,
    onRecursoActualizado: handleRecursoActualizado,
    onNotificacionTrazabilidadActualizada: handleTrazabilidadActualizada,
    onAsistenciaSocialCreada: handleAsistenciaSocialCreada,
    onAsistenciaSocialActualizada: handleAsistenciaSocialActualizada,
    onEventoAtpVinculado: optionsObj.onEventoAtpVinculado,
    onSolicitudApoyoCreada: optionsObj.onSolicitudApoyoCreada,
    onSolicitudApoyoActualizada: optionsObj.onSolicitudApoyoActualizada,
    esRestringidoACuadrante,
    cuadranteRestringidoId,
    puedeGestionarSolicitudesApoyo,
    enabled: !esForbidden,
  });

  // Métricas y totales
  const totalIncidentesVisibles = useMemo(() => {
    return Object.values(columnas).reduce((acc, col) => acc + col.length, 0);
  }, [columnas]);

  return {
    userId,
    setUserId,
    columnas,
    paginacionColumna,
    cargando: enabled ? cargando : false,
    cargandoColumna,
    error,
    esForbidden,
    filtros,
    setFiltros,
    errorRangoFechas,
    estadosVisibles,
    limpiarFiltros,
    cargarMas,
    recargar: cargarTablero,
    moverIncidenteAEstado,
    marcarIncidenteMisionDespachada,
    marcarIncidenteDerivadoSocial,
    conectado,
    ultimoEvento,
    totalIncidentesVisibles,
    incidenteSeleccionadoId,
    setIncidenteSeleccionadoId,
    trazabilidadPorIncidente,
  };
}
