'use client';

import React from 'react';
import { History, Calendar, Clock } from 'lucide-react';
import Chip from '@/components/ui/Chip';
import { DrawerSectionHeader } from './DrawerSectionHeader';
import type { IncidenteDetalle } from '@/services/incidentesService';
import {
  formatearHitoBitacora,
  limpiarDescripcionBitacora,
} from '@/lib/utils/estadoUtils';
import styles from '@/styles/mando.module.css';

type HitoIncidenteItem = NonNullable<IncidenteDetalle['bitacoraHitos']>[number];

interface IncidenteBitacoraSectionProps {
  bitacoraHitos?: HitoIncidenteItem[] | null;
}

function formatearFechaHoraHito(creadoEn: string): { fecha: string; hora: string } {
  const d = new Date(creadoEn);
  if (Number.isNaN(d.getTime())) {
    return { fecha: creadoEn, hora: '' };
  }
  return {
    fecha: d.toLocaleDateString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }),
    hora: d.toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
  };
}

export const IncidenteBitacoraSection: React.FC<IncidenteBitacoraSectionProps> = ({
  bitacoraHitos,
}) => {
  if (!bitacoraHitos || bitacoraHitos.length === 0) {
    return null;
  }

  return (
    <section
      data-testid="incidente-bitacora-section"
      className={styles.drawerSection}
    >
      <DrawerSectionHeader
        icono={<History size={18} />}
        titulo={`Bitácora Operativa del Incidente (${bitacoraHitos.length})`}
      />

      <div className={styles.bitacoraList}>
        {bitacoraHitos.map((hito) => {
          const { fecha, hora } = formatearFechaHoraHito(hito.creadoEn);
          const tituloHito = formatearHitoBitacora(hito.hito);
          const descripcion = limpiarDescripcionBitacora(hito.descripcion);

          return (
            <article
              key={hito.id}
              data-testid={`incidente-bitacora-item-${hito.hito}`}
              className={styles.bitacoraCard}
            >
              <div className={styles.bitacoraHeader}>
                <div className={styles.bitacoraTitleRow}>
                  <strong className={styles.bitacoraTitle}>
                    {tituloHito}
                  </strong>
                  {hito.misionCodigo && (
                    <Chip variant="neutral" size="sm">
                      {hito.misionCodigo}
                    </Chip>
                  )}
                </div>

                <span className={styles.bitacoraMeta}>
                  <Calendar size={12} aria-hidden="true" />
                  <span>{fecha}</span>
                  {hora && (
                    <>
                      <Clock size={12} aria-hidden="true" style={{ marginLeft: '2px' }} />
                      <span>{hora}</span>
                    </>
                  )}
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: '0.8125rem',
                  lineHeight: 1.45,
                  color: 'var(--color-text-dark, #2B2B2B)',
                }}
              >
                {descripcion}
              </p>

              {hito.registradoPor && (
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-text-muted, #5F676E)',
                  }}
                >
                  Registrado por: {hito.registradoPor}
                </span>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default IncidenteBitacoraSection;
