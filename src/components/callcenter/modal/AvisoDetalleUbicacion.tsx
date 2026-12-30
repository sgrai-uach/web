import React from 'react';
import { MapPin } from 'lucide-react';
import { ModalKeyValueGrid, ModalSectionCard } from '@/components/common/modal';
import type { AvisoItem } from '@/types/avisos';
import AvisoMap from '@/components/maps/AvisoMap';

interface AvisoDetalleUbicacionProps {
  aviso: AvisoItem;
  datosInf?: { direccionAproximada?: string };
  direccionAproximada?: string | null;
}

export default function AvisoDetalleUbicacion({
  aviso,
  datosInf,
  direccionAproximada,
}: AvisoDetalleUbicacionProps) {
  const direccion = direccionAproximada || datosInf?.direccionAproximada || undefined;

  return (
    <ModalSectionCard
      title="Ubicación Georreferenciada (Valdivia)"
      icon={<MapPin size={16} aria-hidden="true" />}
    >
      <ModalKeyValueGrid
        columns={1}
        items={[
          {
            label: 'Coordenadas',
            value: `${aviso.latitud.toFixed(5)}, ${aviso.longitud.toFixed(5)}`,
          },
        ]}
      />

      <AvisoMap
        latitud={aviso.latitud}
        longitud={aviso.longitud}
        titulo={aviso.tipoPreliminarNombre || 'Aviso de Emergencia'}
        direccion={direccion}
        height="220px"
      />
    </ModalSectionCard>
  );
}
