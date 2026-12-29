'use client';

import React from 'react';
import { AlertTriangle, FileQuestion, RefreshCw, ShieldAlert } from 'lucide-react';
import { ModalSectionCard } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import styles from '@/styles/mision-detalle.module.css';

export interface MisionDetalleErrorStateProps {
  error: string;
  codigoError?: number;
  onReintentar?: () => void;
  onCerrar?: () => void;
  textoBotonCerrar?: string;
}

export const MisionDetalleErrorState: React.FC<MisionDetalleErrorStateProps> = ({
  error,
  codigoError,
  onReintentar,
  onCerrar,
  textoBotonCerrar = 'Volver al listado',
}) => {
  const titulo =
    codigoError === 403
      ? 'Acceso Restringido'
      : codigoError === 404
        ? 'Misión No Encontrada'
        : 'Error al consultar la misión';

  return (
    <ModalSectionCard>
      <div className={styles.emptyStateContainer} role="alert">
        {codigoError === 403 ? (
          <ShieldAlert size={44} color="var(--color-danger, #D32F2F)" aria-hidden="true" />
        ) : codigoError === 404 ? (
          <FileQuestion size={44} color="var(--color-warning, #E65100)" aria-hidden="true" />
        ) : (
          <AlertTriangle size={44} color="var(--color-danger, #D32F2F)" aria-hidden="true" />
        )}

        <Heading as="h3" variant="h3" color="charcoal" noMargin>
          {titulo}
        </Heading>

        <p className={styles.emptyStateSubtitle}>{error}</p>

        {(onReintentar || onCerrar) && (
          <div className={styles.errorActionsRow}>
            {onReintentar && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={<RefreshCw size={14} />}
                onClick={onReintentar}
              >
                Reintentar
              </Button>
            )}
            {onCerrar && (
              <Button type="button" variant="secondary" size="md" onClick={onCerrar}>
                {textoBotonCerrar}
              </Button>
            )}
          </div>
        )}
      </div>
    </ModalSectionCard>
  );
};
