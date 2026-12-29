'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import type { PointPreviewMapInnerProps } from './PointPreviewMapInner';

export type { PointPreviewMapInnerProps };

const DynamicPointPreviewMapInner = dynamic(() => import('./PointPreviewMapInner'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: '220px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-bg-light, #ECEFF3)',
        color: 'var(--color-text-muted, #5F676E)',
        fontSize: '0.82rem',
        border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
        borderRadius: 'var(--radius-none, 0px)',
      }}
    >
      Cargando mapa de ubicación...
    </div>
  ),
});

export default function PointPreviewMap(props: PointPreviewMapInnerProps) {
  return <DynamicPointPreviewMapInner {...props} />;
}
