'use client';

import React from 'react';
import { Calendar } from 'lucide-react';
import {
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';
import filterStyles from '@/components/common/filters/FilterComponents.module.css';
import type { FiltrosEventosAtp } from '@/hooks/useEventosAtpListado';
import {
  ESTADOS_FILTRO_EVENTO_ATP,
  TIPOS_AMENAZA_EVENTO_ATP,
  obtenerEtiquetaTipoAmenaza,
  type EstadoEventoAtpFiltro,
  type TipoAmenazaEventoAtp,
} from '@/types/eventoAtp';
import styles from './EventosAtpListado.module.css';

export interface EventosAtpFiltrosProps {
  filtros: FiltrosEventosAtp;
  onCambiarEstado: (estado: EstadoEventoAtpFiltro) => void;
  onCambiarTipoAmenaza: (tipo: TipoAmenazaEventoAtp | '') => void;
  onCambiarFechaDesde: (fecha: string) => void;
  onCambiarFechaHasta: (fecha: string) => void;
  onCambiarBusqueda: (busqueda: string) => void;
  onLimpiar: () => void;
}

/**
 * Barra de filtros estandarizada del listado de Eventos ATP (H62).
 * El rango de fechas filtra por superposición de vigencia del evento.
 */
export default function EventosAtpFiltros({
  filtros,
  onCambiarEstado,
  onCambiarTipoAmenaza,
  onCambiarFechaDesde,
  onCambiarFechaHasta,
  onCambiarBusqueda,
  onLimpiar,
}: EventosAtpFiltrosProps) {
  const opcionesEstado = ESTADOS_FILTRO_EVENTO_ATP.map((item) => ({
    valor: item.value,
    etiqueta: item.label,
  }));

  const opcionesAmenaza = [
    { valor: '', etiqueta: 'Todas las amenazas' },
    ...TIPOS_AMENAZA_EVENTO_ATP.map((item) => ({
      valor: item.value,
      etiqueta: item.label,
    })),
  ];

  const chipsActivos: ActiveChipItem[] = [];

  if (filtros.busqueda.trim()) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${filtros.busqueda.trim()}"`,
      onRemove: () => onCambiarBusqueda(''),
    });
  }

  if (filtros.estado !== 'TODOS') {
    const etiquetaEstado =
      ESTADOS_FILTRO_EVENTO_ATP.find((item) => item.value === filtros.estado)
        ?.label ?? filtros.estado;
    chipsActivos.push({
      id: 'estado',
      etiqueta: 'Estado',
      valorVisible: etiquetaEstado,
      onRemove: () => onCambiarEstado('TODOS'),
    });
  }

  if (filtros.tipoAmenaza) {
    chipsActivos.push({
      id: 'amenaza',
      etiqueta: 'Amenaza',
      valorVisible: obtenerEtiquetaTipoAmenaza(filtros.tipoAmenaza),
      onRemove: () => onCambiarTipoAmenaza(''),
    });
  }

  if (filtros.fechaDesde) {
    chipsActivos.push({
      id: 'desde',
      etiqueta: 'Desde',
      valorVisible: filtros.fechaDesde,
      onRemove: () => onCambiarFechaDesde(''),
    });
  }

  if (filtros.fechaHasta) {
    chipsActivos.push({
      id: 'hasta',
      etiqueta: 'Hasta',
      valorVisible: filtros.fechaHasta,
      onRemove: () => onCambiarFechaHasta(''),
    });
  }

  return (
    <FilterBar
      titulo="Filtros de Eventos ATP"
      storageKey="sgrai:filtros:eventos-atp:colapsado"
      totalFiltrosActivos={chipsActivos.length}
      pinnedContent={
        chipsActivos.length > 0 ? (
          <ActiveFilterChips
            chips={chipsActivos}
            onClearAll={onLimpiar}
            clearAllText="Limpiar filtros"
          />
        ) : undefined
      }
    >
      <div className={styles.filtersGrid}>
        <FilterSearchInput
          id="busqueda-eventos-atp"
          label="Buscar:"
          value={filtros.busqueda}
          onChange={onCambiarBusqueda}
          placeholder="Código o nombre del evento..."
          debounceMs={300}
          ariaLabel="Buscar"
        />

        <FilterSelect
          id="filtro-estado-eventos-atp"
          label="Estado:"
          value={filtros.estado}
          options={opcionesEstado}
          onChange={(val) => onCambiarEstado(val as EstadoEventoAtpFiltro)}
        />

        <FilterSelect
          id="filtro-amenaza-eventos-atp"
          label="Tipo de amenaza:"
          value={filtros.tipoAmenaza}
          options={opcionesAmenaza}
          onChange={(val) =>
            onCambiarTipoAmenaza(val as TipoAmenazaEventoAtp | '')
          }
        />

        <div className={filterStyles.filterField}>
          <label
            htmlFor="filtro-fecha-desde-eventos-atp"
            className={filterStyles.filterLabel}
            style={{ gap: '4px' }}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Vigencia desde:</span>
          </label>
          <input
            id="filtro-fecha-desde-eventos-atp"
            type="date"
            value={filtros.fechaDesde}
            max={filtros.fechaHasta || undefined}
            onChange={(e) => onCambiarFechaDesde(e.target.value)}
            className={filterStyles.filterInput}
          />
        </div>

        <div className={filterStyles.filterField}>
          <label
            htmlFor="filtro-fecha-hasta-eventos-atp"
            className={filterStyles.filterLabel}
            style={{ gap: '4px' }}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Vigencia hasta:</span>
          </label>
          <input
            id="filtro-fecha-hasta-eventos-atp"
            type="date"
            value={filtros.fechaHasta}
            min={filtros.fechaDesde || undefined}
            onChange={(e) => onCambiarFechaHasta(e.target.value)}
            className={filterStyles.filterInput}
          />
        </div>
      </div>
    </FilterBar>
  );
}
