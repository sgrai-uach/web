'use client';

import React from 'react';
import type { PuntoCriticoItem } from '@/types/puntoCritico';
import PuntoCriticoRow from './PuntoCriticoRow';
import PuntosCriticosSkeleton from './PuntosCriticosSkeleton';
import PuntosCriticosEmptyState from './PuntosCriticosEmptyState';
import tableStyles from '@/components/common/StandardTable.module.css';

interface PuntosCriticosTablaProps {
  puntosCriticos: PuntoCriticoItem[];
  cargando: boolean;
  esFiltroActivo: boolean;
  onLimpiarFiltros: () => void;
  onSeleccionarPunto?: (punto: PuntoCriticoItem) => void;
  onEditar?: (punto: PuntoCriticoItem) => void;
  onEliminarPunto?: (punto: PuntoCriticoItem) => void;
  puedeEliminar?: boolean;
}

export default function PuntosCriticosTabla({
  puntosCriticos,
  cargando,
  esFiltroActivo,
  onLimpiarFiltros,
  onSeleccionarPunto,
  onEditar,
  onEliminarPunto,
  puedeEliminar = true,
}: PuntosCriticosTablaProps) {
  return (
    <div className={tableStyles.tableWrapper}>
      <table className={tableStyles.table}>
        <thead>
          <tr>
            <th>Identificador / Sector</th>
            <th>Tipo de Riesgo</th>
            <th>Prioridad</th>
            <th>Coordenadas / Ubicación</th>
            <th>Cuadrante Asociada</th>
            <th>Estado</th>
            <th className={tableStyles.thCenter}>Acción</th>
          </tr>
        </thead>

        <tbody>
          {cargando && <PuntosCriticosSkeleton filas={5} />}

          {!cargando && puntosCriticos.filter((p) => p.activo !== false).length === 0 && (
            <tr>
              <td colSpan={7} style={{ padding: 0 }}>
                <PuntosCriticosEmptyState
                  esFiltroActivo={esFiltroActivo}
                  onLimpiarFiltros={onLimpiarFiltros}
                />
              </td>
            </tr>
          )}

          {!cargando &&
            puntosCriticos
              .filter((p) => p.activo !== false)
              .map((punto, idx) => (
                <PuntoCriticoRow
                  key={punto.id}
                  punto={punto}
                  indice={idx}
                  onSeleccionar={onSeleccionarPunto}
                  onEditar={onEditar}
                  onEliminar={onEliminarPunto}
                  puedeEliminar={puedeEliminar}
                />
              ))}
        </tbody>
      </table>
    </div>
  );
}
