'use client';

import React from 'react';
import { Eye, History, Shield, Users } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import tableStyles from '@/components/common/StandardTable.module.css';
import type { MisionItem } from '@/types/misiones';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import { formatearTipoMision } from '@/lib/utils/estadoUtils';
import styles from './HistorialMisiones.module.css';

export type CampoOrdenHistorial = 'codigo' | 'creadoEn' | 'fechaCierre';

interface HistorialMisionesTablaProps {
  misiones: MisionItem[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
  onSelectMision: (misionId: string) => void;
  ordenarPor?: CampoOrdenHistorial | null;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenHistorial) => void;
}

export const HistorialMisionesTabla: React.FC<HistorialMisionesTablaProps> = ({
  misiones,
  cargando,
  hayFiltrosActivos,
  onLimpiarFiltros,
  onSelectMision,
  ordenarPor = 'fechaCierre',
  orden = 'desc',
  onOrdenar,
}) => {
  if (cargando) {
    return (
      <div className={styles.loadingState} role="status" aria-live="polite">
        <History size={28} className={styles.loadingIcon} aria-hidden="true" />
        <span>Cargando historial de misiones finalizadas...</span>
      </div>
    );
  }

  if (misiones.length === 0) {
    return (
      <EmptyState
        icon={<History size={32} />}
        title="No se encontraron misiones finalizadas"
        description={
          hayFiltrosActivos
            ? 'No hay misiones completadas que coincidan con los filtros seleccionados.'
            : 'Aún no se registran misiones en estado COMPLETADA en el sistema.'
        }
        action={
          hayFiltrosActivos ? (
            <Button type="button" variant="outline" size="sm" onClick={onLimpiarFiltros}>
              Limpiar filtros
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className={tableStyles.tableWrapper}>
      <table className={tableStyles.table} aria-label="Historial de misiones finalizadas">
        <thead>
          <tr>
            <SortableTableHeader
              label="Código de misión"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Tipo de misión</th>
            <th scope="col">Incidente asociado</th>
            <th scope="col">Unidad ejecutora</th>
            <SortableTableHeader
              label="Fecha de inicio"
              field="creadoEn"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <SortableTableHeader
              label="Fecha de cierre"
              field="fechaCierre"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Funcionario evaluador</th>
            <th scope="col" className={tableStyles.thRight}>
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {misiones.map((mision) => {
            const esCuadrilla = Boolean(mision.cuadrillaNombre);
            const esPatrulla = Boolean(mision.patrullaNombre);
            const unidadNombre = mision.cuadrillaNombre || mision.patrullaNombre;

            return (
              <tr
                key={mision.id}
                tabIndex={0}
                className={tableStyles.rowInteractive}
                aria-label={`Ver informe técnico final de la misión ${mision.codigo}`}
                onClick={() => onSelectMision(mision.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMision(mision.id);
                  }
                }}
              >
                <td>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellCode}>{mision.codigo}</span>
                    {mision.titulo && (
                      <span className={styles.tituloSubtext} title={mision.titulo}>
                        {mision.titulo}
                      </span>
                    )}
                  </div>
                </td>

                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip variant="neutral" size="sm">
                    {formatearTipoMision(mision.tipoMision)}
                  </Chip>
                </td>

                <td style={{ whiteSpace: 'nowrap' }}>
                  {mision.incidenteCodigo ? (
                    <span className={tableStyles.cellPrimary}>
                      {mision.incidenteCodigo}
                    </span>
                  ) : (
                    <span className={tableStyles.cellEmpty}>Sin incidente asociado</span>
                  )}
                </td>

                <td style={{ whiteSpace: 'nowrap' }}>
                  {unidadNombre ? (
                    <span className={tableStyles.cellMetaRow}>
                      {esCuadrilla ? (
                        <Users
                          size={13}
                          color="var(--color-primary-teal, #2D5E6E)"
                          aria-hidden="true"
                        />
                      ) : (
                        <Shield
                          size={13}
                          color="var(--color-primary-teal, #2D5E6E)"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {esCuadrilla ? 'Cuadrilla: ' : esPatrulla ? 'Patrulla: ' : ''}
                        {unidadNombre}
                      </span>
                    </span>
                  ) : (
                    <span className={tableStyles.cellEmpty}>Sin unidad asignada</span>
                  )}
                </td>

                <td style={{ whiteSpace: 'nowrap' }}>
                  <span className={tableStyles.cellMetaMuted}>
                    {formatearFechaHoraChile(mision.fechaInicio)}
                  </span>
                </td>

                <td style={{ whiteSpace: 'nowrap' }}>
                  <span className={tableStyles.cellPrimaryDark}>
                    {formatearFechaHoraChile(mision.fechaCierre)}
                  </span>
                </td>

                <td>
                  {mision.evaluadorNombre ? (
                    <span className={tableStyles.cellPrimaryDark}>
                      {mision.evaluadorNombre}
                    </span>
                  ) : (
                    <span className={tableStyles.cellEmpty}>Sin evaluador registrado</span>
                  )}
                </td>

                <td
                  className={tableStyles.actionsCell}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <div className={tableStyles.actionsGroup}>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      icon={<Eye size={14} />}
                      onClick={() => onSelectMision(mision.id)}
                      aria-label={`Ver informe técnico final de la misión ${mision.codigo}`}
                    >
                      Ver informe
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default HistorialMisionesTabla;
