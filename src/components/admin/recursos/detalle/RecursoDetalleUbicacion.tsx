import React from 'react';
import dynamic from 'next/dynamic';
import { MapPin } from 'lucide-react';
import { ModalSectionCard } from '@/components/common/modal';

const LocationPickerMap = dynamic(
  () => import('@/components/maps/LocationPickerMap'),
  {
    ssr: false,
    loading: () => (
      <div style={{ width: '100%', height: '180px', backgroundColor: 'var(--color-bg-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-charcoal)', fontSize: '13px' }}>
        Cargando mapa...
      </div>
    ),
  }
);

interface RecursoDetalleUbicacionProps {
  latitud: number;
  longitud: number;
}

export default function RecursoDetalleUbicacion({
  latitud,
  longitud,
}: RecursoDetalleUbicacionProps) {
  return (
    <ModalSectionCard
      title="Ubicación en Base Operativa"
      icon={<MapPin size={16} aria-hidden="true" />}
      actions={
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted, #5F676E)' }}>
          {latitud.toFixed(6)}, {longitud.toFixed(6)}
        </span>
      }
    >
      <LocationPickerMap
        latitud={latitud}
        longitud={longitud}
        onChange={() => {}}
        readOnly
      />
    </ModalSectionCard>
  );
}
