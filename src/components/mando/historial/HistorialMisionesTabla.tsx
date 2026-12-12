'use client';

import React from 'react';
import { Eye, History, ShieldAlert, Users } from 'lucide-react';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/common/EmptyState';
import type { MisionItem } from '@/types/misiones';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import { formatearTipoMision } from '@/lib/utils/estadoUtils';
import styles from './HistorialMisiones.module.css';

interface HistorialMisionesTablaProps {
  misiones: MisionItem[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
  onSelectMision: (misionId: string) => void;
}

export const HistorialMisionesTabla: React.FC<HistorialMisionesTablaProps> = ({
  misiones,
  cargando,
  hayFiltrosActivos,
  onLimpiarFiltros,
  onSelectMision,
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
    <div className={styles.tableCard}>
      <table className={styles.table}>
        <thead className={styles.thead}>
          <tr>
            <th scope="col" className={styles.th}>
              Código de misión
            </th>
            <th scope="col" className={styles.th}>
              Tipo de misión
            </th>
            <th scope="col" className={styles.th}>
              Incidente asociado
            </th>
            <th scope="col" className={styles.th}>
              Unidad ejecutora
            </th>
            <th scope="col" className={styles.th}>
              Fecha de inicio
            </th>
            <th scope="col" className={styles.th}>
              Fecha de cierre
            </th>
            <th scope="col" className={styles.th}>
              Funcionario evaluador
            </th>
            <th scope="col" className={styles.thAcciones}>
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
              <tr key={mision.id} className={styles.row}>
                <td className={styles.td}>
                  <span className={styles.codigoBadge}>{mision.codigo}</span>
                  {mision.titulo && (
                    <span className={styles.tituloSubtext} title={mision.titulo}>
                      {mision.titulo}
                    </span>
                  )}
                </td>

                <td className={styles.td}>{formatearTipoMision(mision.tipoMision)}</td>

                <td className={styles.td}>
                  {mision.incidenteCodigo ? (
                    <span className={styles.incidenteCodigo}>{mision.incidenteCodigo}</span>
                  ) : (
                    <span className={styles.sinDato}>Sin incidente asociado</span>
                  )}
                </td>

                <td className={styles.td}>
                  {unidadNombre ? (
                    <span className={styles.unidadGroup}>
                      {esCuadrilla ? (
                        <Users size={14} aria-hidden="true" />
                      ) : (
                        <ShieldAlert size={14} aria-hidden="true" />
                      )}
                      <span>
                        {esCuadrilla ? 'Cuadrilla: ' : esPatrulla ? 'Patrulla: ' : ''}
                        {unidadNombre}
                      </span>
                    </span>
                  ) : (
                    <span className={styles.sinDato}>Sin unidad asignada</span>
                  )}
                </td>

                <td className={styles.td}>{formatearFechaHoraChile(mision.fechaInicio)}</td>

                <td className={styles.td}>
                  <span className={styles.fechaCierre}>
                    {formatearFechaHoraChile(mision.fechaCierre)}
                  </span>
                </td>

                <td className={styles.td}>
                  {mision.evaluadorNombre ? (
                    <span className={styles.evaluadorNombre}>{mision.evaluadorNombre}</span>
                  ) : (
                    <span className={styles.sinDato}>Sin evaluador registrado</span>
                  )}
                </td>

                <td className={styles.tdAcciones}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    icon={<Eye size={13} />}
                    onClick={() => onSelectMision(mision.id)}
                    aria-label={`Ver informe técnico final de la misión ${mision.codigo}`}
                  >
                    Ver informe
                  </Button>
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
