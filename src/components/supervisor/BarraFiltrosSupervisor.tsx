'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, Calendar, FilterX, RotateCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  type ActiveChipItem,
} from '@/components/common/filters';
import { useCatalogos } from '@/hooks/useCatalogos';
import { listarEventosAtp } from '@/services/eventosAtpService';
import type { EventoAtpResumen } from '@/types/eventoAtp';
import {
  contarFiltrosSupervisorActivos,
  type FiltrosSupervisorState,
  type OpcionEstadoSupervisor,
  type VistaSupervisor,
} from '@/types/supervisorFiltros';
import styles from './BarraFiltrosSupervisor.module.css';

export interface BarraFiltrosSupervisorProps {
  vista: VistaSupervisor;
  filtros: FiltrosSupervisorState;
  onCambioFiltro: <K extends keyof FiltrosSupervisorState>(
    campo: K,
    valor: FiltrosSupervisorState[K]
  ) => void;
  onLimpiarFiltros: () => void;
  opcionesEstado?: readonly OpcionEstadoSupervisor[];
  mostrarEstado?: boolean;
  errorRangoFechas?: string | null;
  placeholderBusqueda?: string;
  titulo?: string;
  cargando?: boolean;
  onRefrescar?: () => void;
  filtrosSuperiores?: React.ReactNode;
  filtrosAdicionales?: React.ReactNode;
  chipsAdicionales?: ActiveChipItem[];
  hayFiltrosAdicionalesActivos?: boolean;
  debounceBusquedaMs?: number;
  expandirSenal?: number;
}

