'use client';

import React from 'react';
import PointPreviewMapInner from './PointPreviewMapInner';

interface AvisoMapInnerProps {
  latitud: number;
  longitud: number;
  titulo?: string;
  direccion?: string;
}

export default function AvisoMapInner({
  latitud,
  longitud,
  titulo,
  direccion,
}: AvisoMapInnerProps) {
  return (
    <PointPreviewMapInner
      latitud={latitud}
      longitud={longitud}
      titulo={titulo || 'Ubicación del Aviso'}
      direccion={direccion}
      height="100%"
      minHeight="260px"
      compactOverlay
      showOpenStreetMapLink
      openPopupOnMount={false}
    />
  );
}
