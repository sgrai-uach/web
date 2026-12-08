'use client';

import React from 'react';
import { AlertTriangle, Compass, Eye, Shield, Users } from 'lucide-react';
import type { MisionItem } from '@/types/misiones';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/common/EmptyState';
import {
  formatearEstado,
  formatearPrioridad,
  formatearTipoMision,
  formatearTipologia,
} from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoMision } from '@/lib/utils/chipVariants';
import styles from './SupervisorMisiones.module.css';

interface SupervisorMisionesTablaProps {
  misiones: MisionItem[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
  onSeleccionarMision: (misionId: string) => void;
}

function formatearFechaTabla(iso?: string | null): string | null {
  if (!iso) return null;
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return null;
  return fecha.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function resolverAsociadoMision(mision: MisionItem): {
  titulo: string;
  subtitulo: string | null;
} {
  if (mision.incidenteCodigo) {
    return {
      titulo: mision.incidenteCodigo,
      subtitulo: mision.incidenteTipoAfectacion
        ? formatearTipologia(mision.incidenteTipoAfectacion)
        : mision.titulo,
    };
  }
  if (mision.eventoPrevencionCodigo || mision.eventoPrevencionNombre) {
    return {
      titulo: mision.eventoPrevencionCodigo || 'Evento preventivo',
      subtitulo: mision.eventoPrevencionNombre || mision.titulo,
    };
  }
  if (mision.prevencionCodigo || mision.prevencionNombre) {
    return {
      titulo: mision.prevencionCodigo || 'Punto crítico',
      subtitulo: mision.prevencionNombre || mision.titulo,
    };
  }
  if (mision.recuperacionCodigo || mision.recuperacionNombre) {
    return {
      titulo: mision.recuperacionCodigo || 'Operativo de recuperación',
      subtitulo: mision.recuperacionNombre || mision.titulo,
    };
  }
  return {
    titulo: mision.titulo || 'Operativo independiente',
    subtitulo: null,
  };
}

export const SupervisorMisionesTabla: React.FC<SupervisorMisionesTablaProps> = ({
  misiones,
  cargando,
  hayFiltrosActivos,
  onLimpiarFiltros,
  onSeleccionarMision,
}) => {
  if (cargando) {
    return (
      <div className={styles.loadingBox} role="status" aria-live="polite">
        Cargando listado de misiones tácticas...
      </div>
    );
  }

  if (misiones.length === 0) {
    return (
      <EmptyState
        icon={<Compass size={32} />}
        title={
          hayFiltrosActivos
            ? 'No hay misiones coincidentes'
            : 'No existen misiones registradas'
        }
        description={
          hayFiltrosActivos
            ? 'No se encontraron misiones tácticas que coincidan con los filtros aplicados. Ajuste o limpie los criterios de búsqueda.'
            : 'Actualmente no existen misiones tácticas desplegadas o registradas en el sistema.'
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
    <div className={styles.tableWrapper}>
      <table className={styles.table} aria-label="Listado de misiones tácticas en solo lectura">
        <thead>
          <tr className={styles.tableHeadRow}>
            <th className={styles.th}>Código</th>
            <th className={styles.th}>Tipo de Misión</th>
            <th className={styles.th}>Incidente o Evento Asociado</th>
            <th className={styles.th}>Unidad Asignada</th>
            <th className={styles.th}>Delegación</th>
            <th className={styles.th}>Estado</th>
            <th className={styles.th}>Fecha de Inicio</th>
            <th className={styles.th}>Fecha de Cierre</th>
            <th className={styles.th}>Inspección</th>
          </tr>
        </thead>
        <tbody>
          {misiones.map((mision) => {
            const asociado = resolverAsociadoMision(mision);
            const fechaInicioFmt = formatearFechaTabla(mision.fechaInicio);
            const fechaCierreFmt = formatearFechaTabla(mision.fechaCierre);

            return (
              <tr
                key={mision.id}
                className={styles.tr}
                tabIndex={0}
                aria-label={`Inspeccionar misión ${mision.codigo}`}
                onClick={() => onSeleccionarMision(mision.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSeleccionarMision(mision.id);
                  }
                }}
              >
                <td className={`${styles.td} ${styles.codigoCell}`}>
                  <div>{mision.codigo}</div>
                  <div className={styles.prioridadSub}>
                    Prioridad: {formatearPrioridad(mision.prioridad)}
                  </div>
                </td>

                <td className={`${styles.td} ${styles.nowrapCell}`}>
                  <Chip variant="neutral" size="sm">
                    {formatearTipoMision(mision.tipoMision)}
                  </Chip>
                </td>

                <td className={`${styles.td} ${styles.eventoCell}`}>
                  <div className={styles.eventoTitulo}>{asociado.titulo}</div>
                  {asociado.subtitulo && (
                    <div className={styles.eventoSub}>{asociado.subtitulo}</div>
                  )}
                  {mision.eventoAtpCodigo && (
                    <span className={styles.atpTag}>ATP: {mision.eventoAtpCodigo}</span>
                  )}
                </td>

                <td className={`${styles.td} ${styles.nowrapCell}`}>
                  {mision.cuadrillaNombre ? (
                    <span className={styles.unidadCell}>
                      <Users size={13} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
                      <span>{mision.cuadrillaNombre}</span>
                    </span>
                  ) : mision.patrullaNombre ? (
                    <span className={styles.unidadCell}>
                      <Shield size={13} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
                      <span>{mision.patrullaNombre}</span>
                    </span>
                  ) : (
                    <span className={styles.sinAsignar}>Sin asignar</span>
                  )}
                </td>

                <td className={`${styles.td} ${styles.delegacionCell}`}>
                  {mision.delegacionNombre || 'Sin asignar'}
                </td>

                <td className={`${styles.td} ${styles.nowrapCell}`}>
                  <Chip variant={obtenerVarianteChipEstadoMision(mision.estado)} size="sm">
                    {formatearEstado(mision.estado)}
                  </Chip>
                  {mision.estado === 'RECHAZADA' && mision.justificacionRechazo && (
                    <div className={styles.rechazoMini} title={mision.justificacionRechazo}>
                      <AlertTriangle size={11} aria-hidden="true" />
                      <span>Con justificación de rechazo</span>
                    </div>
                  )}
                </td>

                <td className={`${styles.td} ${styles.fechaCell}`}>
                  {fechaInicioFmt ?? <span className={styles.fechaVacia}>Sin iniciar</span>}
                </td>

                <td className={`${styles.td} ${styles.fechaCell}`}>
                  {fechaCierreFmt ?? <span className={styles.fechaVacia}>—</span>}
                </td>

                <td className={`${styles.td} ${styles.nowrapCell}`}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSeleccionarMision(mision.id);
                    }}
                    aria-label={`Ver detalle de misión ${mision.codigo}`}
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>Ver detalle</span>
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

export default SupervisorMisionesTabla;
