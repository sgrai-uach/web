'use client';

import React from 'react';
import { Phone, Users } from 'lucide-react';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import { DetailSectionCard } from '@/components/common/drawer';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';
import styles from './UnidadOperativaDrawer.module.css';

export interface UnidadIntegranteItem {
  id: string;
  rowTestId?: string;
  telTestId?: string;
  nombre: string;
  rut?: string | null;
  cargo?: string | null;
  especialidad?: string | null;
  telefono?: string | null;
  destacado?: boolean;
  rolBadge?: {
    label: string;
    variant?: ChipVariant;
    icon?: React.ReactNode;
  };
}

export interface UnidadIntegrantesSectionProps {
  title: string;
  integrantes: UnidadIntegranteItem[];
  emptyText: string;
  listTestId?: string;
  mostrarSinTelefono?: boolean;
  testId?: string;
}

/**
 * Nómina estandarizada de integrantes para drawers de Patrullas y Cuadrillas.
 */
export const UnidadIntegrantesSection: React.FC<UnidadIntegrantesSectionProps> = ({
  title,
  integrantes,
  emptyText,
  listTestId,
  mostrarSinTelefono = false,
  testId,
}) => {
  return (
    <DetailSectionCard
      title={title}
      icon={<Users size={16} />}
      badge={integrantes.length}
      testId={testId}
    >
      {integrantes.length > 0 ? (
        <div className={styles.integrantesList} data-testid={listTestId}>
          {integrantes.map((item) => (
            <div
              key={item.id}
              className={`${styles.integranteRow} ${item.destacado ? styles.integranteDestacado : ''}`.trim()}
              data-testid={item.rowTestId}
            >
              <div className={styles.integranteMain}>
                <span className={styles.integranteNombre}>{item.nombre}</span>
                {(item.cargo || item.especialidad) && (
                  <div className={styles.integranteCargoGroup}>
                    {item.cargo && (
                      <Chip variant="teal" size="sm">
                        {item.cargo}
                      </Chip>
                    )}
                    {item.especialidad && (
                      <span className={styles.especialidadText}>• {item.especialidad}</span>
                    )}
                  </div>
                )}
              </div>

              <div className={styles.integranteContact}>
                {item.rut && (
                  <Chip variant="neutral" size="sm">
                    {formatearRutVisual(item.rut)}
                  </Chip>
                )}
                {item.telefono ? (
                  <a
                    href={`tel:${normalizarTelefonoParaEnvio(item.telefono)}`}
                    className={styles.telefonoLink}
                    title={`Llamar a ${item.nombre}`}
                    data-testid={item.telTestId}
                  >
                    <Phone size={12} aria-hidden="true" />
                    <span>{formatearTelefonoVisual(item.telefono)}</span>
                  </a>
                ) : mostrarSinTelefono ? (
                  <span className={styles.sinTelefono}>Sin teléfono</span>
                ) : null}
                {item.rolBadge && (
                  <Chip
                    variant={item.rolBadge.variant ?? 'neutral'}
                    size="sm"
                    icon={item.rolBadge.icon}
                  >
                    {item.rolBadge.label}
                  </Chip>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className={styles.emptyText}>{emptyText}</p>
      )}
    </DetailSectionCard>
  );
};

export default UnidadIntegrantesSection;
