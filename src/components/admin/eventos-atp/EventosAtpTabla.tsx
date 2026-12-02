'use client';

import React from 'react';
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
      month: 'short',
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
  onSeleccionar: (evento: EventoAtpResumen) => void;
}

/**
 * Tabla institucional del listado de Eventos ATP (H62).
 */
export default function EventosAtpTabla({
  eventos,
  basePath,
  onSeleccionar,
}: EventosAtpTablaProps) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <caption className="sr-only">
          Listado de Eventos de Alerta Temprana Preventiva
        </caption>
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Nombre del evento</th>
            <th scope="col">Tipo de amenaza</th>
            <th scope="col">Nivel de alerta</th>
            <th scope="col">Inicio</th>
            <th scope="col">Término</th>
            <th scope="col">Estado</th>
            <th scope="col">Delegaciones afectadas</th>
            <th scope="col">Entidades</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((evento) => (
            <tr
              key={evento.id}
              tabIndex={0}
              role="button"
              aria-label={`Ver resumen del Evento ATP ${evento.codigo}`}
              onClick={() => onSeleccionar(evento)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSeleccionar(evento);
                }
              }}
            >
              <td className={styles.codigo}>{evento.codigo}</td>
              <td className={styles.nombre}>{evento.nombre}</td>
              <td>{obtenerEtiquetaTipoAmenaza(evento.tipoAmenaza)}</td>
              <td>
                <EventoAtpNivelBadge nivel={evento.nivelAlerta} />
              </td>
              <td className={styles.fechas}>
                {formatearFecha(evento.fechaInicio)}
              </td>
              <td className={styles.fechas}>
                {formatearFecha(evento.fechaTermino)}
              </td>
              <td>
                <Chip variant={VARIANTE_ESTADO[evento.estado]} size="sm">
                  {ESTADO_EVENTO_ATP_LABEL[evento.estado]}
                </Chip>
              </td>
              <td className={styles.delegaciones}>
                {evento.delegaciones.length > 0
                  ? evento.delegaciones
                      .map((delegacion) => delegacion.nombre)
                      .join(', ')
                  : 'Comunal centralizado'}
              </td>
              <td>{evento.totalVinculados}</td>
              <td className={styles.acciones}>
                <span onClick={(event) => event.stopPropagation()}>
                  <Button
                    href={`${basePath}/${evento.id}`}
                    variant="ghost"
                    size="sm"
                    className={styles.tableLink}
                  >
                    Ver detalle completo
                  </Button>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
