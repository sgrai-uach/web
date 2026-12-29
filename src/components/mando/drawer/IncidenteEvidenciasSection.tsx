'use client';

import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { DetailSectionCard } from '@/components/common/drawer';
import { MisionEvidenciasGallery } from '@/components/mando/mision/MisionEvidenciasGallery';
import type { AdjuntoEvidencia } from '@/types/misiones';

interface IncidenteEvidenciasSectionProps {
  adjuntos?: AdjuntoEvidencia[];
  mostrarSiVacio?: boolean;
}

export const IncidenteEvidenciasSection: React.FC<IncidenteEvidenciasSectionProps> = ({
  adjuntos,
  mostrarSiVacio = false,
}) => {
  const lista = Array.isArray(adjuntos) ? adjuntos : [];

  if (lista.length === 0 && !mostrarSiVacio) {
    return null;
  }

  return (
    <DetailSectionCard
      title="Evidencia Multimedia del Incidente"
      icon={<ImageIcon size={16} />}
      badge={lista.length}
      testId="incidente-evidencias-section"
    >
      {lista.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted, #5F676E)', fontSize: '0.8125rem', margin: 0 }}>
          No hay fotografías, videos ni documentos adjuntos registrados en este incidente.
        </p>
      ) : (
        <MisionEvidenciasGallery adjuntos={lista} />
      )}
    </DetailSectionCard>
  );
};
