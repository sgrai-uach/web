'use client';

import React from 'react';
import { Eye, EyeOff, Layers } from 'lucide-react';

interface CuadrantesMapOverlayControlProps {
  mostrarCuadrantes: boolean;
  onToggleCuadrantes: () => void;
  modoDaltonismo: boolean;
  onToggleDaltonismo: () => void;
  compact?: boolean;
}

export default function CuadrantesMapOverlayControl({
  mostrarCuadrantes,
  onToggleCuadrantes,
  modoDaltonismo,
  onToggleDaltonismo,
  compact = false,
}: CuadrantesMapOverlayControlProps) {
  return (
    <div
      style={{
        position: 'absolute',
        top: '8px',
        right: '8px',
        zIndex: 450,
        display: 'flex',
        gap: '4px',
        backgroundColor: 'rgba(255, 255, 255, 0.96)',
        border: '1px solid #3B3F45',
        padding: compact ? '3px' : '4px',
      }}
      data-testid="cuadrantes-map-overlay-control"
    >
      <button
        type="button"
        onClick={onToggleCuadrantes}
        aria-pressed={mostrarCuadrantes}
        title={mostrarCuadrantes ? 'Ocultar cuadrantes' : 'Mostrar cuadrantes'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: compact ? '3px 6px' : '4px 8px',
          fontSize: '11px',
          fontWeight: 700,
          border: '1px solid #CBD5E1',
          borderRadius: '0px',
          cursor: 'pointer',
          backgroundColor: mostrarCuadrantes ? '#1B6F7D' : '#FFFFFF',
          color: mostrarCuadrantes ? '#FFFFFF' : '#2B2B2B',
        }}
      >
        {mostrarCuadrantes ? (
          <Eye size={12} aria-hidden="true" />
        ) : (
          <EyeOff size={12} aria-hidden="true" />
        )}
        <span>Cuadrantes</span>
      </button>

      <button
        type="button"
        onClick={onToggleDaltonismo}
        aria-pressed={modoDaltonismo}
        title="Activar texturas y etiquetas de alto contraste para daltonismo"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: compact ? '3px 6px' : '4px 8px',
          fontSize: '11px',
          fontWeight: 700,
          border: '1px solid #CBD5E1',
          borderRadius: '0px',
          cursor: 'pointer',
          backgroundColor: modoDaltonismo ? '#14505A' : '#FFFFFF',
          color: modoDaltonismo ? '#FFFFFF' : '#2B2B2B',
        }}
      >
        <Layers size={12} aria-hidden="true" />
        <span>Texturas</span>
      </button>
    </div>
  );
}
