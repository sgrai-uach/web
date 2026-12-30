import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import IncidentesSupervisorView from '@/components/supervisor/incidentes/IncidentesSupervisorView';

export const metadata: Metadata = {
  title: 'Listado Comunal de Incidentes (Supervisión) — SGRAI Valdivia',
  description:
    'Vista consolidada en modo solo lectura de incidentes comunales para el rol Supervisor.',
};

export default function SupervisorIncidentesPage() {
  return (
    <Suspense fallback={null}>
      <IncidentesSupervisorView />
    </Suspense>
  );
}
