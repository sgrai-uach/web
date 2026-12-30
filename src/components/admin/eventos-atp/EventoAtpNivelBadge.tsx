'use client';

import React from 'react';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import type { NivelAlertaEventoAtp } from '@/types/eventoAtp';

const VARIANTE_POR_NIVEL: Record<NivelAlertaEventoAtp, ChipVariant> = {
  VERDE: 'success',
  AMARILLA: 'warning',
  ROJA: 'danger',
};

const ETIQUETA_POR_NIVEL: Record<NivelAlertaEventoAtp, string> = {
  VERDE: 'Alerta Verde',
  AMARILLA: 'Alerta Amarilla',
  ROJA: 'Alerta Roja',
};

export interface EventoAtpNivelBadgeProps {
  nivel: NivelAlertaEventoAtp;
}

/**
 * Badge temático institucional para el nivel de alerta comunal de un Evento ATP.
 */
export default function EventoAtpNivelBadge({
  nivel,
}: EventoAtpNivelBadgeProps) {
  const etiqueta = ETIQUETA_POR_NIVEL[nivel] ?? nivel;

  return (
    <Chip
      variant={VARIANTE_POR_NIVEL[nivel] ?? 'neutral'}
      size="sm"
      data-testid={`evento-atp-alerta-${nivel.toLowerCase()}`}
      aria-label={etiqueta}
    >
      {etiqueta}
    </Chip>
  );
}
