'use client';

import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Eye, Loader2, RefreshCw } from 'lucide-react';
import { AuthContext } from '@/context/AuthContext';
import { usePuedeLeerIncidentesSupervisor } from '@/hooks/usePermisosMando';
import { useFiltrosSupervisor } from '@/hooks/useFiltrosSupervisor';
import {
  LIMITE_POR_DEFECTO_SUPERVISOR,
  OPCIONES_LIMITE_SUPERVISOR,
  useIncidentesSupervisor,
  type CampoOrdenIncidentesSupervisor,
} from '@/hooks/useIncidentesSupervisor';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import {
  incidentesService,
  type EstadoIncidente,
  type IncidenteResumen,
  type PrioridadIncidente,
} from '@/services/incidentesService';
import PageTitleCard from '@/components/common/PageTitleCard';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import { FilterSelect, type ActiveChipItem } from '@/components/common/filters';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import { BarraFiltrosSupervisor } from '@/components/supervisor/BarraFiltrosSupervisor';
import { OPCIONES_ESTADO_INCIDENTES_SUPERVISOR } from '@/types/supervisorFiltros';
import { formatearPrioridad, formatearTipologia } from '@/lib/utils/estadoUtils';
import { IncidentesSupervisorTabla } from './IncidentesSupervisorTabla';
import { SupervisorIncidenteDrawer } from './SupervisorIncidenteDrawer';
import styles from './IncidentesSupervisor.module.css';

export interface IncidentesSupervisorViewProps {
  /** Timestamp de referencia inyectable para pruebas deterministas de tiempo transcurrido */
  ahoraMsOverride?: number;
}

const ESTADOS_INCIDENTE_PERMITIDOS = OPCIONES_ESTADO_INCIDENTES_SUPERVISOR.map(
  (op) => op.valor
);

const OPCIONES_PRIORIDAD: Array<{ valor: '' | PrioridadIncidente; etiqueta: string }> = [
  { valor: '', etiqueta: 'Todas las prioridades' },
  { valor: 'CRITICA', etiqueta: 'Crítica' },
  { valor: 'ALTA', etiqueta: 'Alta' },
  { valor: 'MEDIA', etiqueta: 'Media' },
  { valor: 'BAJA', etiqueta: 'Baja' },
];

const PRIORIDADES_VALIDAS = new Set<string>(['CRITICA', 'ALTA', 'MEDIA', 'BAJA']);

