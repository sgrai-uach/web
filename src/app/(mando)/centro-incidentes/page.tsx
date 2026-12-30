import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CentroMandoClient } from '@/components/mando/CentroMandoClient';

export const metadata: Metadata = {
  title: 'Centro de Incidentes — SGRAI Municipalidad de Valdivia',
  description:
    'Tablero táctico de incidentes para la visualización, monitoreo en tiempo real y asignación de recursos a incidentes de emergencia en Valdivia.',
};

export default function CentroIncidentesPage() {
  return (
    <Suspense fallback={null}>
      <CentroMandoClient />
    </Suspense>
  );
}
