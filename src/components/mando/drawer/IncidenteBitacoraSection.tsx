'use client';

import React, { useState } from 'react';
import { History, Calendar, Clock } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { DetailSectionCard } from '@/components/common/drawer';
import type { IncidenteDetalle } from '@/services/incidentesService';
import {
  formatearHitoBitacora,
  limpiarDescripcionBitacora,
} from '@/lib/utils/estadoUtils';
import styles from '@/styles/mando.module.css';

type HitoIncidenteItem = NonNullable<IncidenteDetalle['bitacoraHitos']>[number];

interface IncidenteBitacoraSectionProps {
  bitacoraHitos?: HitoIncidenteItem[] | null;
  mostrarSiVacio?: boolean;
  limiteInicial?: number;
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
  mostrarSiVacio = false,
  limiteInicial = 6,
}) => {
  const [mostrarTodos, setMostrarTodos] = useState<boolean>(false);
  const lista = Array.isArray(bitacoraHitos) ? bitacoraHitos : [];

  if (lista.length === 0 && !mostrarSiVacio) {
    return null;
  }

  const excedeLimite = lista.length > limiteInicial;
  const hitosVisibles =
    excedeLimite && !mostrarTodos ? lista.slice(0, limiteInicial) : lista;

  return (
    <DetailSectionCard
      title="Bitácora Operativa del Incidente"
      icon={<History size={16} />}
      badge={lista.length}
      testId="incidente-bitacora-section"
    >
      {lista.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted, #5F676E)', fontSize: '0.8125rem', margin: 0 }}>
          Aún no se registran hitos operativos en la bitácora de este incidente.
        </p>
      ) : (
        <>
          <div className={styles.bitacoraList}>
            {hitosVisibles.map((hito) => {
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
                      <strong className={styles.bitacoraTitle}>{tituloHito}</strong>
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

          {excedeLimite && (
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid="btn-toggle-bitacora-completa"
                onClick={() => setMostrarTodos((prev) => !prev)}
              >
                {mostrarTodos
                  ? 'Mostrar menos hitos'
                  : `Ver todos los hitos (${lista.length})`}
              </Button>
            </div>
          )}
        </>
      )}
    </DetailSectionCard>
  );
};

export default IncidenteBitacoraSection;
