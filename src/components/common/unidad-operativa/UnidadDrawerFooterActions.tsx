'use client';

import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';

export interface UnidadDrawerFooterActionsProps {
  puedeDesactivar?: boolean;
  onDesactivar?: () => void;
  desactivarLabel?: string;
  desactivarDisabled?: boolean;
  desactivarTitle?: string;
  desactivarAriaLabel?: string;
  desactivarTestId?: string;
  puedeEditar?: boolean;
  onEditar?: () => void;
  editarLabel?: string;
  editarDisabled?: boolean;
  editarTitle?: string;
  editarAriaLabel?: string;
  editarTestId?: string;
}

/**
 * Acciones de pie estandarizadas para drawers de Patrullas y Cuadrillas:
 * orden consistente [Desactivar] + [Editar] con tooltips accesibles.
 */
export const UnidadDrawerFooterActions: React.FC<UnidadDrawerFooterActionsProps> = ({
  puedeDesactivar = false,
  onDesactivar,
  desactivarLabel = 'Desactivar',
  desactivarDisabled = false,
  desactivarTitle,
  desactivarAriaLabel,
  desactivarTestId,
  puedeEditar = false,
  onEditar,
  editarLabel = 'Editar',
  editarDisabled = false,
  editarTitle,
  editarAriaLabel,
  editarTestId,
}) => {
  if (!puedeDesactivar && !puedeEditar) {
    return null;
  }

  return (
    <>
      {puedeDesactivar && onDesactivar && (
        <span title={desactivarTitle}>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={desactivarDisabled}
            icon={<Trash2 size={15} aria-hidden="true" />}
            onClick={onDesactivar}
            title={desactivarTitle}
            aria-label={desactivarAriaLabel || desactivarLabel}
            data-testid={desactivarTestId}
          >
            {desactivarLabel}
          </Button>
        </span>
      )}

      {puedeEditar && onEditar && (
        <span title={editarTitle}>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={editarDisabled}
            icon={<Pencil size={15} aria-hidden="true" />}
            onClick={onEditar}
            title={editarTitle}
            aria-label={editarAriaLabel || editarLabel}
            data-testid={editarTestId}
          >
            {editarLabel}
          </Button>
        </span>
      )}
    </>
  );
};

export default UnidadDrawerFooterActions;
