'use client';

import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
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
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <caption className="sr-only">
          Listado de Eventos de Alerta Temprana Preventiva
        </caption>
        <thead>
          <tr>
            <th scope="col">Evento</th>
            <th scope="col">Clasificación</th>
            <th scope="col">Vigencia</th>
            <th scope="col">Estado</th>
            <th scope="col">Delegaciones</th>
            <th scope="col">Entidades</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((evento) => {
            const nombreDelegaciones =
              evento.delegaciones.length > 0
                ? evento.delegaciones
                    .map((delegacion) => delegacion.nombre)
                    .join(', ')
                : 'Comunal centralizado';

            return (
              <tr
                key={evento.id}
                tabIndex={0}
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
                  <div className={styles.cellStack}>
                    <span className={styles.codigo}>{evento.codigo}</span>
                    <span className={styles.nombre}>{evento.nombre}</span>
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
                  <Chip variant={VARIANTE_ESTADO[evento.estado]} size="sm">
                    {ESTADO_EVENTO_ATP_LABEL[evento.estado]}
                  </Chip>
                </td>
                <td
                  data-label="Delegaciones"
                  data-col="delegaciones"
                  className={styles.delegaciones}
                >
                  <span
                    className={styles.delegacionesTexto}
                    title={nombreDelegaciones}
                  >
                    {nombreDelegaciones}
                  </span>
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
                  className={styles.acciones}
                >
                  <span
                    className={styles.accionesWrapper}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <Button
                      href={`${basePath}/${evento.id}`}
                      variant="ghost"
                      size="sm"
                      className={styles.tableLink}
                      aria-label={`Ver detalle completo del Evento ATP ${evento.codigo}`}
                    >
                      Ver detalle
                    </Button>
                    {puedeEditar && evento.estado === 'ACTIVO' ? (
                      <Button
                        href={`${basePath}/${evento.id}/editar`}
                        variant="ghost"
                        size="sm"
                        className={styles.tableLink}
                        icon={<Pencil size={14} />}
                        aria-label={`Editar el Evento ATP ${evento.codigo}`}
                        data-testid={`btn-editar-evento-atp-${evento.id}`}
                      >
                        Editar
                      </Button>
                    ) : null}
                    {onEliminar ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className={styles.tableLinkDanger}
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
