'use client';

import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import type { MisionDetalleCompleto } from '@/types/misiones';
import {
  formatearPrioridad,
  formatearTipoMision,
  formatearTipologia,
} from '@/lib/utils/estadoUtils';
import { obtenerBadgeEstadoMision } from '@/lib/utils/misionHitos';
import {
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import Chip from '@/components/ui/Chip';
import styles from '@/styles/mision-detalle.module.css';

export function formatearFechaMision(isoString?: string | null): string {
  if (!isoString) return 'No registrado';
  const fecha = new Date(isoString);
  if (Number.isNaN(fecha.getTime())) return isoString;
  return fecha.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  });
}

export function obtenerTituloMisionSincronizado(mision: MisionDetalleCompleto): string {
  return mision.tipoMision === 'VERIFICACION' &&
    mision.incidente?.tipoAfectacion &&
    mision.incidente?.codigo
    ? `Verificación: ${formatearTipologia(mision.incidente.tipoAfectacion)} - ${mision.incidente.codigo}`
    : mision.titulo;
}

export interface MisionDetalleHeaderBadgesProps {
  mision: MisionDetalleCompleto;
  mostrarCodigo?: boolean;
  extraBadges?: React.ReactNode;
}

export const MisionDetalleHeaderBadges: React.FC<MisionDetalleHeaderBadgesProps> = ({
  mision,
  mostrarCodigo = false,
  extraBadges,
}) => (
  <>
    {mostrarCodigo && (
      <Chip variant="inverse" size="sm" title="Código de la misión táctica">
        {mision.codigo}
      </Chip>
    )}
    <Chip variant="neutral" size="sm" title="Tipo de Misión Táctica">
      {formatearTipoMision(mision.tipoMision)}
    </Chip>
    <Chip
      variant={obtenerVarianteChipEstadoMision(mision.estado)}
      size="sm"
      title={`Estado operativo: ${obtenerBadgeEstadoMision(mision.estado).label}`}
    >
      {obtenerBadgeEstadoMision(mision.estado).label}
    </Chip>
    <Chip
      variant={obtenerVarianteChipPrioridad(mision.prioridad)}
      size="sm"
      title={`Prioridad: ${formatearPrioridad(mision.prioridad)}`}
    >
      {formatearPrioridad(mision.prioridad)}
    </Chip>
    {extraBadges}
  </>
);

export interface MisionDetalleHeaderMetaProps {
  mision: MisionDetalleCompleto;
  mostrarInicioSinIniciar?: boolean;
}

export const MisionDetalleHeaderMeta: React.FC<MisionDetalleHeaderMetaProps> = ({
  mision,
  mostrarInicioSinIniciar = false,
}) => (
  <>
    <span title="Fecha de Despacho / Creación" className={styles.headerMetaItem}>
      <Calendar size={14} aria-hidden="true" />
      <span>Creada: {formatearFechaMision(mision.creadoEn)}</span>
    </span>

    {(mision.fechaInicio || mostrarInicioSinIniciar) && (
      <span title="Inicio de Operaciones en Terreno" className={styles.headerMetaItem}>
        <Clock size={14} aria-hidden="true" />
        <span>
          Inicio: {mision.fechaInicio ? formatearFechaMision(mision.fechaInicio) : 'Sin iniciar'}
        </span>
      </span>
    )}

    {mision.fechaCierre && (
      <span title="Cierre de Misión" className={styles.headerMetaItem}>
        <Clock size={14} aria-hidden="true" />
        <span>Cierre: {formatearFechaMision(mision.fechaCierre)}</span>
      </span>
    )}
  </>
);
