'use client';

import React from 'react';
import { useDestinoMapaInterno } from '@/hooks/useDestinoMapaInterno';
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
  const { etiquetaDestino, construirUrl } = useDestinoMapaInterno('operativo');
  const urlMapa = construirUrl({
    latitud,
    longitud,
    etiqueta: titulo || direccion || 'Ubicación del Aviso',
  });

  return (
    <PointPreviewMapInner
      latitud={latitud}
      longitud={longitud}
      titulo={titulo || 'Ubicación del Aviso'}
      direccion={direccion}
      height="100%"
      minHeight="260px"
      compactOverlay
      internalMapLink={
        urlMapa && etiquetaDestino
          ? { href: urlMapa, label: `Ver en ${etiquetaDestino}` }
          : null
      }
      openPopupOnMount={false}
    />
  );
}
