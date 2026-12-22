'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import type { CoordenadaPinCuadrante } from '@/types/sistema';
import type { CuadranteLimiteItem } from '@/types/mapaIntegral';
import type { TexturaCuadrante } from '@/lib/maps/cuadrantePatterns';

interface CuadrantePolygonEditorMapProps {
  coordenadas: CoordenadaPinCuadrante[];
  onChangeCoordenadas: (nuevas: CoordenadaPinCuadrante[]) => void;
  color: string;
  textura: TexturaCuadrante;
  cuadrantesReferencia?: CuadranteLimiteItem[];
  mostrarReferencia?: boolean;
  onToggleReferencia?: () => void;
}

const DynamicEditorInner = dynamic(() => import('./CuadrantePolygonEditorMapInner'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100%',
        height: '400px',
        backgroundColor: '#ECEFF3',
        border: '1px solid #DFE3E8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.875rem',
        color: '#5F676E',
      }}
    >
      Cargando editor cartográfico de cuadrante...
    </div>
  ),
});

export default function CuadrantePolygonEditorMap(props: CuadrantePolygonEditorMapProps) {
  return <DynamicEditorInner {...props} />;
}
