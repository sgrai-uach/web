'use client';

import React from 'react';
import { Filter, RotateCcw, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import { FilterSearchInput } from '@/components/common/filters/FilterSearchInput';
import Select from '@/components/ui/Select';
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
 * Barra de filtros del listado de Eventos ATP (H62).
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
  const tieneFiltros =
    filtros.estado !== 'TODOS' ||
    filtros.tipoAmenaza !== '' ||
    filtros.fechaDesde !== '' ||
    filtros.fechaHasta !== '' ||
    filtros.busqueda.trim() !== '';

  return (
    <section className={styles.filtersCard} aria-label="Filtros de Eventos ATP">
      <div className={styles.filtersGrid}>
        <Select
          id="filtro-estado-eventos-atp"
          label="Estado"
          value={filtros.estado}
          onChange={(event) =>
            onCambiarEstado(event.target.value as EstadoEventoAtpFiltro)
          }
          options={ESTADOS_FILTRO_EVENTO_ATP.map((item) => ({
            value: item.value,
            label: item.label,
          }))}
        />

        <Select
          id="filtro-amenaza-eventos-atp"
          label="Tipo de amenaza"
          value={filtros.tipoAmenaza}
          onChange={(event) =>
            onCambiarTipoAmenaza(
              event.target.value as TipoAmenazaEventoAtp | ''
            )
          }
          options={[
            { value: '', label: 'Todas las amenazas' },
            ...TIPOS_AMENAZA_EVENTO_ATP.map((item) => ({
              value: item.value,
              label: item.label,
            })),
          ]}
        />

        <Input
          id="filtro-fecha-desde-eventos-atp"
          label="Vigencia desde"
          type="date"
          value={filtros.fechaDesde}
          max={filtros.fechaHasta || undefined}
          onChange={(event) => onCambiarFechaDesde(event.target.value)}
        />

        <Input
          id="filtro-fecha-hasta-eventos-atp"
          label="Vigencia hasta"
          type="date"
          value={filtros.fechaHasta}
          min={filtros.fechaDesde || undefined}
          onChange={(event) => onCambiarFechaHasta(event.target.value)}
        />

        <FilterSearchInput
          id="busqueda-eventos-atp"
          label="Buscar"
          value={filtros.busqueda}
          onChange={onCambiarBusqueda}
          placeholder="Código o nombre del evento..."
          debounceMs={300}
          ariaLabel="Buscar"
        />
      </div>

      <div className={styles.filtersActions}>
        {tieneFiltros ? (
          <Chip variant="info" size="sm" icon={<Filter size={12} />}>
            Filtros activos
          </Chip>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          onClick={onLimpiar}
          disabled={!tieneFiltros}
          icon={<RotateCcw size={14} />}
        >
          Limpiar filtros
        </Button>
      </div>

      {tieneFiltros ? (
        <div className={styles.activeFilters} aria-label="Filtros aplicados">
          <span className={styles.activeFiltersLabel}>Aplicados:</span>

          {filtros.estado !== 'TODOS' ? (
            <Chip
              variant="neutral"
              size="sm"
              onClick={() => onCambiarEstado('TODOS')}
              icon={<X size={11} />}
            >
              Estado:{' '}
              {ESTADOS_FILTRO_EVENTO_ATP.find(
                (item) => item.value === filtros.estado
              )?.label ?? filtros.estado}
            </Chip>
          ) : null}

          {filtros.tipoAmenaza ? (
            <Chip
              variant="neutral"
              size="sm"
              onClick={() => onCambiarTipoAmenaza('')}
              icon={<X size={11} />}
            >
              Amenaza: {obtenerEtiquetaTipoAmenaza(filtros.tipoAmenaza)}
            </Chip>
          ) : null}

          {filtros.fechaDesde ? (
            <Chip
              variant="neutral"
              size="sm"
              onClick={() => onCambiarFechaDesde('')}
              icon={<X size={11} />}
            >
              Desde: {filtros.fechaDesde}
            </Chip>
          ) : null}

          {filtros.fechaHasta ? (
            <Chip
              variant="neutral"
              size="sm"
              onClick={() => onCambiarFechaHasta('')}
              icon={<X size={11} />}
            >
              Hasta: {filtros.fechaHasta}
            </Chip>
          ) : null}

          {filtros.busqueda.trim() ? (
            <Chip
              variant="neutral"
              size="sm"
              onClick={() => onCambiarBusqueda('')}
              icon={<X size={11} />}
            >
              Búsqueda: {filtros.busqueda.trim()}
            </Chip>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
