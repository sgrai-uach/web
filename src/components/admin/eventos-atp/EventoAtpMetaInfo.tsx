'use client';

import React from 'react';
import { Calendar, ShieldAlert } from 'lucide-react';
import {
  DetailAuditMeta,
  DetailKeyValueGrid,
  DetailSectionCard,
  type DetailSectionAccent,
} from '@/components/common/drawer';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import {
  obtenerEtiquetaTipoAmenaza,
  type CuadranteEventoAtp,
  type TipoAmenazaEventoAtp,
} from '@/types/eventoAtp';

function formatearFecha(valor?: string | null): string {
  if (!valor) return '—';
  try {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'long',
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

export interface EventoAtpMetaInfoProps {
  evento: {
    tipoAmenaza?: TipoAmenazaEventoAtp | string | null;
    fechaInicio?: string | null;
    fechaTermino?: string | null;
    cuadrantes?: CuadranteEventoAtp[];
    descripcion?: string | null;
    creadoEn?: string | null;
    actualizadoEn?: string | null;
  };
  collapsible?: boolean;
  defaultOpen?: boolean;
  mostrarAuditoria?: boolean;
  accent?: DetailSectionAccent;
  testId?: string;
}

/**
 * Ficha técnica estandarizada de un Evento ATP, compartida entre el drawer
 * de resumen y la vista de detalle completo.
 */
export default function EventoAtpMetaInfo({
  evento,
  collapsible = false,
  defaultOpen = true,
  mostrarAuditoria = false,
  accent = 'teal',
  testId,
}: EventoAtpMetaInfoProps) {
  const cuadrantes = evento.cuadrantes ?? [];

  return (
    <DetailSectionCard
      title="Información del evento"
      icon={<ShieldAlert size={16} aria-hidden="true" />}
      accent={accent}
      collapsible={collapsible}
      defaultOpen={defaultOpen}
      testId={testId}
    >
      <DetailKeyValueGrid
        items={[
          {
            label: 'Tipo de amenaza',
            value: obtenerEtiquetaTipoAmenaza(evento.tipoAmenaza),
            fullWidth: true,
          },
          {
            label: 'Inicio',
            value: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={13} aria-hidden="true" />
                <span>{formatearFecha(evento.fechaInicio)}</span>
              </span>
            ),
          },
          {
            label: 'Término',
            value: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={13} aria-hidden="true" />
                <span>{formatearFecha(evento.fechaTermino)}</span>
              </span>
            ),
          },
          {
            label: 'Cuadrantes afectados',
            value:
              cuadrantes.length > 0 ? (
                <div className={tableStyles.cuadrantesList}>
                  {cuadrantes.map((cuadrante) => (
                    <TableCuadranteTag key={cuadrante.id} nombre={cuadrante.nombre} />
                  ))}
                </div>
              ) : (
                'Comunal centralizado'
              ),
            fullWidth: true,
          },
          {
            label: 'Descripción',
            value: evento.descripcion?.trim() || 'Sin descripción registrada.',
            fullWidth: true,
          },
        ]}
      />

      {mostrarAuditoria && (evento.creadoEn || evento.actualizadoEn) && (
        <DetailAuditMeta
          creadoEn={evento.creadoEn}
          actualizadoEn={evento.actualizadoEn}
        />
      )}
    </DetailSectionCard>
  );
}
