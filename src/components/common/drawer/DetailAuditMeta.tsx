'use client';

import React from 'react';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import styles from './DetailDrawer.module.css';

export interface DetailAuditMetaProps {
  creadoEn?: string | null;
  actualizadoEn?: string | null;
  eliminadoEn?: string | null;
  actualizadoTestId?: string;
  eliminadoTestId?: string;
  className?: string;
}

export const DetailAuditMeta: React.FC<DetailAuditMetaProps> = ({
  creadoEn,
  actualizadoEn,
  eliminadoEn,
  actualizadoTestId,
  eliminadoTestId,
  className = '',
}) => {
  if (!creadoEn && !actualizadoEn && !eliminadoEn) {
    return null;
  }

  return (
    <div className={`${styles.auditMeta} ${className}`.trim()}>
      {creadoEn && (
        <span>
          <strong>Creado:</strong> {formatearFechaHoraChile(creadoEn)}
        </span>
      )}
      {actualizadoEn && (
        <span data-testid={actualizadoTestId}>
          <strong>Última actualización:</strong> {formatearFechaHoraChile(actualizadoEn)}
        </span>
      )}
      {eliminadoEn && (
        <span className={styles.auditDeleted} data-testid={eliminadoTestId}>
          <strong>Eliminado / Dado de baja:</strong> {formatearFechaHoraChile(eliminadoEn)}
        </span>
      )}
    </div>
  );
};

export default DetailAuditMeta;
