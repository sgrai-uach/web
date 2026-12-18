'use client';

import React, { useMemo } from 'react';
import { RotateCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { FiltrosMisiones } from '@/types/misiones';
import { useCatalogos } from '@/hooks/useCatalogos';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  type ActiveChipItem,
} from '@/components/common/filters';
import styles from './HistorialMisiones.module.css';

interface HistorialMisionesFiltrosProps {
  filtros: FiltrosMisiones;
  fechasDraft: { fechaDesde: string; fechaHasta: string };
  errorRango: string | null;
  onFechaChange: (campo: 'fechaDesde' | 'fechaHasta', valor: string) => void;
  onFiltrosChange: (actualizador: Partial<FiltrosMisiones>) => void;
  onLimpiarFiltros: () => void;
  onRefrescar: () => void;
  cargando: boolean;
}

const OPCIONES_TIPO = [
  { valor: 'TODOS', etiqueta: 'Todos los tipos' },
  { valor: 'VERIFICACION', etiqueta: 'Verificación en terreno' },
  { valor: 'ATENCION_CUADRILLA', etiqueta: 'Atención de cuadrilla' },
  { valor: 'PREVENCION', etiqueta: 'Operación preventiva' },
  { valor: 'RECUPERACION', etiqueta: 'Recuperación de infraestructura' },
  { valor: 'ASISTENCIA_SOCIAL', etiqueta: 'Asistencia social (FIBE)' },
] as const;

export const HistorialMisionesFiltros: React.FC<HistorialMisionesFiltrosProps> = ({
  filtros,
  fechasDraft,
  errorRango,
  onFechaChange,
  onFiltrosChange,
  onLimpiarFiltros,
  onRefrescar,
  cargando,
}) => {
  const { delegaciones } = useCatalogos();

  const opcionesDelegacion = useMemo(
    () => [
      { valor: '', etiqueta: 'Todas las delegaciones' },
      ...delegaciones.map((delegacion) => ({
        valor: delegacion.id,
        etiqueta: delegacion.nombre,
      })),
    ],
    [delegaciones]
  );

  const chipsActivos = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];

    if (filtros.busqueda.trim()) {
      chips.push({
        id: 'busqueda',
        etiqueta: 'Búsqueda',
        valorVisible: `"${filtros.busqueda.trim()}"`,
        onRemove: () => onFiltrosChange({ busqueda: '' }),
      });
    }

    if (filtros.tipoMision && filtros.tipoMision !== 'TODOS') {
      const label =
        OPCIONES_TIPO.find((tipo) => tipo.valor === filtros.tipoMision)?.etiqueta ||
        filtros.tipoMision;
      chips.push({
        id: 'tipoMision',
        etiqueta: 'Tipo',
        valorVisible: label,
        onRemove: () => onFiltrosChange({ tipoMision: 'TODOS' }),
      });
    }

    if (filtros.delegacionId) {
      const nombre =
        delegaciones.find((delegacion) => delegacion.id === filtros.delegacionId)?.nombre ||
        filtros.delegacionId;
      chips.push({
        id: 'delegacionId',
        etiqueta: 'Delegación',
        valorVisible: nombre,
        onRemove: () => onFiltrosChange({ delegacion: 'TODAS', delegacionId: undefined }),
      });
    }

    if (filtros.fechaDesde) {
      chips.push({
        id: 'fechaDesde',
        etiqueta: 'Cierre desde',
        valorVisible: filtros.fechaDesde,
        onRemove: () => onFechaChange('fechaDesde', ''),
      });
    }

    if (filtros.fechaHasta) {
      chips.push({
        id: 'fechaHasta',
        etiqueta: 'Cierre hasta',
        valorVisible: filtros.fechaHasta,
        onRemove: () => onFechaChange('fechaHasta', ''),
      });
    }

    return chips;
  }, [filtros, delegaciones, onFiltrosChange, onFechaChange]);

  return (
    <FilterBar
      titulo="Filtros del Historial de Misiones Finalizadas"
      storageKey="sgrai:filtros:historial-misiones:colapsado"
      totalFiltrosActivos={chipsActivos.length}
      headerActions={
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefrescar}
          disabled={cargando || Boolean(errorRango)}
          title="Actualizar historial"
          aria-label="Actualizar historial de misiones finalizadas"
        >
          <RotateCw
            size={14}
            className={cargando ? styles.spinIcon : undefined}
            aria-hidden="true"
          />
          <span>{cargando ? 'Actualizando...' : 'Actualizar'}</span>
        </Button>
      }
    >
      <div className={styles.filtersGrid}>
        <FilterSearchInput
          id="historial-misiones-busqueda"
          label="Buscar por código, título, incidente o unidad:"
          value={filtros.busqueda}
          onChange={(valor) => onFiltrosChange({ busqueda: valor })}
          placeholder="Ej: MIS-2026, inundación, INC-2026, cuadrilla..."
          debounceMs={300}
        />

        <FilterSelect
          id="historial-misiones-tipo"
          label="Tipo de misión:"
          value={filtros.tipoMision || 'TODOS'}
          options={[...OPCIONES_TIPO]}
          onChange={(valor) => onFiltrosChange({ tipoMision: valor })}
        />

        <FilterSelect
          id="historial-misiones-delegacion"
          label="Delegación:"
          value={filtros.delegacionId || ''}
          options={opcionesDelegacion}
          onChange={(valor) =>
            onFiltrosChange({
              delegacion: 'TODAS',
              delegacionId: valor || undefined,
            })
          }
        />

        <div className={styles.dateFieldGroup}>
          <label htmlFor="historial-misiones-fecha-desde" className={styles.dateLabel}>
            Fecha de cierre desde:
          </label>
          <input
            id="historial-misiones-fecha-desde"
            type="date"
            className={styles.dateInput}
            value={fechasDraft.fechaDesde}
            max={fechasDraft.fechaHasta || undefined}
            aria-invalid={Boolean(errorRango)}
            aria-describedby={errorRango ? 'historial-misiones-error-rango' : undefined}
            onChange={(event) => onFechaChange('fechaDesde', event.target.value)}
          />
        </div>

        <div className={styles.dateFieldGroup}>
          <label htmlFor="historial-misiones-fecha-hasta" className={styles.dateLabel}>
            Fecha de cierre hasta:
          </label>
          <input
            id="historial-misiones-fecha-hasta"
            type="date"
            className={styles.dateInput}
            value={fechasDraft.fechaHasta}
            min={fechasDraft.fechaDesde || undefined}
            aria-invalid={Boolean(errorRango)}
            aria-describedby={errorRango ? 'historial-misiones-error-rango' : undefined}
            onChange={(event) => onFechaChange('fechaHasta', event.target.value)}
          />
        </div>
      </div>

      {errorRango && (
        <p id="historial-misiones-error-rango" role="alert" className={styles.rangoError}>
          {errorRango}
        </p>
      )}

      <ActiveFilterChips
        chips={chipsActivos}
        onClearAll={onLimpiarFiltros}
        clearAllText="Limpiar todos los filtros"
      />
    </FilterBar>
  );
};

export default HistorialMisionesFiltros;
