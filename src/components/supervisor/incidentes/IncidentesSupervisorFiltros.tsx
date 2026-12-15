'use client';

import React, { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  type ActiveChipItem,
} from '@/components/common/filters';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import type { CatalogoItem } from '@/types/catalogos';
import type { EstadoIncidente, PrioridadIncidente } from '@/services/incidentesService';
import type { FiltrosIncidentesSupervisor } from '@/hooks/useIncidentesSupervisor';
import { formatearEstado, formatearPrioridad, formatearTipologia } from '@/lib/utils/estadoUtils';
import styles from './IncidentesSupervisor.module.css';

export interface IncidentesSupervisorFiltrosProps {
  filtros: FiltrosIncidentesSupervisor;
  delegaciones: CatalogoItem[];
  tiposAfectacion: string[];
  errorRangoFechas: string | null;
  usaVentanaPorDefecto: boolean;
  onFiltrosChange: (
    updater:
      | FiltrosIncidentesSupervisor
      | ((prev: FiltrosIncidentesSupervisor) => FiltrosIncidentesSupervisor)
  ) => void;
  onLimpiarFiltros: () => void;
}

const OPCIONES_ESTADO: Array<{ valor: '' | EstadoIncidente; etiqueta: string }> = [
  { valor: '', etiqueta: 'Todos los estados' },
  { valor: 'REPORTADO', etiqueta: 'Reportado' },
  { valor: 'VERIFICANDO', etiqueta: 'En verificación' },
  { valor: 'EN_ATENCION', etiqueta: 'En atención' },
  { valor: 'RESUELTO', etiqueta: 'Resuelto' },
  { valor: 'NO_ABORDABLE', etiqueta: 'No abordable' },
];

const OPCIONES_PRIORIDAD: Array<{ valor: '' | PrioridadIncidente; etiqueta: string }> = [
  { valor: '', etiqueta: 'Todas las prioridades' },
  { valor: 'CRITICA', etiqueta: 'Crítica' },
  { valor: 'ALTA', etiqueta: 'Alta' },
  { valor: 'MEDIA', etiqueta: 'Media' },
  { valor: 'BAJA', etiqueta: 'Baja' },
];

