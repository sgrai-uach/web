'use client';

import React from 'react';
import Chip, { type ChipSize, type ChipVariant } from '@/components/ui/Chip';
import { ESTADO_EVENTO_ATP_LABEL, type EstadoEventoAtp } from '@/types/eventoAtp';

const VARIANTE_ESTADO: Record<EstadoEventoAtp, ChipVariant> = {
  ACTIVO: 'success',
  FINALIZADO: 'neutral',
  CANCELADO: 'danger',
};

export interface EventoAtpEstadoChipProps {
  estado: EstadoEventoAtp;
  size?: ChipSize;
  dot?: boolean;
  testId?: string;
}

/**
 * Chip semántico institucional para el estado de un Evento ATP.
 */
export default function EventoAtpEstadoChip({
  estado,
  size = 'sm',
  dot = true,
  testId,
}: EventoAtpEstadoChipProps) {
  return (
    <Chip
      variant={VARIANTE_ESTADO[estado] ?? 'neutral'}
      size={size}
      dot={dot}
      data-testid={testId ?? `evento-atp-estado-${estado.toLowerCase()}`}
    >
      {ESTADO_EVENTO_ATP_LABEL[estado] ?? estado}
    </Chip>
  );
}
