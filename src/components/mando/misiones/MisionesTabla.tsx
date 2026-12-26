'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Compass, Eye, Shield, Users } from 'lucide-react';
import type { EstadoMision, MisionItem } from '@/types/misiones';
import type { EstadoTrazabilidadNotificacion } from '@/services/incidentesService';
import {
  getSnapshotTrazabilidadMisiones,
  subscribeTrazabilidad,
} from '@/lib/socket/trazabilidadStore';
import {
  esEstadoMisionTerminal,
  getSnapshotEstadosMisiones,
  subscribeMisionesRealtime,
} from '@/lib/socket/misionesStore';
import { obtenerBadgeEstadoMision } from '@/lib/utils/misionHitos';
import {
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import { formatearPrioridad, formatearTipoMision } from '@/lib/utils/estadoUtils';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';
import { TrazabilidadLecturaBox } from '../TrazabilidadLecturaBox';
import styles from './MisionesTabla.module.css';

export type CampoOrdenMisiones = 'codigo' | 'prioridad';

interface MisionesTablaProps {
  misiones: MisionItem[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
  onSelectMision?: (misionId: string) => void;
  ordenarPor?: CampoOrdenMisiones | null;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenMisiones) => void;
}

export const MisionesTabla: React.FC<MisionesTablaProps> = ({
  misiones,
  cargando,
  hayFiltrosActivos,
  onLimpiarFiltros,
  onSelectMision,
  ordenarPor = null,
  orden = 'desc',
  onOrdenar,
}) => {
  const [trazabilidadMisiones, setTrazabilidadMisiones] = useState<
    Record<string, EstadoTrazabilidadNotificacion>
  >({});
  const [estadosTiempoReal, setEstadosTiempoReal] = useState<
    Record<string, EstadoMision>
  >({});

  useEffect(() => {
    let activo = true;
    queueMicrotask(() => {
      if (activo) {
        setTrazabilidadMisiones(getSnapshotTrazabilidadMisiones());
        setEstadosTiempoReal(getSnapshotEstadosMisiones());
      }
    });
    const unsubscribeTrazabilidad = subscribeTrazabilidad(() => {
      if (activo) {
        setTrazabilidadMisiones(getSnapshotTrazabilidadMisiones());
      }
    });
    const unsubscribeMisiones = subscribeMisionesRealtime(() => {
      if (activo) {
        setEstadosTiempoReal(getSnapshotEstadosMisiones());
      }
    });
    return () => {
      activo = false;
      unsubscribeTrazabilidad();
      unsubscribeMisiones();
    };
  }, []);

  if (cargando) {
    return (
      <div className={styles.loadingBox} role="status" aria-live="polite">
        Cargando listado de misiones operativas...
      </div>
    );
  }

  if (misiones.length === 0) {
    return (
      <EmptyState
        icon={<Compass size={32} />}
        title={
          hayFiltrosActivos
            ? 'No se encontraron misiones coincidentes'
            : 'No existen misiones operativas registradas'
        }
        description={
          hayFiltrosActivos
            ? 'No se encontraron misiones operativas coincidentes con los filtros aplicados.'
            : 'No existen misiones operativas registradas en el sistema actualmente.'
        }
        action={
          hayFiltrosActivos ? (
            <Button type="button" variant="outline" size="sm" onClick={onLimpiarFiltros}>
              Limpiar filtros aplicados
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className={tableStyles.tableWrapper}>
      <table className={tableStyles.table} aria-label="Listado de misiones operativas">
        <thead>
          <tr>
            <SortableTableHeader
              label="Código"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Misión y Detalle</th>
            <th scope="col">Tipo</th>
            <SortableTableHeader
              label="Prioridad"
              field="prioridad"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Cuadrante</th>
            <th scope="col">Equipo Asignado</th>
            <th scope="col">Estado</th>
            {onSelectMision && (
              <th scope="col" className={tableStyles.thRight}>
                Acciones
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {misiones.map((mision) => {
            const estadoActual = esEstadoMisionTerminal(mision.estado)
              ? mision.estado
              : (estadosTiempoReal[mision.id] ?? mision.estado);
            const badge = obtenerBadgeEstadoMision(estadoActual);
            const estadoTrazabilidad =
              trazabilidadMisiones[mision.id] ?? mision.trazabilidadNotificacion;
            const tipoUnidadMision = mision.cuadrillaNombre
              ? 'CUADRILLA'
              : mision.patrullaNombre
                ? 'PATRULLA'
                : null;

            return (
              <tr
                key={mision.id}
                tabIndex={onSelectMision ? 0 : undefined}
                aria-label={
                  onSelectMision
                    ? `Ver detalles de la misión ${mision.codigo}`
                    : undefined
                }
                className={onSelectMision ? tableStyles.rowInteractive : undefined}
                onClick={
                  onSelectMision ? () => onSelectMision(mision.id) : undefined
                }
                onKeyDown={
                  onSelectMision
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectMision(mision.id);
                        }
                      }
                    : undefined
                }
              >
                {/* Código */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <span className={tableStyles.cellCode}>{mision.codigo}</span>
                </td>

                {/* Título y descripción */}
                <td className={styles.detalleCol}>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellPrimaryDark}>{mision.titulo}</span>
                    {mision.descripcion && (
                      <span className={styles.descripcionClamp} title={mision.descripcion}>
                        {mision.descripcion}
                      </span>
                    )}
                    {mision.incidenteCodigo && (
                      <span className={styles.incidenteRef}>
                        Incidente: <strong>{mision.incidenteCodigo}</strong>
                      </span>
                    )}
                  </div>
                </td>

                {/* Tipo de Misión */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip variant="neutral" size="sm">
                    {formatearTipoMision(mision.tipoMision)}
                  </Chip>
                </td>

                {/* Prioridad */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip variant={obtenerVarianteChipPrioridad(mision.prioridad)} size="md">
                    {formatearPrioridad(mision.prioridad)}
                  </Chip>
                </td>

                {/* Cuadrante Territorial */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <TableCuadranteTag
                    nombre={mision.cuadranteNombre}
                    vacioTexto="Sin asignar"
                  />
                </td>

                {/* Equipo asignado */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  {mision.cuadrillaNombre || mision.patrullaNombre ? (
                    <div className={tableStyles.cellStack}>
                      {mision.cuadrillaNombre && (
                        <span className={tableStyles.cellMetaRow}>
                          <Users
                            size={13}
                            color="var(--color-primary-teal, #2D5E6E)"
                            aria-hidden="true"
                          />
                          <span>{mision.cuadrillaNombre}</span>
                        </span>
                      )}
                      {mision.patrullaNombre && (
                        <span className={tableStyles.cellMetaRow}>
                          <Shield
                            size={13}
                            color="var(--color-primary-teal, #2D5E6E)"
                            aria-hidden="true"
                          />
                          <span>{mision.patrullaNombre}</span>
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className={tableStyles.cellEmpty}>Sin personal asignado</span>
                  )}
                </td>

                {/* Estado, trazabilidad y justificación de rechazo */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip
                    variant={obtenerVarianteChipEstadoMision(estadoActual)}
                    size="md"
                    dot
                  >
                    {badge.label}
                  </Chip>

                  {estadoTrazabilidad && (
                    <div className={styles.trazabilidadBox}>
                      <TrazabilidadLecturaBox
                        variante="compact"
                        estado={estadoTrazabilidad}
                        tipoUnidad={tipoUnidadMision}
                        testId={`tabla-trazabilidad-${mision.id}`}
                      />
                    </div>
                  )}

                  {estadoActual === 'RECHAZADA' && mision.justificacionRechazo && (
                    <div
                      className={styles.rechazoBox}
                      title={mision.justificacionRechazo}
                    >
                      <AlertTriangle
                        size={11}
                        className={styles.rechazoIcon}
                        aria-hidden="true"
                      />
                      <span>
                        <strong>Rechazo:</strong> {mision.justificacionRechazo}
                      </span>
                    </div>
                  )}
                </td>

                {onSelectMision && (
                  <td className={tableStyles.actionsCell}>
                    <TableRowActions
                      mode="labeled"
                      actions={[
                        {
                          id: 'detalle',
                          label: 'Ver detalle',
                          ariaLabel: `Ver detalles de la misión ${mision.codigo}`,
                          icon: <Eye size={14} />,
                          tone: 'neutral',
                          onClick: () => onSelectMision(mision.id),
                        },
                      ]}
                    />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MisionesTabla;
