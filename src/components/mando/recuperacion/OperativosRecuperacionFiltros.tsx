'use client';

import React, { useMemo, useState } from 'react';
import { RotateCcw, RefreshCw, PackagePlus } from 'lucide-react';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  type ActiveChipItem,
} from '@/components/common/filters';
import Button from '@/components/ui/Button';
import { SelectorEventoAtp } from '@/components/eventos-atp/SelectorEventoAtp';
import type { CuadranteOpcion } from '@/types/incidentesKpis';
import type { EventoAtpResumen } from '@/types/eventoAtp';
import type { FiltrosOperativosRecuperacion } from '@/hooks/useOperativosRecuperacion';
import type { EstadoRecuperacion, PrioridadRecuperacion } from '@/types/recuperacion';
import {
  ESTADOS_RECUPERACION_OPCIONES,
  ETIQUETA_ESTADO_RECUPERACION,
  ETIQUETA_PRIORIDAD_RECUPERACION,
  PRIORIDADES_RECUPERACION_OPCIONES,
} from './recuperacionLabels';
import styles from './OperativosRecuperacion.module.css';

export interface OperativosRecuperacionFiltrosProps {
  filtros: FiltrosOperativosRecuperacion;
  cuadrantes: CuadranteOpcion[];
  onFiltrosChange: (
    updater:
      | FiltrosOperativosRecuperacion
      | ((prev: FiltrosOperativosRecuperacion) => FiltrosOperativosRecuperacion)
  ) => void;
  onLimpiarFiltros: () => void;
  onRefrescar?: () => void;
  cargando?: boolean;
  onCrearNuevo?: () => void;
}

