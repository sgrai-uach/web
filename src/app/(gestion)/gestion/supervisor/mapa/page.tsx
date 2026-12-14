import type { Metadata } from 'next';
import MapaIntegralSupervisorClient from '@/components/supervisor/MapaIntegralSupervisorClient';

export const metadata: Metadata = {
  title: 'Mapa Integral Comunal — SGRAI Municipalidad de Valdivia',
  description:
    'Vista cartográfica integral de solo lectura para supervisión territorial de incidentes, puntos críticos, recursos y unidades en terreno.',
};

export default function SupervisorMapaPage() {
  return <MapaIntegralSupervisorClient />;
}

