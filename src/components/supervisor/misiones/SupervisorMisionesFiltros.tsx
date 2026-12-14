'use client';

import React, { useEffect, useState } from 'react';
import { RotateCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useCatalogos } from '@/hooks/useCatalogos';
import { listarEventosAtp } from '@/services/eventosAtpService';
import type { EventoAtpResumen } from '@/types/eventoAtp';
import type { FiltrosMisiones, EstadoMision, TipoMision } from '@/types/misiones';
import {
  FilterBar,
  FilterSearchInput,
  SegmentedButtonGroup,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';
import styles from './SupervisorMisiones.module.css';

interface SupervisorMisionesFiltrosProps {
  filtros: FiltrosMisiones;
  onFiltrosChange: (actualizador: Partial<FiltrosMisiones>) => void;
  onLimpiarFiltros: () => void;
  onRefrescar: () => void;
  cargando: boolean;
}

const OPCIONES_ESTADO = [
  { valor: 'TODOS', etiqueta: 'Todos' },
  { valor: 'PLANIFICADA', etiqueta: 'Planificada' },
  { valor: 'DESPACHADA', etiqueta: 'Despachada' },
  { valor: 'EN_CURSO', etiqueta: 'En Curso' },
  { valor: 'COMPLETADA', etiqueta: 'Completada' },
  { valor: 'CANCELADA', etiqueta: 'Cancelada' },
  { valor: 'RECHAZADA', etiqueta: 'Rechazada' },
] as const;

const OPCIONES_TIPO = [
  { valor: 'TODOS', etiqueta: 'Todos los Tipos' },
  { valor: 'VERIFICACION', etiqueta: 'Verificación en Terreno' },
  { valor: 'ATENCION_CUADRILLA', etiqueta: 'Atención con Cuadrilla' },
  { valor: 'PREVENCION', etiqueta: 'Mitigación y Prevención' },
  { valor: 'RECUPERACION', etiqueta: 'Recuperación y Despeje' },
  { valor: 'ASISTENCIA_SOCIAL', etiqueta: 'Asistencia Social (FIBE)' },
] as const;

export const SupervisorMisionesFiltros: React.FC<SupervisorMisionesFiltrosProps> = ({
  filtros,
  onFiltrosChange,
  onLimpiarFiltros,
  onRefrescar,
  cargando,
}) => {
  const { nombresDelegaciones } = useCatalogos();
  const [eventosAtp, setEventosAtp] = useState<EventoAtpResumen[]>([]);

  useEffect(() => {
    let activo = true;
    listarEventosAtp({ limit: 100 })
      .then((res) => {
        if (activo) {
          setEventosAtp(res.exito ? res.eventos : []);
        }
      })
      .catch(() => {
        if (activo) setEventosAtp([]);
      });
    return () => {
      activo = false;
    };
  }, []);

  const opcionesDelegacion = [
    { valor: 'TODAS', etiqueta: 'Todas las delegaciones' },
    ...nombresDelegaciones.map((nombre) => ({
      valor: nombre,
      etiqueta: nombre,
    })),
  ];

  const opcionesEventoAtp = [
    { valor: '', etiqueta: 'Todos los Eventos ATP' },
    ...eventosAtp.map((evento) => ({
      valor: evento.id,
      etiqueta: `${evento.codigo} · ${evento.nombre}`,
    })),
  ];

  const chipsActivos: ActiveChipItem[] = [];

  if (filtros.busqueda.trim()) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${filtros.busqueda.trim()}"`,
      onRemove: () => onFiltrosChange({ busqueda: '' }),
    });
  }

  if (filtros.estado && filtros.estado !== 'TODOS') {
    const label = OPCIONES_ESTADO.find((e) => e.valor === filtros.estado)?.etiqueta || filtros.estado;
    chipsActivos.push({
      id: 'estado',
      etiqueta: 'Estado',
      valorVisible: label,
      onRemove: () => onFiltrosChange({ estado: 'TODOS' }),
    });
  }

  if (filtros.tipoMision && filtros.tipoMision !== 'TODOS') {
    const label = OPCIONES_TIPO.find((t) => t.valor === filtros.tipoMision)?.etiqueta || filtros.tipoMision;
    chipsActivos.push({
      id: 'tipoMision',
      etiqueta: 'Tipo',
      valorVisible: label,
      onRemove: () => onFiltrosChange({ tipoMision: 'TODOS' }),
    });
  }

  if (filtros.delegacion && filtros.delegacion !== 'TODAS') {
    chipsActivos.push({
      id: 'delegacion',
      etiqueta: 'Delegación',
      valorVisible: filtros.delegacion,
      onRemove: () => onFiltrosChange({ delegacion: 'TODAS' }),
      esDelegacion: true,
    });
  }

  if (filtros.eventoAtpId) {
    const match = eventosAtp.find((e) => e.id === filtros.eventoAtpId);
    chipsActivos.push({
      id: 'eventoAtpId',
      etiqueta: 'Evento ATP',
      valorVisible: match ? match.codigo : filtros.eventoAtpId,
      onRemove: () => onFiltrosChange({ eventoAtpId: undefined }),
    });
  }

  return (
    <FilterBar
      titulo="Filtros de Supervisión de Misiones"
      storageKey="sgrai:filtros:supervisor-misiones:colapsado"
      totalFiltrosActivos={chipsActivos.length}
    >
      <div className={styles.filtrosTopRow}>
        <SegmentedButtonGroup
          label="Estado de Misión:"
          options={OPCIONES_ESTADO}
          value={filtros.estado || 'TODOS'}
          onChange={(val) => onFiltrosChange({ estado: val as EstadoMision | 'TODOS' })}
          ariaLabel="Filtrar misiones por estado"
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefrescar}
          disabled={cargando}
          aria-label="Actualizar listado de misiones"
        >
          <RotateCw size={14} aria-hidden="true" />
          <span>{cargando ? 'Actualizando...' : 'Actualizar'}</span>
        </Button>
      </div>

      <div className={styles.filtrosGrid}>
        <FilterSearchInput
          id="supervisor-mision-busqueda"
          label="Buscador de texto:"
          value={filtros.busqueda}
          onChange={(val) => onFiltrosChange({ busqueda: val })}
          placeholder="Buscar por código de misión, incidente, evento, unidad o descripción..."
          debounceMs={300}
        />

        <FilterSelect
          id="supervisor-mision-tipo"
          label="Tipo de Misión:"
          value={filtros.tipoMision || 'TODOS'}
          options={OPCIONES_TIPO}
          onChange={(val) => onFiltrosChange({ tipoMision: val as TipoMision | 'TODOS' })}
        />

        <FilterSelect
          id="supervisor-mision-delegacion"
          label="Delegación Territorial:"
          value={filtros.delegacion || 'TODAS'}
          options={opcionesDelegacion}
          onChange={(val) => onFiltrosChange({ delegacion: val })}
        />

        <FilterSelect
          id="supervisor-mision-evento-atp"
          label="Evento ATP:"
          value={filtros.eventoAtpId || ''}
          options={opcionesEventoAtp}
          onChange={(val) => onFiltrosChange({ eventoAtpId: val || undefined })}
        />
      </div>

      <ActiveFilterChips
        chips={chipsActivos}
        onClearAll={onLimpiarFiltros}
        clearAllText="Limpiar todos los filtros"
      />
    </FilterBar>
  );
};

export default SupervisorMisionesFiltros;
