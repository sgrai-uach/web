'use client';

import React from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';
import TableRowActions from '@/components/common/TableRowActions';
import type { CampoOrdenEventosAtp, EventoAtpResumen, EstadoEventoAtp } from '@/types/eventoAtp';
import {
  ESTADO_EVENTO_ATP_LABEL,
  obtenerEtiquetaTipoAmenaza,
} from '@/types/eventoAtp';
import EventoAtpNivelBadge from './EventoAtpNivelBadge';
import styles from './EventosAtpListado.module.css';

const VARIANTE_ESTADO: Record<EstadoEventoAtp, ChipVariant> = {
  ACTIVO: 'success',
  FINALIZADO: 'neutral',
  CANCELADO: 'danger',
};

function formatearFecha(valor: string): string {
  try {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      hourCycle: 'h23',
    }).format(new Date(valor));
  } catch {
    return valor;
  }
}

export interface EventosAtpTablaProps {
  eventos: EventoAtpResumen[];
  basePath: string;
  puedeEditar?: boolean;
  onSeleccionar: (evento: EventoAtpResumen) => void;
  onEliminar?: (evento: EventoAtpResumen) => void;
  ordenarPor?: CampoOrdenEventosAtp;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenEventosAtp) => void;
}

/**
 * Tabla institucional del listado de Eventos ATP (H62).
 */
export default function EventosAtpTabla({
  eventos,
  basePath,
  puedeEditar = false,
  onSeleccionar,
  onEliminar,
  ordenarPor,
  orden = 'desc',
  onOrdenar,
}: EventosAtpTablaProps) {
  return (
    <div className={`${tableStyles.tableWrapper} ${styles.responsiveWrapper}`}>
      <table
        className={`${tableStyles.table} ${styles.responsiveTable}`}
        aria-label="Listado de Eventos de Alerta Temprana Preventiva"
      >
        <thead>
          <tr>
            <SortableTableHeader
              label="Evento"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <SortableTableHeader
              label="Clasificación"
              field="nivelAlerta"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <SortableTableHeader
              label="Vigencia"
              field="fechaInicio"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <SortableTableHeader
              label="Estado"
              field="estado"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Cuadrantes</th>
            <th scope="col" className={tableStyles.thCenter}>Entidades</th>
            <th scope="col" className={tableStyles.thRight}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((evento) => {
            return (
              <tr
                key={evento.id}
                tabIndex={0}
                className={tableStyles.rowInteractive}
                aria-label={`Ver resumen del Evento ATP ${evento.codigo}`}
                onClick={() => onSeleccionar(evento)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSeleccionar(evento);
                  }
                }}
              >
                <td
                  data-label="Evento"
                  data-col="evento"
                  className={styles.eventoCell}
                >
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellCode}>{evento.codigo}</span>
                    <span className={tableStyles.cellPrimary}>{evento.nombre}</span>
                  </div>
                </td>
                <td
                  data-label="Clasificación"
                  data-col="clasificacion"
                  className={styles.clasificacionCell}
                >
                  <div
                    className={`${styles.cellStack} ${styles.cellStackClasificacion}`}
                  >
                    <span className={styles.amenaza}>
                      {obtenerEtiquetaTipoAmenaza(evento.tipoAmenaza)}
                    </span>
                    <EventoAtpNivelBadge nivel={evento.nivelAlerta} />
                  </div>
                </td>
                <td
                  data-label="Vigencia"
                  data-col="vigencia"
                  className={styles.vigenciaCell}
                >
                  <div
                    className={`${styles.cellStack} ${styles.cellStackVigencia}`}
                  >
                    <span className={styles.fechaLinea}>
                      <span className={styles.fechaLabel}>Inicio</span>
                      {formatearFecha(evento.fechaInicio)}
                    </span>
                    <span className={styles.fechaLinea}>
                      <span className={styles.fechaLabel}>Término</span>
                      {formatearFecha(evento.fechaTermino)}
                    </span>
                  </div>
                </td>
                <td data-label="Estado" data-col="estado">
                  <Chip variant={VARIANTE_ESTADO[evento.estado]} size="md" dot>
                    {ESTADO_EVENTO_ATP_LABEL[evento.estado]}
                  </Chip>
                </td>
                <td
                  data-label="Cuadrantes"
                  data-col="cuadrantes"
                  className={styles.cuadrantes}
                >
                  <div className={tableStyles.cuadrantesList}>
                    {evento.cuadrantes.length > 0 ? (
                      evento.cuadrantes.map((cuadrante) => (
                        <TableCuadranteTag
                          key={cuadrante.id}
                          nombre={cuadrante.nombre}
                        />
                      ))
                    ) : (
                      <TableCuadranteTag
                        nombre="Comunal centralizado"
                        esComunal
                      />
                    )}
                  </div>
                </td>
                <td
                  data-label="Entidades"
                  data-col="entidades"
                  className={styles.entidades}
                >
                  <span title={`${evento.totalVinculados} entidades vinculadas`}>
                    {evento.totalVinculados}
                  </span>
                </td>
                <td
                  data-label="Acciones"
                  data-col="acciones"
                  className={tableStyles.actionsCell}
                >
                  <TableRowActions
                    mode="icon"
                    className={styles.accionesWrapper}
                    actions={[
                      {
                        id: 'detalle',
                        label: 'Ver detalle',
                        ariaLabel: `Ver detalle completo del Evento ATP ${evento.codigo}`,
                        title: `Ver detalle completo del Evento ATP ${evento.codigo}`,
                        icon: <Eye size={15} />,
                        tone: 'neutral',
                        href: `${basePath}/${evento.id}`,
                      },
                      ...(puedeEditar
                        ? [
                            {
                              id: 'editar',
                              label: 'Editar',
                              ariaLabel: `Editar el Evento ATP ${evento.codigo}`,
                              title:
                                evento.estado !== 'ACTIVO'
                                  ? 'Solo se pueden editar Eventos ATP en estado Activo'
                                  : `Editar el Evento ATP ${evento.codigo}`,
                              icon: <Pencil size={15} />,
                              tone: 'primary' as const,
                              href:
                                evento.estado === 'ACTIVO'
                                  ? `${basePath}/${evento.id}/editar`
                                  : undefined,
                              disabled: evento.estado !== 'ACTIVO',
                              testId: `btn-editar-evento-atp-${evento.id}`,
                            },
                          ]
                        : []),
                      ...(onEliminar
                        ? [
                            {
                              id: 'eliminar',
                              label: 'Eliminar',
                              ariaLabel: `Eliminar el Evento ATP ${evento.codigo}`,
                              title: `Eliminar el Evento ATP ${evento.codigo}`,
                              icon: <Trash2 size={15} />,
                              tone: 'danger' as const,
                              onClick: () => onEliminar(evento),
                              testId: `btn-eliminar-evento-atp-${evento.id}`,
                            },
                          ]
                        : []),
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
}
