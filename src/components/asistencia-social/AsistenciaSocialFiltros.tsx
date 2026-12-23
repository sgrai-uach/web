'use client';

import React, { useMemo } from 'react';
import { useCatalogos } from '@/hooks/useCatalogos';
import {
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';
import filterStyles from '@/components/common/filters/FilterComponents.module.css';
import type {
  FiltrosEventosAsistenciaSocialState,
  PrioridadEventoSocial,
  EstadoEventoSocial,
} from '@/types/asistenciaSocial';
import { useEventosAtpActivos } from '@/hooks/useEventosAtpActivos';

interface AsistenciaSocialFiltrosProps {
  filtros: FiltrosEventosAsistenciaSocialState;
  onCambiarBusqueda: (busqueda: string) => void;
  onCambiarCuadrante: (cuadranteId?: string) => void;
  onCambiarPrioridad: (prioridad?: PrioridadEventoSocial) => void;
  onCambiarEstado: (estado?: EstadoEventoSocial) => void;
  onCambiarEventoAtp: (eventoAtpId?: string) => void;
  onLimpiarFiltros: () => void;
}

const OPCIONES_PRIORIDAD = [
  { valor: '', etiqueta: 'Todas las prioridades' },
  { valor: 'CRITICA', etiqueta: 'Crítica' },
  { valor: 'ALTA', etiqueta: 'Alta' },
  { valor: 'MEDIA', etiqueta: 'Media' },
  { valor: 'BAJA', etiqueta: 'Baja' },
];

const OPCIONES_ESTADO = [
  { valor: '', etiqueta: 'Todos los estados' },
  { valor: 'PENDIENTE', etiqueta: 'Pendientes de asignación' },
  { valor: 'ASIGNADO', etiqueta: 'Asistente asignado' },
  { valor: 'EN_EVALUACION_FIBE', etiqueta: 'En evaluación FIBE' },
  { valor: 'FINALIZADO', etiqueta: 'Finalizados' },
];

export default function AsistenciaSocialFiltros({
  filtros,
  onCambiarBusqueda,
  onCambiarCuadrante,
  onCambiarPrioridad,
  onCambiarEstado,
  onCambiarEventoAtp,
  onLimpiarFiltros,
}: AsistenciaSocialFiltrosProps) {
  const { cuadrantes } = useCatalogos();
  // Catálogo de Eventos ATP vigentes sincronizado en vivo (H63 + H64).
  const { eventos: eventosAtp } = useEventosAtpActivos({
    onEliminado: (payload) => {
      if (filtros.eventoAtpId === payload.id) {
        onCambiarEventoAtp(undefined);
      }
    },
  });

  const opcionesEventoAtp = useMemo(
    () => [
      { valor: '', etiqueta: 'Todos los Eventos ATP' },
      ...eventosAtp.map((evento) => ({
        valor: evento.id,
        etiqueta: `${evento.codigo} · ${evento.nombre}`,
      })),
    ],
    [eventosAtp]
  );

  const opcionesCuadrante = useMemo(
    () => [
      { valor: '', etiqueta: 'Todos los cuadrantes' },
      ...cuadrantes.map((d) => ({
        valor: d.id,
        etiqueta: d.nombre,
      })),
    ],
    [cuadrantes]
  );

  const chipsActivos = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];

    if (filtros.busqueda && filtros.busqueda.trim() !== '') {
      chips.push({
        id: 'busqueda',
        etiqueta: 'Búsqueda',
        valorVisible: `"${filtros.busqueda}"`,
        onRemove: () => onCambiarBusqueda(''),
      });
    }

    if (filtros.cuadranteId) {
      const match = cuadrantes.find((d) => d.id === filtros.cuadranteId);
      chips.push({
        id: 'cuadrante',
        etiqueta: 'Cuadrante',
        valorVisible: match ? match.nombre : filtros.cuadranteId,
        onRemove: () => onCambiarCuadrante(undefined),
      });
    }

    if (filtros.prioridad) {
      const match = OPCIONES_PRIORIDAD.find((p) => p.valor === filtros.prioridad);
      chips.push({
        id: 'prioridad',
        etiqueta: 'Prioridad',
        valorVisible: match ? match.etiqueta : filtros.prioridad,
        onRemove: () => onCambiarPrioridad(undefined),
      });
    }

    if (filtros.eventoAtpId) {
      const match = eventosAtp.find((e) => e.id === filtros.eventoAtpId);
      chips.push({
        id: 'eventoAtp',
        etiqueta: 'Evento ATP',
        valorVisible: match ? match.codigo : filtros.eventoAtpId,
        onRemove: () => onCambiarEventoAtp(undefined),
      });
    }

    if (filtros.estado) {
      const match = OPCIONES_ESTADO.find((e) => e.valor === filtros.estado);
      chips.push({
        id: 'estado',
        etiqueta: 'Estado',
        valorVisible: match ? match.etiqueta : filtros.estado,
        onRemove: () => onCambiarEstado(undefined),
      });
    }

    return chips;
  }, [
    filtros,
    eventosAtp,
    onCambiarBusqueda,
    onCambiarCuadrante,
    onCambiarPrioridad,
    onCambiarEstado,
    onCambiarEventoAtp,
  ]);

  return (
    <FilterBar
      titulo="Filtros y Búsqueda"
      storageKey="sgrai:filtros:asistencia-social:colapsado"
      totalFiltrosActivos={chipsActivos.length}
      pinnedContent={
        chipsActivos.length > 0 ? (
          <ActiveFilterChips
            chips={chipsActivos}
            onClearAll={onLimpiarFiltros}
            clearAllText="Limpiar filtros"
          />
        ) : undefined
      }
    >
      <div className={filterStyles.filterGrid}>
        <FilterSearchInput
          id="filtro-busqueda-asistencia-social"
          label="Búsqueda Rápida:"
          value={filtros.busqueda || ''}
          onChange={onCambiarBusqueda}
          placeholder="Código AS, dirección, contacto..."
        />

        <FilterSelect
          id="filtro-cuadrante-asistencia-social"
          label="Cuadrante Territorial:"
          value={filtros.cuadranteId || ''}
          options={opcionesCuadrante}
          onChange={(val) => onCambiarCuadrante(val || undefined)}
        />

        <FilterSelect
          id="filtro-prioridad-asistencia-social"
          label="Prioridad:"
          value={filtros.prioridad || ''}
          options={OPCIONES_PRIORIDAD}
          onChange={(val) => onCambiarPrioridad((val as PrioridadEventoSocial) || undefined)}
        />

        <FilterSelect
          id="filtro-estado-asistencia-social"
          label="Estado del Caso:"
          value={filtros.estado || ''}
          options={OPCIONES_ESTADO}
          onChange={(val) => onCambiarEstado((val as EstadoEventoSocial) || undefined)}
        />

        <FilterSelect
          id="filtro-evento-atp-asistencia-social"
          label="Evento ATP:"
          ariaLabel="Evento ATP"
          value={filtros.eventoAtpId || ''}
          options={opcionesEventoAtp}
          onChange={(val) => onCambiarEventoAtp(val || undefined)}
        />
      </div>
    </FilterBar>
  );
}
