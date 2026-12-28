'use client';

import React from 'react';
import { X, Calendar, Clock } from 'lucide-react';
import type { MisionDetalleCompleto } from '@/types/misiones';
import { formatearPrioridad, formatearTipoMision } from '@/lib/utils/estadoUtils';
import { obtenerBadgeEstadoMision } from '@/lib/utils/misionHitos';
import {
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import Chip from '@/components/ui/Chip';
import styles from '@/styles/mision-detalle.module.css';

interface MisionDetalleHeaderProps {
  mision: MisionDetalleCompleto;
  onCerrar: () => void;
}

function formatFechaHeader(isoString?: string | null): string {
  if (!isoString) return 'No registrado';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      hourCycle: 'h23',
    });
  } catch {
    return isoString;
  }
}

export function obtenerTituloMisionSincronizado(mision: MisionDetalleCompleto): string {
  return mision.tipoMision === 'VERIFICACION' &&
    mision.incidente?.tipoAfectacion &&
    mision.incidente?.codigo
    ? `Verificación: ${mision.incidente.tipoAfectacion} - ${mision.incidente.codigo}`
    : mision.titulo;
}

export const MisionDetalleHeaderBadges: React.FC<{ mision: MisionDetalleCompleto }> = ({
  mision,
}) => (
  <>
    <Chip variant="inverse" size="sm" title="Código Oficial de la Misión">
      {mision.codigo}
    </Chip>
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
  </>
);

export const MisionDetalleHeaderMeta: React.FC<{ mision: MisionDetalleCompleto }> = ({
  mision,
}) => (
  <>
    <span
      title="Fecha de Despacho / Creación"
      className={styles.headerMetaItem}
    >
      <Calendar size={14} aria-hidden="true" />
      <span>Creada: {formatFechaHeader(mision.creadoEn)}</span>
    </span>

    {mision.fechaInicio && (
      <span
        title="Inicio de Operaciones en Terreno"
        className={styles.headerMetaItem}
      >
        <Clock size={14} aria-hidden="true" />
        <span>Inicio: {formatFechaHeader(mision.fechaInicio)}</span>
      </span>
    )}

    {mision.fechaCierre && (
      <span
        title="Cierre de Misión"
        className={styles.headerMetaItem}
      >
        <Clock size={14} aria-hidden="true" />
        <span>Cierre: {formatFechaHeader(mision.fechaCierre)}</span>
      </span>
    )}
  </>
);

export const MisionDetalleHeader: React.FC<MisionDetalleHeaderProps> = ({
  mision,
  onCerrar,
}) => {
  return (
    <header className={styles.modalHeader}>
      <div className={styles.headerInfo}>
        <div className={styles.headerTopRow}>
          <MisionDetalleHeaderBadges mision={mision} />
        </div>

        <h2 className={styles.headerTitle} id="mision-detalle-titulo">
          {obtenerTituloMisionSincronizado(mision)}
        </h2>

        <div className={styles.headerMetaRow}>
          <MisionDetalleHeaderMeta mision={mision} />
        </div>
      </div>

      <button
        type="button"
        className={styles.headerCloseBtn}
        onClick={onCerrar}
        aria-label="Cerrar detalle de misión"
        title="Cerrar (Esc)"
      >
        <X size={24} aria-hidden="true" />
      </button>
    </header>
  );
};
