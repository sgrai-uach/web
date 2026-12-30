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
  const { cuadrantes } = useCatalogos();

  const opcionesCuadrante = useMemo(
    () => [
      { valor: '', etiqueta: 'Todos los cuadrantes' },
      ...cuadrantes.map((cuadrante) => ({
        valor: cuadrante.id,
        etiqueta: cuadrante.nombre,
      })),
    ],
    [cuadrantes]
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

    if (filtros.cuadranteId) {
      const nombre =
        cuadrantes.find((cuadrante) => cuadrante.id === filtros.cuadranteId)?.nombre ||
        filtros.cuadranteId;
      chips.push({
        id: 'cuadranteId',
        etiqueta: 'Cuadrante',
        valorVisible: nombre,
        onRemove: () => onFiltrosChange({ cuadrante: 'TODAS', cuadranteId: undefined }),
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
  }, [filtros, cuadrantes, onFiltrosChange, onFechaChange]);

  return (
    <FilterBar
      titulo="Filtros del Historial de Misiones Finalizadas"
      storageKey="sgrai:filtros:historial-misiones:colapsado"
      totalFiltrosActivos={chipsActivos.length}
      pinnedContent={
        chipsActivos.length > 0 ? (
          <ActiveFilterChips
            chips={chipsActivos}
            onClearAll={onLimpiarFiltros}
            clearAllText="Limpiar todos los filtros"
          />
        ) : undefined
      }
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
          id="historial-misiones-cuadrante"
          label="Cuadrante:"
          value={filtros.cuadranteId || ''}
          options={opcionesCuadrante}
          onChange={(valor) =>
            onFiltrosChange({
              cuadrante: 'TODAS',
              cuadranteId: valor || undefined,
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
    </FilterBar>
  );
};

export default HistorialMisionesFiltros;
