'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import { DetailSectionCard } from '@/components/common/drawer';
import { VinculoEventoAtpPanel } from '@/components/eventos-atp/VinculoEventoAtpPanel';
import type { TipoEntidadVinculable } from '@/types/eventoAtp';

export interface EventoAtpVinculoSectionProps {
  tipoEntidad: TipoEntidadVinculable;
  entidadId: string;
  eventoAtpId: string | null;
  eventoAtpCodigo?: string | null;
  readOnly?: boolean;
  onCambio?: (nuevoEventoAtpId: string | null) => void;
  testId?: string;
}

/**
 * Sección estándar de vinculación a Evento ATP (idéntica al detalle de incidente)
 * para todos los drawers y modales de detalle de entidades vinculables.
 */
export const EventoAtpVinculoSection: React.FC<EventoAtpVinculoSectionProps> = ({
  tipoEntidad,
  entidadId,
  eventoAtpId,
  eventoAtpCodigo,
  readOnly = false,
  onCambio,
  testId,
}) => {
  return (
    <DetailSectionCard
      title="Evento ATP"
      icon={<Layers size={16} aria-hidden="true" />}
      testId={testId}
    >
      <VinculoEventoAtpPanel
        tipoEntidad={tipoEntidad}
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
        eventoAtpCodigo={eventoAtpCodigo}
        readOnly={readOnly}
        ocultarTitulo
        onCambio={onCambio}
      />
    </DetailSectionCard>
  );
};

export default EventoAtpVinculoSection;
