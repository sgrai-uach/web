'use client';

import { useState } from 'react';
import type { RecursoItem } from '@/types/recurso';
import RecursoRow from './RecursoRow';
import RecursosSkeleton from './RecursosSkeleton';
import RecursosEmptyState from './RecursosEmptyState';
import RecursoDetalleModal from './RecursoDetalleModal';
import tableStyles from '@/components/common/StandardTable.module.css';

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
}: RecursosTablaProps) {
  const [recursoSeleccionado, setRecursoSeleccionado] = useState<RecursoItem | null>(null);
  const accionEditar = puedeEditar ? onEditarRecurso : undefined;

  return (
    <>
      <div className={tableStyles.tableWrapper}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Recurso / Identificador</th>
              <th>Tipo</th>
              <th>Disponibilidad y Stock</th>
              <th>Procedencia Territorial</th>
              <th>Estado</th>
              <th className={tableStyles.thCenter}>Acción</th>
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

