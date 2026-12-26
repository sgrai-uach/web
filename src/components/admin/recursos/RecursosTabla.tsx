'use client';

import { useState } from 'react';
import type { CampoOrdenRecursos, RecursoItem } from '@/types/recurso';
import RecursoRow from './RecursoRow';
import RecursosSkeleton from './RecursosSkeleton';
import RecursosEmptyState from './RecursosEmptyState';
import RecursoDetalleModal from './RecursoDetalleModal';
import tableStyles from '@/components/common/StandardTable.module.css';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';

interface RecursosTablaProps {
  recursos: RecursoItem[];
  cargando: boolean;
  esFiltroActivo: boolean;
  onLimpiarFiltros: () => void;
  onEditarRecurso?: (recurso: RecursoItem) => void;
  onEliminarRecurso?: (recurso: RecursoItem) => void;
  puedeCrear?: boolean;
  puedeEditar?: boolean;
  puedeEliminar?: boolean;
  ordenarPor?: CampoOrdenRecursos;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenRecursos) => void;
}

export default function RecursosTabla({
  recursos,
  cargando,
  esFiltroActivo,
  onLimpiarFiltros,
  onEditarRecurso,
  onEliminarRecurso,
  puedeCrear = false,
  puedeEditar = true,
  puedeEliminar = false,
  ordenarPor,
  orden = 'desc',
  onOrdenar,
}: RecursosTablaProps) {
  const [recursoSeleccionado, setRecursoSeleccionado] = useState<RecursoItem | null>(null);
  const accionEditar = puedeEditar ? onEditarRecurso : undefined;

  return (
    <>
      <div className={tableStyles.tableWrapper}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <SortableTableHeader
                label="Recurso / Identificador"
                field="nombre"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <SortableTableHeader
                label="Tipo"
                field="tipo"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <SortableTableHeader
                label="Disponibilidad y Stock"
                field="cantidadDisponible"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th>Procedencia Territorial</th>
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
            {cargando && <RecursosSkeleton filas={5} />}

            {!cargando && recursos.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 0 }}>
                  <RecursosEmptyState
                    esFiltroActivo={esFiltroActivo}
                    onLimpiarFiltros={onLimpiarFiltros}
                    puedeCrear={puedeCrear}
                  />
                </td>
              </tr>
            )}

            {!cargando &&
              recursos.map((recurso, idx) => (
                <RecursoRow
                  key={recurso.id}
                  recurso={recurso}
                  indice={idx}
                  onSeleccionar={(rec) => setRecursoSeleccionado(rec)}
                  onEditar={accionEditar}
                  onEliminar={onEliminarRecurso}
                  puedeEliminar={puedeEliminar}
                />
              ))}
          </tbody>
        </table>
      </div>

      {/* Modal Interactivo de Ficha Técnica */}
      <RecursoDetalleModal
        recurso={recursoSeleccionado}
        onCerrar={() => setRecursoSeleccionado(null)}
        onEditar={accionEditar}
        onEliminar={onEliminarRecurso}
        puedeEliminar={puedeEliminar}
      />
    </>
  );
}

