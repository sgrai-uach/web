'use client';

import React from 'react';
import { Wrench } from 'lucide-react';
import Chip from '@/components/ui/Chip';
import { DetailSectionCard } from '@/components/common/drawer';
import styles from './UnidadOperativaDrawer.module.css';

export interface UnidadRecursoItem {
  id: string;
  cardTestId?: string;
  nombre: string;
  tipoLabel?: string;
  badgeLabel?: string;
  descripcion?: string | null;
  especificaciones?: Record<string, unknown> | null;
}

export interface UnidadRecursosSectionProps {
  title: string;
  icon?: React.ReactNode;
  recursos: UnidadRecursoItem[];
  emptyText: string;
  listTestId?: string;
  mostrarBadgeCantidad?: boolean;
  testId?: string;
}

/**
 * Sección estandarizada de equipamiento logístico y vehículos para drawers de unidades.
 */
export const UnidadRecursosSection: React.FC<UnidadRecursosSectionProps> = ({
  title,
  icon = <Wrench size={16} />,
  recursos,
  emptyText,
  listTestId,
  mostrarBadgeCantidad = true,
  testId,
}) => {
  return (
    <DetailSectionCard
      title={title}
      icon={icon}
      badge={mostrarBadgeCantidad ? recursos.length : undefined}
      testId={testId}
    >
      {recursos.length > 0 ? (
        <div className={styles.recursosList} data-testid={listTestId}>
          {recursos.map((r) => {
            const entries = r.especificaciones
              ? Object.entries(r.especificaciones).filter(
                  ([, valor]) => valor !== null && valor !== undefined && String(valor).trim() !== ''
                )
              : [];

            return (
              <div
                key={r.id}
                className={styles.recursoCard}
                data-testid={r.cardTestId}
              >
                <div className={styles.recursoHeaderRow}>
                  <div>
                    <div className={styles.recursoNombre}>{r.nombre}</div>
                    {r.tipoLabel && (
                      <div className={styles.recursoTipo}>{r.tipoLabel}</div>
                    )}
                  </div>
                  {r.badgeLabel && (
                    <Chip variant="neutral" size="sm">
                      {r.badgeLabel}
                    </Chip>
                  )}
                </div>

                {r.descripcion && (
                  <p className={styles.recursoDescripcion}>{r.descripcion}</p>
                )}

                {entries.length > 0 && (
                  <div
                    className={styles.especificacionesContainer}
                    data-testid="especificaciones-container"
                  >
                    {entries.map(([clave, valor]) => (
                      <div key={clave} className={styles.especificacionItem}>
                        <span className={styles.especificacionClave}>{clave}:</span>{' '}
                        <span>{String(valor)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className={styles.emptyText}>{emptyText}</p>
      )}
    </DetailSectionCard>
  );
};

export default UnidadRecursosSection;
