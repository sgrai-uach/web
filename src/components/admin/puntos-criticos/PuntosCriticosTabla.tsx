'use client';

import React from 'react';
import type { CampoOrdenPuntosCriticos, PuntoCriticoItem } from '@/types/puntoCritico';
import PuntoCriticoRow from './PuntoCriticoRow';
import PuntosCriticosSkeleton from './PuntosCriticosSkeleton';
import PuntosCriticosEmptyState from './PuntosCriticosEmptyState';
import tableStyles from '@/components/common/StandardTable.module.css';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';

interface PuntosCriticosTablaProps {
  puntosCriticos: PuntoCriticoItem[];
  cargando: boolean;
  esFiltroActivo: boolean;
  onLimpiarFiltros: () => void;
  onSeleccionarPunto?: (punto: PuntoCriticoItem) => void;
  onVerMapaLocal?: (punto: PuntoCriticoItem) => void;
  onEditar?: (punto: PuntoCriticoItem) => void;
  onEliminarPunto?: (punto: PuntoCriticoItem) => void;
  puedeEliminar?: boolean;
  ordenarPor?: CampoOrdenPuntosCriticos;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenPuntosCriticos) => void;
}

export default function PuntosCriticosTabla({
  puntosCriticos,
  cargando,
  esFiltroActivo,
  onLimpiarFiltros,
  onSeleccionarPunto,
  onVerMapaLocal,
  onEditar,
  onEliminarPunto,
  puedeEliminar = true,
  ordenarPor,
  orden = 'desc',
  onOrdenar,
}: PuntosCriticosTablaProps) {
  return (
    <div className={tableStyles.tableWrapper}>
      <table className={tableStyles.table}>
        <thead>
          <tr>
            <SortableTableHeader
              label="Identificador / Sector"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <SortableTableHeader
              label="Tipo de Riesgo"
              field="tipoRiesgo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <SortableTableHeader
              label="Prioridad"
              field="prioridad"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th>Coordenadas / Ubicación</th>
            <th>Cuadrante Asociada</th>
            <SortableTableHeader
              label="Estado"
              field="estado"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th className={tableStyles.thRight}>Acción</th>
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
                  onVerMapaLocal={onVerMapaLocal}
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
