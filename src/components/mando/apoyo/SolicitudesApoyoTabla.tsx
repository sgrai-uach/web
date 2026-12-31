'use client';

import React from 'react';
import {
  Calendar,
  CheckCircle2,
  CheckSquare,
  LifeBuoy,
  Loader2,
  Plus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import TableRowActions, {
  type TableRowActionItem,
} from '@/components/common/TableRowActions';
import tableStyles from '@/components/common/StandardTable.module.css';
import type {
  EstadoSolicitudApoyo,
  SolicitudApoyoDTO,
  UrgenciaSolicitudApoyo,
} from '@/types/solicitudApoyo';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import styles from './SolicitudesApoyo.module.css';

export const ESTADO_SOLICITUD_CONFIG: Record<
  EstadoSolicitudApoyo,
  { label: string; variant: 'warning' | 'info' | 'danger' | 'success' | 'neutral' }
> = {
  PENDIENTE: { label: 'Pendiente', variant: 'warning' },
  APROBADA: { label: 'Aprobada / Activa', variant: 'info' },
  RECHAZADA: { label: 'Rechazada', variant: 'danger' },
  COMPLETADA: { label: 'Finalizada', variant: 'success' },
  CANCELADA: { label: 'Cancelada', variant: 'neutral' },
};

export const URGENCIA_SOLICITUD_CONFIG: Record<
  UrgenciaSolicitudApoyo,
  { label: string; variant: 'neutral' | 'info' | 'warning' | 'danger' }
> = {
  BAJA: { label: 'Baja', variant: 'neutral' },
  MEDIA: { label: 'Media', variant: 'info' },
  ALTA: { label: 'Alta', variant: 'warning' },
  CRITICA: { label: 'Crítica', variant: 'danger' },
};

const ESTADO_ASIG_LABEL: Record<string, string> = {
  ACTIVA: 'Asignada (en espera)',
  EN_CUADRILLA: 'En cuadrilla',
  DEVUELTA: 'Devuelta',
  DEVUELTA_PARCIAL: 'Devuelta parcial',
  CONSUMIDA: 'Consumida',
};

export interface SolicitudesApoyoTablaProps {
  solicitudes: SolicitudApoyoDTO[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  puedeGestionar: boolean;
  puedeCrear: boolean;
  esRestringidoACuadrante: boolean;
  rolCuadrante: 'SOLICITANTE' | 'CEDENTE' | 'TODOS';
  onLimpiarFiltros: () => void;
  onAbrirSolicitar?: () => void;
  onSeleccionarIncidente?: (incidenteId: string) => void;
  onEvaluar: (solicitudId: string) => void;
  onCerrarOCancelar: (solicitud: SolicitudApoyoDTO) => void;
}

export const SolicitudesApoyoTabla: React.FC<SolicitudesApoyoTablaProps> = ({
  solicitudes,
  cargando,
  hayFiltrosActivos,
  puedeGestionar,
  puedeCrear,
  esRestringidoACuadrante,
  rolCuadrante,
  onLimpiarFiltros,
  onAbrirSolicitar,
  onSeleccionarIncidente,
  onEvaluar,
  onCerrarOCancelar,
}) => {
  if (cargando) {
    return (
      <div className={styles.loadingState} role="status" aria-live="polite">
        <Loader2 size={28} className={styles.spinIcon} aria-hidden="true" />
        <span>Cargando solicitudes de apoyo...</span>
      </div>
    );
  }

  if (solicitudes.length === 0) {
    return (
      <EmptyState
        icon={<LifeBuoy size={32} />}
        title="No se encontraron solicitudes de apoyo"
        description={
          hayFiltrosActivos
            ? 'No hay solicitudes de apoyo que coincidan con los filtros seleccionados.'
            : 'Aún no se registran solicitudes de apoyo con los criterios actuales.'
        }
        action={
          hayFiltrosActivos || (puedeCrear && onAbrirSolicitar) ? (
            <div className={styles.emptyActions}>
              {hayFiltrosActivos && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<RotateCcw size={14} />}
                  onClick={onLimpiarFiltros}
                >
                  Limpiar filtros
                </Button>
              )}
              {puedeCrear && onAbrirSolicitar && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={<Plus size={14} />}
                  onClick={onAbrirSolicitar}
                >
                  Solicitar Apoyo
                </Button>
              )}
            </div>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className={tableStyles.tableWrapper}>
      <table className={tableStyles.table} aria-label="Listado de solicitudes de apoyo">
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Incidente</th>
            <th scope="col">Solicitante</th>
            <th scope="col">Recurso Solicitado</th>
            <th scope="col">Urgencia</th>
            <th scope="col">Estado</th>
            <th scope="col">Asignaciones / Trazabilidad</th>
            <th scope="col" className={tableStyles.thRight}>
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {solicitudes.map((sol) => {
            const estCfg = ESTADO_SOLICITUD_CONFIG[sol.estado];
            const urgCfg = URGENCIA_SOLICITUD_CONFIG[sol.urgencia];
            const puedeCerrar =
              sol.estado === 'APROBADA' &&
              (puedeGestionar ||
                (puedeCrear && (!esRestringidoACuadrante || rolCuadrante !== 'CEDENTE')));
            const puedeCancelar =
              sol.estado === 'PENDIENTE' &&
              (puedeGestionar || (puedeCrear && rolCuadrante !== 'CEDENTE'));

            const actions: TableRowActionItem[] = [];
            if (sol.estado === 'PENDIENTE' && puedeGestionar) {
              actions.push({
                id: 'evaluar',
                label: 'Evaluar y Resolver',
                ariaLabel: `Evaluar y resolver ${sol.codigo}`,
                icon: <CheckCircle2 size={14} />,
                tone: 'primary',
                onClick: () => onEvaluar(sol.id),
              });
            }
            if (puedeCerrar) {
              actions.push({
                id: 'finalizar',
                label: 'Finalizar Apoyo',
                ariaLabel: `Finalizar apoyo ${sol.codigo}`,
                icon: <CheckSquare size={14} />,
                tone: 'teal',
                onClick: () => onCerrarOCancelar(sol),
              });
            }
            if (puedeCancelar) {
              actions.push({
                id: 'cancelar',
                label: 'Cancelar',
                ariaLabel: `Cancelar ${sol.codigo}`,
                icon: <XCircle size={14} />,
                tone: 'danger',
                onClick: () => onCerrarOCancelar(sol),
              });
            }

            return (
              <tr key={sol.id}>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellCode}>{sol.codigo}</span>
                    <span className={tableStyles.cellMetaMuted}>
                      <Calendar size={12} aria-hidden="true" />
                      <span>{formatearFechaHoraChile(sol.creadoEn)}</span>
                    </span>
                  </div>
                </td>

                <td>
                  <div className={tableStyles.cellStack}>
                    {onSeleccionarIncidente ? (
                      <button
                        type="button"
                        onClick={() => onSeleccionarIncidente(sol.incidenteId)}
                        className={styles.incidenteLink}
                      >
                        {sol.incidenteCodigo}
                      </button>
                    ) : (
                      <span className={tableStyles.cellPrimary}>{sol.incidenteCodigo}</span>
                    )}
                    <span className={tableStyles.cellSecondary}>
                      {sol.incidenteTipoAfectacion}
                    </span>
                  </div>
                </td>

                <td>
                  <div className={tableStyles.cellStack}>
                    <TableCuadranteTag nombre={sol.cuadranteSolicitanteNombre} />
                    <span className={tableStyles.cellSecondary}>
                      {sol.solicitadoPorNombre}
                    </span>
                  </div>
                </td>

                <td>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellPrimaryDark}>
                      {sol.cantidadSolicitada} × {sol.tipoRecurso}
                    </span>
                    <span className={tableStyles.cellSecondary}>
                      {sol.claseRecurso}
                      {sol.duracionEstimadaHoras ? ` · ${sol.duracionEstimadaHoras} h est.` : ''}
                    </span>
                  </div>
                </td>

                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip variant={urgCfg.variant} size="sm">
                    {urgCfg.label}
                  </Chip>
                </td>

                <td>
                  <div className={tableStyles.cellStack}>
                    <Chip variant={estCfg.variant} size="sm" dot>
                      {estCfg.label}
                    </Chip>
                    {sol.estado === 'RECHAZADA' && sol.motivoRechazo && (
                      <span className={styles.motivoRechazo}>
                        Motivo: {sol.motivoRechazo}
                      </span>
                    )}
                  </div>
                </td>

                <td>
                  {sol.asignaciones.length === 0 ? (
                    <span className={tableStyles.cellEmpty}>Sin asignaciones</span>
                  ) : (
                    <div className={styles.asignacionesList}>
                      {sol.asignaciones.map((a) => (
                        <div key={a.id} className={styles.asignacionItem}>
                          <strong>{a.recursoNombre}</strong> ({a.cantidadAsignada}) — Origen:{' '}
                          {a.cuadranteOrigenNombre}
                          <div className={styles.asignacionMeta}>
                            {ESTADO_ASIG_LABEL[a.estado] ?? a.estado}
                            {a.esConsumible
                              ? ` · Cons: ${a.cantidadConsumida} / Dev: ${a.cantidadDevuelta}`
                              : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </td>

                <td className={tableStyles.actionsCell}>
                  {actions.length > 0 ? (
                    <TableRowActions mode="labeled" actions={actions} />
                  ) : (
                    <span className={tableStyles.cellEmpty}>Sin acciones</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default SolicitudesApoyoTabla;