export const IncidentesSupervisorView: React.FC<IncidentesSupervisorViewProps> = ({
  ahoraMsOverride,
}) => {
  const auth = useContext(AuthContext);
  const puedeLeer = usePuedeLeerIncidentesSupervisor();
  const cargandoSesion = Boolean(auth?.cargando);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    filtros: filtrosSupervisor,
    filtrosAplicados,
    errorRangoFechas,
    actualizarFiltro,
    limpiarFiltros: limpiarFiltrosUrl,
    hayFiltrosActivos: hayFiltrosSupervisorActivos,
  } = useFiltrosSupervisor({
    vista: 'incidentes',
    estadosPermitidos: ESTADOS_INCIDENTE_PERMITIDOS,
    clavesExtrasAlLimpiar: ['prioridad', 'tipoAfectacion'],
  });

  const prioridadRaw = (searchParams.get('prioridad') || '').trim().toUpperCase();
  const prioridad = (PRIORIDADES_VALIDAS.has(prioridadRaw) ? prioridadRaw : '') as
    | PrioridadIncidente
    | '';

  const tipoAfectacion = (searchParams.get('tipoAfectacion') || '').trim();

  const pageRaw = Number.parseInt(searchParams.get('page') || '1', 10);
  const paginaUrl = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1;

  const limitRaw = Number.parseInt(
    searchParams.get('limit') || String(LIMITE_POR_DEFECTO_SUPERVISOR),
    10
  );
  const limiteUrl = OPCIONES_LIMITE_SUPERVISOR.includes(limitRaw)
    ? limitRaw
    : LIMITE_POR_DEFECTO_SUPERVISOR;

  const [tiposAfectacion, setTiposAfectacion] = useState<string[]>([]);
  const [incidenteSeleccionado, setIncidenteSeleccionado] = useState<IncidenteResumen | null>(null);
  const [ahoraMsState, setAhoraMsState] = useState<number>(() => ahoraMsOverride ?? Date.now());
  const [ordenarPor, setOrdenarPor] = useState<CampoOrdenIncidentesSupervisor | undefined>(undefined);
  const [orden, setOrden] = useState<'asc' | 'desc'>('desc');

  const filtrosExternos = useMemo(
    () => ({
      cuadranteId: filtrosAplicados.cuadranteId,
      estado: (filtrosAplicados.estado || '') as EstadoIncidente | '',
      prioridad,
      tipoAfectacion,
      eventoAtpId: filtrosAplicados.eventoAtpId,
      busqueda: filtrosAplicados.busqueda,
      fechaDesde: filtrosAplicados.fechaDesde,
      fechaHasta: filtrosAplicados.fechaHasta,
      ordenarPor,
      orden,
      page: paginaUrl,
      limit: limiteUrl,
    }),
    [filtrosAplicados, prioridad, tipoAfectacion, ordenarPor, orden, paginaUrl, limiteUrl]
  );

  const {
    incidentes,
    meta,
    cargando,
    error,
    esForbidden,
    usaVentanaPorDefecto,
    recargar,
  } = useIncidentesSupervisor({
    enabled: !cargandoSesion && puedeLeer,
    filtrosExternos,
    errorRangoFechasExterno: errorRangoFechas,
  });

  const navegarConQueryExtra = useCallback(
    (actualizarParams: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      actualizarParams(params);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const manejarCambioPrioridad = useCallback(
    (nuevaPrioridad: string) => {
      navegarConQueryExtra((params) => {
        if (nuevaPrioridad) {
          params.set('prioridad', nuevaPrioridad);
        } else {
          params.delete('prioridad');
        }
        params.delete('page');
      });
    },
    [navegarConQueryExtra]
  );

  const manejarCambioTipoAfectacion = useCallback(
    (nuevoTipo: string) => {
      navegarConQueryExtra((params) => {
        if (nuevoTipo.trim()) {
          params.set('tipoAfectacion', nuevoTipo.trim());
        } else {
          params.delete('tipoAfectacion');
        }
        params.delete('page');
      });
    },
    [navegarConQueryExtra]
  );

  const manejarCambiarPagina = useCallback(
    (nuevaPagina: number) => {
      const paginaNormalizada = Math.max(1, Math.trunc(nuevaPagina));
      navegarConQueryExtra((params) => {
        if (paginaNormalizada > 1) {
          params.set('page', String(paginaNormalizada));
        } else {
          params.delete('page');
        }
      });
    },
    [navegarConQueryExtra]
  );

  const manejarCambiarLimite = useCallback(
    (nuevoLimite: number) => {
      navegarConQueryExtra((params) => {
        if (nuevoLimite !== LIMITE_POR_DEFECTO_SUPERVISOR) {
          params.set('limit', String(nuevoLimite));
        } else {
          params.delete('limit');
        }
        params.delete('page');
      });
    },
    [navegarConQueryExtra]
  );

  const opcionesTipologia = useMemo(() => {
    const lista = Array.from(new Set(tiposAfectacion.filter((t) => t.trim().length > 0)));
    if (tipoAfectacion && !lista.includes(tipoAfectacion)) {
      lista.unshift(tipoAfectacion);
    }
    return [
      { valor: '', etiqueta: 'Todas las tipologías' },
      ...lista.map((tipo) => ({ valor: tipo, etiqueta: formatearTipologia(tipo) })),
    ];
  }, [tiposAfectacion, tipoAfectacion]);

  const chipsAdicionales = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];
    if (prioridad) {
      chips.push({
        id: 'prioridad',
        etiqueta: 'Prioridad',
        valorVisible: formatearPrioridad(prioridad),
        onRemove: () => manejarCambioPrioridad(''),
      });
    }
    if (tipoAfectacion) {
      chips.push({
        id: 'tipoAfectacion',
        etiqueta: 'Tipología',
        valorVisible: formatearTipologia(tipoAfectacion),
        onRemove: () => manejarCambioTipoAfectacion(''),
      });
    }
    return chips;
  }, [prioridad, tipoAfectacion, manejarCambioPrioridad, manejarCambioTipoAfectacion]);

  const hayFiltrosAdicionalesActivos = Boolean(prioridad || tipoAfectacion);
  const hayFiltrosActivos = hayFiltrosSupervisorActivos || hayFiltrosAdicionalesActivos;

  // Catálogo de tipologías para el selector de filtro opcional
  useEffect(() => {
    if (cargandoSesion || !puedeLeer) return;
    let activo = true;
    void incidentesService.obtenerTiposAfectacion().then((tipos) => {
      if (activo && tipos.length > 0) {
        setTiposAfectacion(tipos);
      }
    });
    return () => {
      activo = false;
    };
  }, [cargandoSesion, puedeLeer]);

  // Refresco periódico cada 60 s del reloj para incidentes activos (solo si no hay override de pruebas)
  useEffect(() => {
    if (typeof ahoraMsOverride === 'number') return;
    const intervalId = setInterval(() => {
      setAhoraMsState(Date.now());
    }, 60000);
    return () => clearInterval(intervalId);
  }, [ahoraMsOverride]);

  const ahoraMs = ahoraMsOverride ?? ahoraMsState;

  if (cargandoSesion) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingBox} role="status" aria-live="polite">
          <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
          <span>Verificando permisos de supervisión...</span>
        </div>
      </div>
    );
  }

  if (!puedeLeer || esForbidden) {
    return (
      <div className={styles.pageContainer}>
        <AccesoDenegadoState
          rolUsuario={auth?.usuario?.rolNombre}
          modulo="el Listado Comunal de Incidentes"
          permisoRequerido="incidentes:leer"
          mensajePersonalizado="No posee el permiso requerido (incidentes:leer) para consultar el listado comunal de incidentes en modo supervisión."
          botonVolverHref="/gestion"
          botonVolverTexto="Volver al Inicio"
        />
      </div>
    );
  }

  return (
    <div className={styles.pageContainer} data-testid="vista-incidentes-supervisor">
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/gestion' },
          { label: 'Estratégico' },
          { label: 'Incidentes Comunales' },
        ]}
      />
      <PageTitleCard
        title="Listado Comunal de Incidentes"
        badge={
          <div className={styles.headerBadges}>
            <Chip variant="info" size="sm" icon={<Eye size={12} />}>
              Solo lectura
            </Chip>
            <Chip variant="neutral" size="sm" data-testid="badge-total-incidentes">
              {meta.total} {meta.total === 1 ? 'incidente' : 'incidentes'}
            </Chip>
          </div>
        }
        description="Consulta fidedigna del estado y avance de las emergencias comunales de Valdivia. Prioriza incidentes activos sobre cerrados y no permite alteraciones operativas."
      />

      <BarraFiltrosSupervisor
        vista="incidentes"
        titulo="Filtros de Incidentes Comunales"
        filtros={filtrosSupervisor}
        onCambioFiltro={actualizarFiltro}
        onLimpiarFiltros={limpiarFiltrosUrl}
        opcionesEstado={OPCIONES_ESTADO_INCIDENTES_SUPERVISOR}
        errorRangoFechas={errorRangoFechas}
        placeholderBusqueda="Buscar por código, folio, dirección, tipología o descripción..."
        cargando={cargando}
        onRefrescar={() => void recargar()}
        chipsAdicionales={chipsAdicionales}
        hayFiltrosAdicionalesActivos={hayFiltrosAdicionalesActivos}
        filtrosAdicionales={
          <>
            <FilterSelect
              id="supervisor-incidentes-prioridad"
              label="Prioridad:"
              value={prioridad}
              onChange={manejarCambioPrioridad}
              options={OPCIONES_PRIORIDAD}
              ariaLabel="Prioridad del incidente"
            />
            <FilterSelect
              id="supervisor-incidentes-tipologia"
              label="Tipología:"
              value={tipoAfectacion}
              onChange={manejarCambioTipoAfectacion}
              options={opcionesTipologia}
              ariaLabel="Tipología del incidente"
            />
          </>
        }
      />

      {!errorRangoFechas && usaVentanaPorDefecto && (
        <div className={styles.windowNotice} data-testid="aviso-ventana-defecto">
          <InlineNotice variant="info">
            Sin rango de fechas aplicado, se muestran <strong>todos los incidentes activos</strong>{' '}
            y los incidentes cerrados (<em>Resuelto</em> / <em>No abordable</em>) de los{' '}
            <strong>últimos 30 días</strong> (horario de Chile). Selecciona «Desde» y/o «Hasta»
            para consultar un período específico (máximo 366 días).
          </InlineNotice>
        </div>
      )}

      {error && !esForbidden && !cargando ? (
        <section
          className={styles.errorStateBox}
          aria-label="Error al cargar el listado de incidentes"
          data-testid="error-listado-supervisor"
        >
          <InlineNotice variant="error" title="No fue posible cargar el listado">
            {error}
          </InlineNotice>
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<RefreshCw size={14} />}
              onClick={recargar}
              data-testid="btn-reintentar-listado-supervisor"
            >
              Reintentar
            </Button>
          </div>
        </section>
      ) : (
        <section className={styles.tableSection} aria-label="Resultados de incidentes comunales">
          <IncidentesSupervisorTabla
            incidentes={incidentes}
            cargando={cargando}
            hayFiltrosActivos={hayFiltrosActivos}
            incidenteSeleccionadoId={incidenteSeleccionado?.id ?? null}
            ahoraMs={ahoraMs}
            onSeleccionarIncidente={setIncidenteSeleccionado}
            onLimpiarFiltros={() => {
              setOrdenarPor(undefined);
              limpiarFiltrosUrl();
            }}
            ordenarPor={ordenarPor}
            orden={orden}
            onOrdenar={(campo: CampoOrdenIncidentesSupervisor) => {
              const next = toggleSortDirection(
                ordenarPor ?? 'creadoEn',
                orden,
                campo,
                ['creadoEn', 'prioridad']
              );
              setOrdenarPor(next.field);
              setOrden(next.direction);
              navegarConQueryExtra((params) => {
                params.delete('page');
              });
            }}
          />

          {!cargando && meta.total > 0 && (
            <Pagination
              paginaActual={meta.page}
              totalPaginas={meta.totalPages}
              totalItems={meta.total}
              limite={meta.limit}
              opcionesLimite={OPCIONES_LIMITE_SUPERVISOR}
              onCambiarPagina={manejarCambiarPagina}
              onCambiarLimite={manejarCambiarLimite}
              nombreEntidad="incidentes"
            />
          )}
        </section>
      )}

      <SupervisorIncidenteDrawer
        incidenteResumen={incidenteSeleccionado}
        ahoraMs={ahoraMs}
        onCerrar={() => setIncidenteSeleccionado(null)}
      />
    </div>
  );
};

export default IncidentesSupervisorView;