export const OperativosRecuperacionFiltros: React.FC<OperativosRecuperacionFiltrosProps> = ({
  filtros,
  cuadrantes,
  onFiltrosChange,
  onLimpiarFiltros,
  onRefrescar,
  cargando = false,
  onCrearNuevo,
}) => {
  const [eventosAtp, setEventosAtp] = useState<EventoAtpResumen[]>([]);

  const activeChips = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];

    if (filtros.busqueda.trim()) {
      chips.push({
        id: 'busqueda',
        etiqueta: 'Búsqueda',
        valorVisible: filtros.busqueda.trim(),
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, busqueda: '' })),
      });
    }

    if (filtros.cuadranteId) {
      const delNombre =
        cuadrantes.find((d) => d.id === filtros.cuadranteId)?.nombre ||
        filtros.cuadranteId;
      chips.push({
        id: 'cuadrante',
        etiqueta: 'Cuadrante',
        valorVisible: delNombre,
        esCuadrante: true,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, cuadranteId: '' })),
      });
    }

    if (filtros.estado) {
      chips.push({
        id: 'estado',
        etiqueta: 'Estado',
        valorVisible: ETIQUETA_ESTADO_RECUPERACION[filtros.estado] || filtros.estado,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, estado: '' })),
      });
    }

    if (filtros.prioridad) {
      chips.push({
        id: 'prioridad',
        etiqueta: 'Prioridad',
        valorVisible:
          ETIQUETA_PRIORIDAD_RECUPERACION[filtros.prioridad] || filtros.prioridad,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, prioridad: '' })),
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

    if (filtros.eventoAtpId) {
      const eventoAtp = eventosAtp.find((item) => item.id === filtros.eventoAtpId);
      chips.push({
        id: 'eventoAtpId',
        etiqueta: 'Evento ATP',
        valorVisible: eventoAtp
          ? `${eventoAtp.codigo} · ${eventoAtp.nombre}`
          : filtros.eventoAtpId,
        onRemove: () => onFiltrosChange((prev) => ({ ...prev, eventoAtpId: undefined })),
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
  }, [filtros, cuadrantes, eventosAtp, onFiltrosChange]);

  return (
    <FilterBar
      titulo="Filtros de Operativos de Recuperación"
      storageKey="sgrai_filtros_recuperacion"
      totalFiltrosActivos={activeChips.length}
      pinnedContent={
        activeChips.length > 0 ? (
          <ActiveFilterChips chips={activeChips} onClearAll={onLimpiarFiltros} />
        ) : undefined
      }
      headerActions={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {activeChips.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={onLimpiarFiltros}
            >
              Limpiar filtros
            </Button>
          )}
          {onRefrescar && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={
                <RefreshCw
                  size={14}
                  className={cargando ? styles.spinIcon : undefined}
                />
              }
              onClick={onRefrescar}
              disabled={cargando}
            >
              Actualizar
            </Button>
          )}
          {onCrearNuevo && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              icon={<PackagePlus size={14} />}
              onClick={onCrearNuevo}
            >
              Nuevo Operativo de Recuperación
            </Button>
          )}
        </div>
      }
    >
        <div className={styles.filtersGrid}>
          <FilterSearchInput
            id="recuperacion-busqueda"
            label="Buscar:"
            value={filtros.busqueda}
            debounceMs={350}
            placeholder="Código (REC-...), nombre o sector"
            ariaLabel="Buscar operativos de recuperación"
            onChange={(nuevoValor) =>
              onFiltrosChange((prev) => ({ ...prev, busqueda: nuevoValor }))
            }
          />

          <div style={{ minWidth: '220px' }}>
            <SelectorEventoAtp
              id="recuperacion-evento-atp"
              label="Evento ATP"
              value={filtros.eventoAtpId ?? null}
              onChange={(id) =>
                onFiltrosChange((prev) => ({ ...prev, eventoAtpId: id ?? undefined }))
              }
              onEventosCargados={setEventosAtp}
            />
          </div>

          <FilterSelect
            id="recuperacion-cuadrante"
            label="Cuadrante:"
            value={filtros.cuadranteId}
            ariaLabel="Filtrar por cuadrante municipal"
            options={[
              { valor: '', etiqueta: 'Todos los cuadrantes' },
              ...cuadrantes.map((d) => ({ valor: d.id, etiqueta: d.nombre })),
            ]}
            onChange={(nuevoValor) =>
              onFiltrosChange((prev) => ({ ...prev, cuadranteId: nuevoValor }))
            }
          />

          <FilterSelect
            id="recuperacion-estado"
            label="Estado:"
            value={filtros.estado}
            ariaLabel="Filtrar por estado del operativo"
            options={[
              { valor: '', etiqueta: 'Todos los estados' },
              ...ESTADOS_RECUPERACION_OPCIONES,
            ]}
            onChange={(nuevoValor) =>
              onFiltrosChange((prev) => ({
                ...prev,
                estado: nuevoValor as EstadoRecuperacion | '',
              }))
            }
          />

          <FilterSelect
            id="recuperacion-prioridad"
            label="Prioridad:"
            value={filtros.prioridad}
            ariaLabel="Filtrar por prioridad del operativo"
            options={[
              { valor: '', etiqueta: 'Todas las prioridades' },
              ...PRIORIDADES_RECUPERACION_OPCIONES,
            ]}
            onChange={(nuevoValor) =>
              onFiltrosChange((prev) => ({
                ...prev,
                prioridad: nuevoValor as PrioridadRecuperacion | '',
              }))
            }
          />

          <div className={styles.dateFieldGroup}>
            <label htmlFor="recuperacion-fecha-desde" className={styles.dateLabel}>
              Desde
            </label>
            <input
              id="recuperacion-fecha-desde"
              type="date"
              className={styles.dateInput}
              value={filtros.fechaDesde}
              max={filtros.fechaHasta || undefined}
              onChange={(e) =>
                onFiltrosChange((prev) => ({ ...prev, fechaDesde: e.target.value }))
              }
            />
          </div>

          <div className={styles.dateFieldGroup}>
            <label htmlFor="recuperacion-fecha-hasta" className={styles.dateLabel}>
              Hasta
            </label>
            <input
              id="recuperacion-fecha-hasta"
              type="date"
              className={styles.dateInput}
              value={filtros.fechaHasta}
              min={filtros.fechaDesde || undefined}
              onChange={(e) =>
                onFiltrosChange((prev) => ({ ...prev, fechaHasta: e.target.value }))
              }
            />
          </div>
        </div>
      </FilterBar>
  );
};
