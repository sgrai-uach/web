'use client';

import React from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import type { EventoAtpResumen, EstadoEventoAtp } from '@/types/eventoAtp';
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
}: EventosAtpTablaProps) {
  return (
    <div className={`${tableStyles.tableWrapper} ${styles.responsiveWrapper}`}>
      <table
        className={`${tableStyles.table} ${styles.responsiveTable}`}
        aria-label="Listado de Eventos de Alerta Temprana Preventiva"
      >
        <thead>
          <tr>
            <th scope="col">Evento</th>
            <th scope="col">Clasificación</th>
            <th scope="col">Vigencia</th>
            <th scope="col">Estado</th>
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
                  <span
                    className={`${tableStyles.actionsGroup} ${styles.accionesWrapper}`}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <Button
                      href={`${basePath}/${evento.id}`}
                      variant="outline"
                      size="sm"
                      icon={<Eye size={14} />}
                      aria-label={`Ver detalle completo del Evento ATP ${evento.codigo}`}
                    >
                      Ver detalle
                    </Button>
                    {puedeEditar && evento.estado === 'ACTIVO' ? (
                      <Button
                        href={`${basePath}/${evento.id}/editar`}
                        variant="primary"
                        size="sm"
                        icon={<Pencil size={14} />}
                        aria-label={`Editar el Evento ATP ${evento.codigo}`}
                        data-testid={`btn-editar-evento-atp-${evento.id}`}
                      >
                        Editar
                      </Button>
                    ) : null}
                    {onEliminar ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => onEliminar(evento)}
                        icon={<Trash2 size={14} />}
                        aria-label={`Eliminar el Evento ATP ${evento.codigo}`}
                        data-testid={`btn-eliminar-evento-atp-${evento.id}`}
                      >
                        Eliminar
                      </Button>
                    ) : null}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
