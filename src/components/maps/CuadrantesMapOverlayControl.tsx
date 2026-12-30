'use client';

import React from 'react';
import { Eye, EyeOff, Layers } from 'lucide-react';
import styles from './CuadrantesMapOverlayControl.module.css';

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
      className={`${styles.overlayControl} ${compact ? styles.overlayControlCompact : ''}`.trim()}
      data-testid="cuadrantes-map-overlay-control"
    >
      <button
        type="button"
        onClick={onToggleCuadrantes}
        aria-pressed={mostrarCuadrantes}
        title={mostrarCuadrantes ? 'Ocultar cuadrantes' : 'Mostrar cuadrantes'}
        className={`${styles.toggleButton} ${mostrarCuadrantes ? styles.toggleButtonActive : ''}`.trim()}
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
        className={`${styles.toggleButton} ${modoDaltonismo ? styles.toggleButtonDaltonismoActive : ''}`.trim()}
      >
        <Layers size={12} aria-hidden="true" />
        <span>Texturas</span>
      </button>
    </div>
  );
}
