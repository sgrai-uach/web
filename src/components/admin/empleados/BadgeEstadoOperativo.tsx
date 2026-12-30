'use client';

import React from 'react';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import type { EstadoOperativo } from '@/types/empleados';

export interface BadgeEstadoOperativoProps {
  estado: EstadoOperativo | null | undefined;
  /** Etiqueta alternativa (por ejemplo, para indicar que no aplica). */
  etiquetaNoAplica?: string;
}

interface ConfigEstado {
  etiqueta: string;
  variante: ChipVariant;
}

/**
 * Configuración institucional de cada estado operativo (H11).
 * Usa las variantes canónicas de <Chip /> con indicador dot.
 */
export const ESTADOS_OPERATIVOS: Record<EstadoOperativo, ConfigEstado> = {
  disponible: {
    etiqueta: 'Disponible',
    variante: 'success',
  },
  en_mision: {
    etiqueta: 'En Misión',
    variante: 'warning',
  },
  en_patrulla: {
    etiqueta: 'En Patrulla',
    variante: 'info',
  },
  descanso: {
    etiqueta: 'Descanso',
    variante: 'neutral',
  },
  licencia: {
    etiqueta: 'Licencia',
    variante: 'teal',
  },
  inactivo: {
    etiqueta: 'Inactivo',
    variante: 'danger',
  },
};

/**
 * Badge institucional que representa la disponibilidad actual (estado operativo)
 * de un funcionario. La disponibilidad siempre está presente en `usuario.estado_operativo`.
 */
export default function BadgeEstadoOperativo({
  estado,
  etiquetaNoAplica = 'No aplica',
}: BadgeEstadoOperativoProps) {
  if (!estado) {
    return (
      <Chip
        variant="neutral"
        size="md"
        dot
        data-testid="badge-estado-operativo"
      >
        {etiquetaNoAplica}
      </Chip>
    );
  }

  const config = ESTADOS_OPERATIVOS[estado] ?? ESTADOS_OPERATIVOS.inactivo;

  return (
    <Chip
      variant={config.variante}
      size="md"
      dot
      data-testid="badge-estado-operativo"
      data-estado={estado}
      title={`Estado operativo: ${config.etiqueta}`}
    >
      {config.etiqueta}
    </Chip>
  );
}
