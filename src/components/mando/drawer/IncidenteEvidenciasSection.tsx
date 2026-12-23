'use client';

import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { DrawerSectionHeader } from './DrawerSectionHeader';
import { MisionEvidenciasGallery } from '@/components/mando/mision/MisionEvidenciasGallery';
import type { AdjuntoEvidencia } from '@/types/misiones';
import styles from '@/styles/mando.module.css';

interface IncidenteEvidenciasSectionProps {
  adjuntos?: AdjuntoEvidencia[];
}

export const IncidenteEvidenciasSection: React.FC<IncidenteEvidenciasSectionProps> = ({
  adjuntos,
}) => {
  if (!Array.isArray(adjuntos) || adjuntos.length === 0) {
    return null;
  }

  return (
    <div className={styles.drawerSection} data-testid="incidente-evidencias-section">
      <DrawerSectionHeader
        icono={<ImageIcon size={18} />}
        titulo={`Evidencia Multimedia del Incidente (${adjuntos.length})`}
      />
      <MisionEvidenciasGallery adjuntos={adjuntos} />
    </div>
  );
};
