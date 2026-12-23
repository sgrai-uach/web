'use client';

import React from 'react';
import { Search, X } from 'lucide-react';
import type { CuadranteResumen } from '@/types/cuadrilla';
import Button from '@/components/ui/Button';
import { FilterBar, ActiveFilterChips, type ActiveChipItem } from '@/components/common/filters';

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
  const hayFiltrosActivos = Boolean(busqueda.trim() || cuadranteId || estado);

  const chipsActivos: ActiveChipItem[] = [];
  if (busqueda.trim()) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Texto',
      valorVisible: `"${busqueda.trim()}"`,
      onRemove: () => onBusquedaChange(''),
    });
  }
  if (cuadranteId) {
    const nombreCuadrante =
      cuadrantes.find((c) => c.id === cuadranteId)?.nombre || cuadranteId;
    chipsActivos.push({
      id: 'cuadrante',
      etiqueta: 'Cuadrante',
      valorVisible: nombreCuadrante,
      onRemove: () => onCuadranteChange(undefined),
      esCuadrante: true,
    });
  }
  if (estado) {
    chipsActivos.push({
      id: 'estado',
      etiqueta: 'Estado',
      valorVisible: estado,
      onRemove: () => onEstadoChange(undefined),
    });
  }

  return (
    <FilterBar
      titulo="Filtros de Cuadrillas"
      totalFiltrosActivos={chipsActivos.length}
      pinnedContent={
        chipsActivos.length > 0 ? (
          <ActiveFilterChips chips={chipsActivos} onClearAll={onLimpiar} clearAllText="Limpiar filtros" />
        ) : undefined
      }
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center',
          width: '100%',
        }}
      >
        {/* Buscador de texto */}
        <div
          style={{
            position: 'relative',
            flex: '1 1 240px',
            minWidth: '200px',
          }}
        >
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            placeholder="Buscar por cuadrilla o delegado..."
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            style={{
              width: '100%',
              height: '38px',
              padding: '8px 12px 8px 36px',
              fontSize: '13px',
              fontFamily: 'inherit',
              border: '1px solid var(--border-color-neutral-dark)',
              borderRadius: '0px',
              outline: 'none',
              backgroundColor: 'var(--color-white)',
              color: 'var(--color-text-dark)',
            }}
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onBusquedaChange('')}
              aria-label="Limpiar búsqueda"
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text-muted)',
                display: 'flex',
                alignItems: 'center',
                padding: '2px',
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filtro por Cuadrante */}
        <div style={{ flex: '0 1 200px', minWidth: '160px' }}>
          <select
            value={cuadranteId || ''}
            onChange={(e) => onCuadranteChange(e.target.value || undefined)}
            aria-label="Filtrar por cuadrante municipal"
            style={{
              width: '100%',
              height: '38px',
              padding: '8px 12px',
              fontSize: '13px',
              fontFamily: 'inherit',
              border: '1px solid var(--border-color-neutral-dark)',
              borderRadius: '0px',
              backgroundColor: 'var(--color-white)',
              color: 'var(--color-text-dark)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="">Todos los cuadrantes</option>
            {cuadrantes.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro por Estado */}
        <div style={{ flex: '0 1 180px', minWidth: '150px' }}>
          <select
            value={estado || ''}
            onChange={(e) => onEstadoChange(e.target.value || undefined)}
            aria-label="Filtrar por estado operativo"
            style={{
              width: '100%',
              height: '38px',
              padding: '8px 12px',
              fontSize: '13px',
              fontFamily: 'inherit',
              border: '1px solid var(--border-color-neutral-dark)',
              borderRadius: '0px',
              backgroundColor: 'var(--color-white)',
              color: 'var(--color-text-dark)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="">Solo Activas</option>
            <option value="DISPONIBLE">Disponibles</option>
            <option value="EN_MISION">En Misión (Terreno)</option>
            <option value="INACTIVAS">Inactivas (Dadas de baja)</option>
            <option value="TODAS">Todas las cuadrillas</option>
          </select>
        </div>
      </div>
    </FilterBar>
  );
}
