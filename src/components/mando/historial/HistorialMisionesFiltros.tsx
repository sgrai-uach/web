'use client';

import React, { useMemo } from 'react';
import { RotateCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { FiltrosMisiones } from '@/types/misiones';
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
  onFiltrosChange,
  onLimpiarFiltros,
  onRefrescar,
  cargando,
}) => {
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

    if (filtros.fechaDesde) {
      chips.push({
        id: 'fechaDesde',
        etiqueta: 'Cierre desde',
        valorVisible: filtros.fechaDesde,
        onRemove: () => onFiltrosChange({ fechaDesde: '' }),
      });
    }

    if (filtros.fechaHasta) {
      chips.push({
        id: 'fechaHasta',
        etiqueta: 'Cierre hasta',
        valorVisible: filtros.fechaHasta,
        onRemove: () => onFiltrosChange({ fechaHasta: '' }),
      });
    }

    return chips;
  }, [filtros, onFiltrosChange]);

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
          disabled={cargando}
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
          label="Buscar por código, título o detalle:"
          value={filtros.busqueda}
          onChange={(valor) => onFiltrosChange({ busqueda: valor })}
          placeholder="Ej: MIS-2026, inundación, cuadrilla..."
          debounceMs={300}
        />

        <FilterSelect
          id="historial-misiones-tipo"
          label="Tipo de misión:"
          value={filtros.tipoMision || 'TODOS'}
          options={[...OPCIONES_TIPO]}
          onChange={(valor) => onFiltrosChange({ tipoMision: valor })}
        />

        <div className={styles.dateFieldGroup}>
          <label htmlFor="historial-misiones-fecha-desde" className={styles.dateLabel}>
            Fecha de cierre desde:
          </label>
          <input
            id="historial-misiones-fecha-desde"
            type="date"
            className={styles.dateInput}
            value={filtros.fechaDesde || ''}
            max={filtros.fechaHasta || undefined}
            onChange={(event) => onFiltrosChange({ fechaDesde: event.target.value })}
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
            value={filtros.fechaHasta || ''}
            min={filtros.fechaDesde || undefined}
            onChange={(event) => onFiltrosChange({ fechaHasta: event.target.value })}
          />
        </div>
      </div>

      <ActiveFilterChips
        chips={chipsActivos}
        onClearAll={onLimpiarFiltros}
        clearAllText="Limpiar todos los filtros"
      />
    </FilterBar>
  );
};

export default HistorialMisionesFiltros;
