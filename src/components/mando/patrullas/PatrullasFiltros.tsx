'use client';

import React from 'react';
import { RotateCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useCatalogos } from '@/hooks/useCatalogos';
import type { FiltrosPatrullas, EstadoPatrullaEnum } from '@/types/patrullas';
import {
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';

interface PatrullasFiltrosProps {
  filtros: FiltrosPatrullas;
  onFiltrosChange: (actualizador: Partial<FiltrosPatrullas>) => void;
  onLimpiarFiltros: () => void;
  onRefrescar: () => void;
  cargando: boolean;
}

const OPCIONES_ESTADO = [
  { valor: 'TODOS', etiqueta: 'Todos los estados' },
  { valor: 'DISPONIBLE', etiqueta: 'Disponibles' },
  { valor: 'EN_VERIFICACION', etiqueta: 'En Verificación' },
  { valor: 'EN_PREVENCION', etiqueta: 'En Prevención' },
  { valor: 'EN_RECUPERACION', etiqueta: 'En Recuperación' },
  { valor: 'EN_MISION', etiqueta: 'En Misión' },
  { valor: 'NO_DISPONIBLE', etiqueta: 'No Disponibles' },
] as const;

export const PatrullasFiltros: React.FC<PatrullasFiltrosProps> = ({
  filtros,
  onFiltrosChange,
  onLimpiarFiltros,
  onRefrescar,
  cargando,
}) => {
  const { nombresCuadrantes } = useCatalogos();

  const opcionesCuadrante = [
    { valor: 'TODAS', etiqueta: 'Todos los cuadrantes' },
    ...nombresCuadrantes.map((nombre) => ({
      valor: nombre,
      etiqueta: nombre,
    })),
  ];

  // Chips de filtros activos
  const chipsActivos: ActiveChipItem[] = [];

  if (filtros.busqueda?.trim()) {
    chipsActivos.push({
      id: 'filtro-chip-busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${filtros.busqueda.trim()}"`,
      onRemove: () => onFiltrosChange({ busqueda: '' }),
    });
  }

  if (filtros.cuadrante && filtros.cuadrante !== 'TODAS') {
    chipsActivos.push({
      id: 'filtro-chip-cuadrante',
      etiqueta: 'Cuadrante',
      valorVisible: filtros.cuadrante,
      esCuadrante: true,
      onRemove: () => onFiltrosChange({ cuadrante: 'TODAS', cuadranteId: undefined }),
    });
  }

  if (filtros.estado && filtros.estado !== 'TODOS') {
    const estadoObj = OPCIONES_ESTADO.find((e) => e.valor === filtros.estado);
    chipsActivos.push({
      id: 'filtro-chip-estado',
      etiqueta: 'Estado',
      valorVisible: estadoObj ? estadoObj.etiqueta : filtros.estado,
      onRemove: () => onFiltrosChange({ estado: 'TODOS' }),
    });
  }

  return (
    <FilterBar
      titulo="Filtros de Patrullas"
      totalFiltrosActivos={chipsActivos.length}
      pinnedContent={
        chipsActivos.length > 0 ? (
          <ActiveFilterChips chips={chipsActivos} onClearAll={onLimpiarFiltros} />
        ) : undefined
      }
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '12px',
          flexWrap: 'wrap',
          width: '100%',
        }}
      >
        {/* Búsqueda textual */}
        <FilterSearchInput
          id="filtro-patrulla-busqueda"
          label="Buscar:"
          value={filtros.busqueda || ''}
          placeholder="Buscar por patrulla o líder..."
          onChange={(busqueda) => onFiltrosChange({ busqueda })}
        />

        {/* Selector de Cuadrante Territorial */}
        <FilterSelect
          id="filtro-patrulla-cuadrante"
          label="Cuadrante"
          value={filtros.cuadrante || 'TODAS'}
          options={opcionesCuadrante}
          onChange={(cuadrante) => onFiltrosChange({ cuadrante, cuadranteId: undefined })}
          disabled={cargando}
        />

        {/* Selector de Estado Operativo */}
        <FilterSelect
          id="filtro-patrulla-estado"
          label="Estado"
          value={filtros.estado || 'TODOS'}
          options={OPCIONES_ESTADO}
          onChange={(estado) => onFiltrosChange({ estado: estado as EstadoPatrullaEnum | 'TODOS' })}
          disabled={cargando}
        />

        {/* Botón de Actualizar */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefrescar}
          disabled={cargando}
          title="Actualizar lista de patrullas"
          data-testid="btn-actualizar-patrullas"
          style={{ height: '38px', borderRadius: 0 }}
        >
          <RotateCw size={14} className={cargando ? 'animate-spin' : ''} style={{ marginRight: '6px' }} />
          <span>Actualizar</span>
        </Button>
      </div>
    </FilterBar>
  );
};