export const BarraFiltrosSupervisor: React.FC<BarraFiltrosSupervisorProps> = ({
  vista,
  filtros,
  onCambioFiltro,
  onLimpiarFiltros,
  opcionesEstado = [],
  mostrarEstado = opcionesEstado.length > 0,
  errorRangoFechas = null,
  placeholderBusqueda = 'Buscar por código, descripción, unidad o sector...',
  titulo = 'Filtros de Supervisión',
  cargando = false,
  onRefrescar,
  filtrosSuperiores,
  filtrosAdicionales,
  chipsAdicionales = [],
  hayFiltrosAdicionalesActivos = false,
  debounceBusquedaMs = 0,
  expandirSenal = 0,
}) => {
  const { cuadrantes, resolverNombre } = useCatalogos();
  const [eventosAtp, setEventosAtp] = useState<EventoAtpResumen[]>([]);
  const [cargandoEventosAtp, setCargandoEventosAtp] = useState<boolean>(true);

  useEffect(() => {
    let montado = true;
    listarEventosAtp({ limit: 100 })
      .then((res) => {
        if (montado) {
          setEventosAtp(res.exito ? res.eventos : []);
        }
      })
      .catch(() => {
        if (montado) {
          setEventosAtp([]);
        }
      })
      .finally(() => {
        if (montado) {
          setCargandoEventosAtp(false);
        }
      });

    return () => {
      montado = false;
    };
  }, []);

  const opcionesCuadrante = [
    { valor: '', etiqueta: 'Todos los cuadrantes' },
    ...cuadrantes.map((cuadrante) => ({
      valor: cuadrante.id,
      etiqueta: cuadrante.nombre,
    })),
  ];

  const opcionesEstadoConTodas = [
    { valor: '', etiqueta: 'Todos los estados' },
    ...opcionesEstado,
  ];

  const etiquetaEventoFallback = cargandoEventosAtp
    ? 'Cargando Evento ATP...'
    : 'Evento ATP seleccionado';

  const eventoAtpSeleccionado = filtros.eventoAtpId
    ? eventosAtp.find((e) => e.id === filtros.eventoAtpId)
    : undefined;

  const opcionesEventoAtp = [
    { valor: '', etiqueta: 'Todos los Eventos ATP' },
    ...eventosAtp.map((evento) => ({
      valor: evento.id,
      etiqueta: `${evento.codigo} · ${evento.nombre}`,
    })),
    ...(filtros.eventoAtpId && !eventoAtpSeleccionado
      ? [{ valor: filtros.eventoAtpId, etiqueta: etiquetaEventoFallback }]
      : []),
  ];

  const chipsActivos: ActiveChipItem[] = [];

  if (filtros.busqueda.trim()) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${filtros.busqueda.trim()}"`,
      onRemove: () => onCambioFiltro('busqueda', ''),
    });
  }

  if (filtros.cuadranteId) {
    const nombreCuadrante =
      resolverNombre(filtros.cuadranteId) || filtros.cuadranteId;
    chipsActivos.push({
      id: 'cuadranteId',
      etiqueta: 'Cuadrante',
      valorVisible: nombreCuadrante,
      esCuadrante: true,
      onRemove: () => onCambioFiltro('cuadranteId', ''),
    });
  }

  if (mostrarEstado && filtros.estado) {
    const etiquetaEstado =
      opcionesEstado.find((op) => op.valor === filtros.estado)?.etiqueta ||
      filtros.estado;
    chipsActivos.push({
      id: 'estado',
      etiqueta: 'Estado',
      valorVisible: etiquetaEstado,
      onRemove: () => onCambioFiltro('estado', ''),
    });
  }

  if (filtros.fechaDesde) {
    chipsActivos.push({
      id: 'fechaDesde',
      etiqueta: 'Desde',
      valorVisible: filtros.fechaDesde,
      onRemove: () => onCambioFiltro('fechaDesde', ''),
    });
  }

  if (filtros.fechaHasta) {
    chipsActivos.push({
      id: 'fechaHasta',
      etiqueta: 'Hasta',
      valorVisible: filtros.fechaHasta,
      onRemove: () => onCambioFiltro('fechaHasta', ''),
    });
  }

  if (filtros.eventoAtpId) {
    chipsActivos.push({
      id: 'eventoAtpId',
      etiqueta: 'Evento ATP',
      valorVisible: eventoAtpSeleccionado
        ? `${eventoAtpSeleccionado.codigo} · ${eventoAtpSeleccionado.nombre}`
        : etiquetaEventoFallback,
      onRemove: () => onCambioFiltro('eventoAtpId', ''),
    });
  }

  const todosLosChips = [...chipsActivos, ...chipsAdicionales];
  const totalActivos =
    contarFiltrosSupervisorActivos(filtros, { incluirEstado: mostrarEstado }) +
    chipsAdicionales.length;
  const hayAlgunFiltroActivo = totalActivos > 0 || hayFiltrosAdicionalesActivos;

  const errorFechaId = `supervisor-filtros-${vista}-error-fecha`;

  return (
    <FilterBar
      titulo={titulo}
      storageKey={`sgrai_filtros_supervisor_${vista}`}
      totalFiltrosActivos={totalActivos}
      expandirSenal={expandirSenal}
      pinnedContent={
        filtrosSuperiores || todosLosChips.length > 0 ? (
          <>
            {filtrosSuperiores ? (
              <div className={styles.franjaSuperior}>{filtrosSuperiores}</div>
            ) : null}
            {todosLosChips.length > 0 ? (
              <ActiveFilterChips
                chips={todosLosChips}
                onClearAll={onLimpiarFiltros}
                clearAllText="Quitar todos"
              />
            ) : null}
          </>
        ) : undefined
      }
      headerActions={
        <div className={styles.accionesCabecera}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLimpiarFiltros}
            disabled={!hayAlgunFiltroActivo}
            aria-label="Limpiar Filtros"
          >
            <FilterX size={14} aria-hidden="true" />
            <span>Limpiar Filtros</span>
          </Button>

          {onRefrescar && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRefrescar}
              disabled={cargando}
              aria-label="Actualizar listado"
            >
              <RotateCw size={14} aria-hidden="true" />
              <span>{cargando ? 'Actualizando...' : 'Actualizar'}</span>
            </Button>
          )}
        </div>
      }
    >
      <div className={styles.gridFiltros}>
        <div className={styles.campoBusqueda}>
          <FilterSearchInput
            id={`supervisor-${vista}-busqueda`}
            label="Búsqueda libre:"
            value={filtros.busqueda}
            onChange={(valor) => onCambioFiltro('busqueda', valor)}
            placeholder={placeholderBusqueda}
            debounceMs={debounceBusquedaMs}
            maxLength={120}
            ariaLabel="Búsqueda libre de registros"
          />
        </div>

        <FilterSelect
          id={`supervisor-${vista}-cuadrante`}
          label="Cuadrante:"
          value={filtros.cuadranteId}
          onChange={(valor) => onCambioFiltro('cuadranteId', valor)}
          options={opcionesCuadrante}
          ariaLabel="Cuadrante"
        />

        {mostrarEstado && (
          <FilterSelect
            id={`supervisor-${vista}-estado`}
            label="Estado:"
            value={filtros.estado}
            onChange={(valor) => onCambioFiltro('estado', valor)}
            options={opcionesEstadoConTodas}
            ariaLabel="Estado de la entidad"
          />
        )}

        <div className={styles.campoFecha}>
          <label
            htmlFor={`supervisor-${vista}-fecha-desde`}
            className={styles.etiquetaFecha}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Fecha desde:</span>
          </label>
          <input
            id={`supervisor-${vista}-fecha-desde`}
            type="date"
            value={filtros.fechaDesde}
            max={filtros.fechaHasta || undefined}
            onChange={(e) => onCambioFiltro('fechaDesde', e.target.value)}
            className={`${styles.inputFecha} ${
              errorRangoFechas ? styles.inputFechaError : ''
            }`.trim()}
            aria-label="Fecha desde"
            aria-invalid={Boolean(errorRangoFechas)}
            aria-describedby={errorRangoFechas ? errorFechaId : undefined}
          />
        </div>

        <div className={styles.campoFecha}>
          <label
            htmlFor={`supervisor-${vista}-fecha-hasta`}
            className={styles.etiquetaFecha}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Fecha hasta:</span>
          </label>
          <input
            id={`supervisor-${vista}-fecha-hasta`}
            type="date"
            value={filtros.fechaHasta}
            min={filtros.fechaDesde || undefined}
            onChange={(e) => onCambioFiltro('fechaHasta', e.target.value)}
            className={`${styles.inputFecha} ${
              errorRangoFechas ? styles.inputFechaError : ''
            }`.trim()}
            aria-label="Fecha hasta"
            aria-invalid={Boolean(errorRangoFechas)}
            aria-describedby={errorRangoFechas ? errorFechaId : undefined}
          />
        </div>

        <FilterSelect
          id={`supervisor-${vista}-evento-atp`}
          label="Evento ATP:"
          value={filtros.eventoAtpId}
          onChange={(valor) => onCambioFiltro('eventoAtpId', valor)}
          options={opcionesEventoAtp}
          ariaLabel="Evento ATP vinculado"
        />

        {filtrosAdicionales}
      </div>

      {errorRangoFechas && (
        <div id={errorFechaId} className={styles.errorRango} role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{errorRangoFechas}</span>
        </div>
      )}
    </FilterBar>
  );
};

export default BarraFiltrosSupervisor;
