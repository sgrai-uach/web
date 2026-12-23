'use client';

import React from 'react';
import type { PrioridadPuntoCritico } from '@/types/puntoCritico';
import { useCatalogos } from '@/hooks/useCatalogos';
import {
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';

interface PuntosCriticosFiltrosProps {
  busqueda: string;
  cuadranteId?: string;
  cuadranteNombre?: string;
  prioridad?: PrioridadPuntoCritico;
  onCambiarBusqueda: (busqueda: string) => void;
  onCambiarCuadrante: (cuadranteId?: string, cuadranteNombre?: string) => void;
  onCambiarPrioridad: (prioridad?: PrioridadPuntoCritico) => void;
  onLimpiarFiltros: () => void;
}

const OPCIONES_PRIORIDAD = [
  { valor: '', etiqueta: 'Todas las prioridades' },
  { valor: 'CRITICA', etiqueta: 'Crítica' },
  { valor: 'ALTA', etiqueta: 'Alta' },
  { valor: 'MEDIA', etiqueta: 'Media' },
  { valor: 'BAJA', etiqueta: 'Baja' },
] as const;

export default function PuntosCriticosFiltros({
  busqueda,
  cuadranteId,
  cuadranteNombre,
  prioridad,
  onCambiarBusqueda,
  onCambiarCuadrante,
  onCambiarPrioridad,
  onLimpiarFiltros,
}: PuntosCriticosFiltrosProps) {
  const { nombresCuadrantes, resolverId, resolverNombre } = useCatalogos();

  // Nombre visible para el cuadrante seleccionado
  const nombreCuadranteSeleccionada =
    cuadranteNombre ||
    (cuadranteId ? resolverNombre(cuadranteId) || cuadranteId : 'TODAS');

  const opcionesCuadrante = [
    { valor: 'TODAS', etiqueta: 'Todos los cuadrantes' },
    ...nombresCuadrantes.map((n) => ({
      valor: n,
      etiqueta: n,
    })),
  ];

  const handleCuadranteChange = (valor: string) => {
    if (valor === 'TODAS' || !valor) {
      onCambiarCuadrante(undefined, undefined);
    } else {
      const idResuelto = resolverId(valor);
      onCambiarCuadrante(idResuelto, valor);
    }
  };

  // Construcción de chips activos
  const chipsActivos: ActiveChipItem[] = [];

  if (busqueda?.trim()) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${busqueda.trim()}"`,
      onRemove: () => onCambiarBusqueda(''),
    });
  }

  if (nombreCuadranteSeleccionada && nombreCuadranteSeleccionada !== 'TODAS') {
    chipsActivos.push({
      id: 'cuadrante',
      etiqueta: 'Cuadrante',
      valorVisible: nombreCuadranteSeleccionada,
      onRemove: () => handleCuadranteChange('TODAS'),
      esCuadrante: true,
    });
  }

  if (prioridad) {
    chipsActivos.push({
      id: 'prioridad',
      etiqueta: 'Prioridad',
      valorVisible: prioridad,
      onRemove: () => onCambiarPrioridad(undefined),
    });
  }


  return (
    <FilterBar
      titulo="Filtros de Puntos Críticos"
      storageKey="sgrai:filtros:puntos-criticos:colapsado"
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
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          alignItems: 'flex-end',
        }}
      >
        <FilterSearchInput
          id="filtro-busqueda-pc"
          label="Buscar sector o código:"
          value={busqueda}
          onChange={onCambiarBusqueda}
          placeholder="Ej: PC-ANG-01, Humedal, Inundación..."
          debounceMs={300}
        />

        <FilterSelect
          id="filtro-cuadrante-pc"
          label="Cuadrante Territorial:"
          value={nombreCuadranteSeleccionada}
          options={opcionesCuadrante}
          onChange={handleCuadranteChange}
        />

        <FilterSelect
          id="filtro-prioridad-pc"
          label="Prioridad Operativa:"
          value={prioridad || ''}
          options={OPCIONES_PRIORIDAD}
          onChange={(val) => onCambiarPrioridad((val as PrioridadPuntoCritico) || undefined)}
        />

      </div>
    </FilterBar>
  );
}
