'use client';

import React from 'react';
import PointPreviewMapInner from '@/components/maps/PointPreviewMapInner';

interface IncidenteMiniMapaProps {
  latitud: number;
  longitud: number;
  direccion: string;
  codigo: string;
  prioridad?: string;
}

export default function IncidenteMiniMapa({
  latitud,
  longitud,
  direccion,
  codigo,
  prioridad,
}: IncidenteMiniMapaProps) {
  return (
    <PointPreviewMapInner
      latitud={latitud}
      longitud={longitud}
      titulo={codigo}
      direccion={direccion}
      prioridad={prioridad}
      height="220px"
      minHeight="220px"
      compactOverlay
      testId="incidente-mini-mapa-leaflet"
      openPopupOnMount={false}
    />
  );
}
