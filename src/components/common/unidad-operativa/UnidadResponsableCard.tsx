'use client';

import React from 'react';
import { Mail, Phone, Users } from 'lucide-react';
import Chip from '@/components/ui/Chip';
import { DetailSectionCard } from '@/components/common/drawer';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';
import styles from './UnidadOperativaDrawer.module.css';

export interface UnidadResponsableCardProps {
  title: string;
  nombre?: string | null;
  emptyNombre?: string;
  email?: string | null;
  rut?: string | null;
  telefono?: string | null;
  badge?: React.ReactNode;
  testId?: string;
}

/**
 * Tarjeta estandarizada del responsable en terreno (Delegado de Cuadrilla o Líder de Patrulla).
 */
export const UnidadResponsableCard: React.FC<UnidadResponsableCardProps> = ({
  title,
  nombre,
  emptyNombre = 'Sin responsable asignado',
  email,
  rut,
  telefono,
  badge,
  testId,
}) => {
  const nombreMostrar = nombre?.trim() || emptyNombre;
  const inicial = nombre?.trim() ? nombre.trim().charAt(0).toUpperCase() : 'R';

  return (
    <DetailSectionCard title={title} icon={<Users size={16} />} testId={testId}>
      <div className={styles.responsableContainer}>
        <div className={styles.responsableAvatar} aria-hidden="true">
          {inicial}
        </div>
        <div className={styles.responsableDetails}>
          <div className={styles.responsableHeaderRow}>
            <span className={styles.responsableNombre}>{nombreMostrar}</span>
            {badge}
          </div>
          {(email || rut || telefono) && (
            <div className={styles.responsableMeta}>
              {email && (
                <span className={styles.responsableEmail}>
                  <Mail size={12} aria-hidden="true" />
                  <span>{email}</span>
                </span>
              )}
              {rut && (
                <Chip variant="neutral" size="sm">
                  RUT: {formatearRutVisual(rut)}
                </Chip>
              )}
              {telefono && (
                <a
                  href={`tel:${normalizarTelefonoParaEnvio(telefono)}`}
                  className={styles.telefonoLink}
                  title={`Llamar a ${nombreMostrar}`}
                >
                  <Phone size={12} aria-hidden="true" />
                  <span>{formatearTelefonoVisual(telefono)}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </DetailSectionCard>
  );
};

export default UnidadResponsableCard;
