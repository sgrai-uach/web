'use client';

import React from 'react';
import type { CuadranteResumen } from '@/types/cuadrilla';
import {
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';
import filterStyles from '@/components/common/filters/FilterComponents.module.css';

interface CuadrillasFiltrosProps {
  busqueda: string;
  cuadranteId?: string;
  estado?: string;
  cuadrantes: CuadranteResumen[];
  onBusquedaChange: (busqueda: string) => void;
  onCuadranteChange: (cuadranteId?: string) => void;
  onEstadoChange: (estado?: string) => void;
  onLimpiar: () => void;
}

const OPCIONES_ESTADO = [
  { valor: '', etiqueta: 'Solo Activas' },
  { valor: 'DISPONIBLE', etiqueta: 'Disponibles' },
  { valor: 'EN_MISION', etiqueta: 'En Misión (Terreno)' },
  { valor: 'INACTIVAS', etiqueta: 'Inactivas (Dadas de baja)' },
  { valor: 'TODAS', etiqueta: 'Todas las cuadrillas' },
] as const;

export default function CuadrillasFiltros({
  busqueda,
  cuadranteId,
  estado,
  cuadrantes,
  onBusquedaChange,
  onCuadranteChange,
  onEstadoChange,
  onLimpiar,
}: CuadrillasFiltrosProps) {
  const opcionesCuadrante = [
    { valor: '', etiqueta: 'Todos los cuadrantes' },
    ...cuadrantes.map((d) => ({
      valor: d.id,
      etiqueta: d.nombre,
    })),
  ];

  const chipsActivos: ActiveChipItem[] = [];

  if (busqueda.trim()) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${busqueda.trim()}"`,
      onRemove: () => onBusquedaChange(''),
    });
  }

  if (cuadranteId) {
    const nombreCuadrante =
      cuadrantes.find((c) => c.id === cuadranteId)?.nombre ?? cuadranteId;
    chipsActivos.push({
      id: 'cuadrante',
      etiqueta: 'Cuadrante',
      valorVisible: nombreCuadrante,
      esCuadrante: true,
      onRemove: () => onCuadranteChange(undefined),
    });
  }

  if (estado) {
    const etiquetaEstado =
      OPCIONES_ESTADO.find((o) => o.valor === estado)?.etiqueta ?? estado;
    chipsActivos.push({
      id: 'estado',
      etiqueta: 'Estado',
      valorVisible: etiquetaEstado,
      onRemove: () => onEstadoChange(undefined),
    });
  }

  return (
    <FilterBar
      titulo="Filtros de Cuadrillas"
      storageKey="sgrai:filtros:cuadrillas:colapsado"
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
      <div className={filterStyles.filterGrid}>
        <FilterSearchInput
          id="filtro-busqueda-cuadrillas"
          label="Buscar por cuadrilla o delegado:"
          value={busqueda}
          onChange={onBusquedaChange}
          placeholder="Buscar por cuadrilla o delegado..."
          debounceMs={300}
        />

        <FilterSelect
          id="filtro-cuadrante-cuadrillas"
          label="Cuadrante Base:"
          value={cuadranteId || ''}
          options={opcionesCuadrante}
          onChange={(val) => onCuadranteChange(val || undefined)}
        />

        <FilterSelect
          id="filtro-estado-cuadrillas"
          label="Estado Operativo:"
          value={estado || ''}
          options={OPCIONES_ESTADO}
          onChange={(val) => onEstadoChange(val || undefined)}
        />
      </div>
    </FilterBar>
  );
}