export const IncidentesSupervisorFiltros: React.FC<IncidentesSupervisorFiltrosProps> = ({
  filtros,
  delegaciones,
  tiposAfectacion,
  errorRangoFechas,
  usaVentanaPorDefecto,
  onFiltrosChange,
  onLimpiarFiltros,
}) => {
  const opcionesDelegacion = useMemo(
    () => [
      { valor: '', etiqueta: 'Todas las delegaciones' },
      ...delegaciones.map((d) => ({ valor: d.id, etiqueta: d.nombre })),
    ],
    [delegaciones]
  );

  const opcionesTipologia = useMemo(() => {
    const lista = Array.from(new Set(tiposAfectacion.filter((t) => t.trim().length > 0)));
    if (filtros.tipoAfectacion && !lista.includes(filtros.tipoAfectacion)) {
      lista.unshift(filtros.tipoAfectacion);
    }
    return [
      { valor: '', etiqueta: 'Todas las tipologías' },
      ...lista.map((tipo) => ({ valor: tipo, etiqueta: formatearTipologia(tipo) })),
    ];
  }, [tiposAfectacion, filtros.tipoAfectacion]);

  const activeChips = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];

    if (filtros.busqueda.trim()) {
      chips.push({
        id: 'busqueda',
        etiqueta: 'Búsqueda',
        valorVisible: `"${filtros.busqueda.trim()}"`,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, busqueda: '' })),
      });
    }

    if (filtros.delegacionId) {
      const delNombre =
        delegaciones.find((d) => d.id === filtros.delegacionId)?.nombre || filtros.delegacionId;
      chips.push({
        id: 'delegacion',
        etiqueta: 'Delegación',
        valorVisible: delNombre,
        esDelegacion: true,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, delegacionId: '' })),
      });
    }

    if (filtros.estado) {
      chips.push({
        id: 'estado',
        etiqueta: 'Estado',
        valorVisible: formatearEstado(filtros.estado),
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, estado: '' })),
      });
    }

    if (filtros.prioridad) {
      chips.push({
        id: 'prioridad',
        etiqueta: 'Prioridad',
        valorVisible: formatearPrioridad(filtros.prioridad),
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, prioridad: '' })),
      });
    }

    if (filtros.tipoAfectacion) {
      chips.push({
        id: 'tipoAfectacion',
        etiqueta: 'Tipología',
        valorVisible: formatearTipologia(filtros.tipoAfectacion),
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, tipoAfectacion: '' })),
      });
    }

    if (filtros.fechaDesde) {
      chips.push({
        id: 'fechaDesde',
        etiqueta: 'Desde',
        valorVisible: filtros.fechaDesde,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, fechaDesde: '' })),
      });
    }

    if (filtros.fechaHasta) {
      chips.push({
        id: 'fechaHasta',
        etiqueta: 'Hasta',
        valorVisible: filtros.fechaHasta,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, fechaHasta: '' })),
      });
    }

    return chips;
  }, [filtros, delegaciones, onFiltrosChange]);

  return (
    <>
      <FilterBar
        titulo="Filtros de Incidentes Comunales"
        storageKey="sgrai:filtros:supervisor:incidentes:colapsado"
        totalFiltrosActivos={activeChips.length}
        headerActions={
          activeChips.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={onLimpiarFiltros}
              data-testid="btn-limpiar-filtros-header"
            >
              Limpiar filtros
            </Button>
          ) : null
        }
      >
        <div className={styles.filtersGrid}>
          <div className={styles.searchCol}>
            <FilterSearchInput
              id="supervisor-incidentes-busqueda"
              label="Buscar por folio, dirección o descripción:"
              value={filtros.busqueda}
              debounceMs={350}
              placeholder="Ej: INC-2026, Av. Picarte, inundación..."
              ariaLabel="Buscar incidentes por folio, dirección o descripción"
              onChange={(val) => onFiltrosChange((prev) => ({ ...prev, busqueda: val }))}
            />
          </div>

          <FilterSelect
            id="supervisor-incidentes-delegacion"
            label="Delegación municipal:"
            value={filtros.delegacionId}
            ariaLabel="Filtrar por delegación municipal"
            options={opcionesDelegacion}
            onChange={(val) => onFiltrosChange((prev) => ({ ...prev, delegacionId: val }))}
          />

          <FilterSelect
            id="supervisor-incidentes-estado"
            label="Estado canónico:"
            value={filtros.estado}
            ariaLabel="Filtrar por estado canónico"
            options={OPCIONES_ESTADO}
            onChange={(val) =>
              onFiltrosChange((prev) => ({
                ...prev,
                estado: val as EstadoIncidente | '',
              }))
            }
          />

          <FilterSelect
            id="supervisor-incidentes-prioridad"
            label="Prioridad:"
            value={filtros.prioridad}
            ariaLabel="Filtrar por prioridad"
            options={OPCIONES_PRIORIDAD}
            onChange={(val) =>
              onFiltrosChange((prev) => ({
                ...prev,
                prioridad: val as PrioridadIncidente | '',
              }))
            }
          />

          <FilterSelect
            id="supervisor-incidentes-tipologia"
            label="Tipología:"
            value={filtros.tipoAfectacion}
            ariaLabel="Filtrar por tipología del siniestro"
            options={opcionesTipologia}
            onChange={(val) => onFiltrosChange((prev) => ({ ...prev, tipoAfectacion: val }))}
          />

          <div className={styles.dateFieldGroup}>
            <label htmlFor="supervisor-incidentes-fecha-desde" className={styles.dateLabel}>
              Desde
            </label>
            <input
              id="supervisor-incidentes-fecha-desde"
              type="date"
              className={`${styles.dateInput} ${errorRangoFechas ? styles.dateInputError : ''}`}
              value={filtros.fechaDesde}
              max={filtros.fechaHasta || undefined}
              aria-label="Fecha de creación desde"
              aria-invalid={Boolean(errorRangoFechas)}
              onChange={(e) =>
                onFiltrosChange((prev) => ({ ...prev, fechaDesde: e.target.value }))
              }
            />
          </div>

          <div className={styles.dateFieldGroup}>
            <label htmlFor="supervisor-incidentes-fecha-hasta" className={styles.dateLabel}>
              Hasta
            </label>
            <input
              id="supervisor-incidentes-fecha-hasta"
              type="date"
              className={`${styles.dateInput} ${errorRangoFechas ? styles.dateInputError : ''}`}
              value={filtros.fechaHasta}
              min={filtros.fechaDesde || undefined}
              aria-label="Fecha de creación hasta"
              aria-invalid={Boolean(errorRangoFechas)}
              onChange={(e) =>
                onFiltrosChange((prev) => ({ ...prev, fechaHasta: e.target.value }))
              }
            />
          </div>
        </div>

        {errorRangoFechas ? (
          <div className={styles.windowNotice} data-testid="aviso-error-rango-fechas">
            <InlineNotice variant="error" title="Rango de fechas inválido">
              {errorRangoFechas}
            </InlineNotice>
          </div>
        ) : usaVentanaPorDefecto ? (
          <div className={styles.windowNotice} data-testid="aviso-ventana-defecto">
            <InlineNotice variant="info">
              Sin rango de fechas aplicado, se muestran <strong>todos los incidentes activos</strong>{' '}
              y los incidentes cerrados (<em>Resuelto</em> / <em>No abordable</em>) de los{' '}
              <strong>últimos 30 días</strong> (horario de Chile). Selecciona «Desde» y/o «Hasta»
              para consultar un período específico (máximo 366 días).
            </InlineNotice>
          </div>
        ) : null}

        <ActiveFilterChips
          chips={activeChips}
          onClearAll={onLimpiarFiltros}
          clearAllText="Limpiar todos los filtros"
        />
      </FilterBar>
    </>
  );
};

export default IncidentesSupervisorFiltros;
