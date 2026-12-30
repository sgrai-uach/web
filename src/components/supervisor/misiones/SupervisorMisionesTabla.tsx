'use client';

import React from 'react';
import { AlertTriangle, Compass, Eye, Shield, Users } from 'lucide-react';
import type { MisionItem } from '@/types/misiones';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/common/EmptyState';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import {
  formatearEstado,
  formatearPrioridad,
  formatearTipoMision,
  formatearTipologia,
} from '@/lib/utils/estadoUtils';
import {
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';
import styles from './SupervisorMisiones.module.css';

export type CampoOrdenSupervisorMisiones = 'codigo' | 'prioridad' | 'creadoEn';

interface SupervisorMisionesTablaProps {
  misiones: MisionItem[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
  onSeleccionarMision: (misionId: string) => void;
  ordenarPor?: CampoOrdenSupervisorMisiones | null;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenSupervisorMisiones) => void;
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
    hour12: false,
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
  ordenarPor = null,
  orden = 'desc',
  onOrdenar,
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
    <div className={tableStyles.tableWrapper}>
      <table
        className={tableStyles.table}
        aria-label="Listado de misiones tácticas en solo lectura"
      >
        <thead>
          <tr>
            <SortableTableHeader
              label="Código"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Tipo de Misión</th>
            <th scope="col">Incidente o Evento Asociado</th>
            <SortableTableHeader
              label="Prioridad"
              field="prioridad"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Unidad Asignada</th>
            <th scope="col">Cuadrante</th>
            <th scope="col">Estado</th>
            <SortableTableHeader
              label="Fechas"
              field="creadoEn"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col" className={tableStyles.thRight}>Inspección</th>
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
                className={tableStyles.rowInteractive}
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
                <td className={styles.codigoCell}>
                  <span className={tableStyles.cellCode}>{mision.codigo}</span>
                </td>

                <td className={styles.nowrapCell}>
                  <Chip variant="neutral" size="sm">
                    {formatearTipoMision(mision.tipoMision)}
                  </Chip>
                </td>

                <td className={styles.eventoCell}>
                  <div className={styles.eventoTitulo}>{asociado.titulo}</div>
                  {asociado.subtitulo && (
                    <div className={styles.eventoSub}>{asociado.subtitulo}</div>
                  )}
                  {mision.eventoAtpCodigo && (
                    <span className={styles.atpTag}>ATP: {mision.eventoAtpCodigo}</span>
                  )}
                </td>

                <td className={styles.nowrapCell}>
                  <Chip variant={obtenerVarianteChipPrioridad(mision.prioridad)} size="md">
                    {formatearPrioridad(mision.prioridad)}
                  </Chip>
                </td>

                <td className={styles.nowrapCell}>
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

                <td className={styles.nowrapCell}>
                  <TableCuadranteTag
                    nombre={mision.cuadranteNombre}
                    vacioTexto="Sin asignar"
                  />
                </td>

                <td className={styles.nowrapCell}>
                  <Chip variant={obtenerVarianteChipEstadoMision(mision.estado)} size="md" dot>
                    {formatearEstado(mision.estado)}
                  </Chip>
                  {mision.estado === 'RECHAZADA' && mision.justificacionRechazo && (
                    <div className={styles.rechazoMini} title={mision.justificacionRechazo}>
                      <AlertTriangle size={11} aria-hidden="true" />
                      <span>Con justificación de rechazo</span>
                    </div>
                  )}
                </td>

                <td className={styles.fechaCell}>
                  <div className={styles.fechasStack}>
                    <div className={styles.fechaLinea}>
                      <span className={styles.fechaEtiqueta}>Inicio:</span>{' '}
                      {fechaInicioFmt ?? <span className={styles.fechaVacia}>Sin iniciar</span>}
                    </div>
                    <div className={styles.fechaLinea}>
                      <span className={styles.fechaEtiqueta}>Cierre:</span>{' '}
                      {fechaCierreFmt ?? <span className={styles.fechaVacia}>—</span>}
                    </div>
                  </div>
                </td>

                <td className={tableStyles.actionsCell}>
                  <TableRowActions
                    mode="labeled"
                    actions={[
                      {
                        id: 'detalle',
                        label: 'Ver detalle',
                        ariaLabel: `Ver detalle de misión ${mision.codigo}`,
                        icon: <Eye size={14} />,
                        tone: 'neutral',
                        onClick: () => onSeleccionarMision(mision.id),
                      },
                    ]}
                  />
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
