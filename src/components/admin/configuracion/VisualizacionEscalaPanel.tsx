'use client';

import React from 'react';
import { Check, Monitor, RotateCcw } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import { useUiScale } from '@/context/UiScaleContext';
import styles from './VisualizacionEscalaPanel.module.css';

export default function VisualizacionEscalaPanel() {
  const { scale, setScale, resetScale, isDefault, options } = useUiScale();
  const porcentajeActual = `${Math.round(scale * 100)}%`;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerTitleGroup}>
          <Monitor size={20} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />
          <Heading as="h2" variant="h3" color="teal" noMargin>
            Escala de Interfaz
          </Heading>
          <Chip variant="info" size="sm" data-testid="escala-actual-chip">
            Actual: {porcentajeActual}
          </Chip>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={<RotateCcw size={14} />}
          onClick={resetScale}
          disabled={isDefault}
        >
          Restablecer a 100%
        </Button>
      </div>

      <InlineNotice variant="info">
        Este ajuste se guarda <strong>localmente en este navegador</strong> para adaptar la lectura
        al tamaño y resolución de esta pantalla, sin afectar la visualización en otros equipos ni a
        otros usuarios.
      </InlineNotice>

      <div
        role="radiogroup"
        aria-label="Seleccionar escala de interfaz"
        className={styles.optionsGrid}
      >
        {options.map((option) => {
          const isActive = scale === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setScale(option.value)}
              className={`${styles.optionCard} ${isActive ? styles.optionCardActive : ''}`.trim()}
            >
              <div className={styles.optionTopRow}>
                <span className={styles.optionPercentage}>{option.percentage}</span>
                {isActive && (
                  <span className={styles.activeIcon} aria-hidden="true">
                    <Check size={14} />
                  </span>
                )}
              </div>
              <span className={styles.optionLabel}>{option.label}</span>
              <span className={styles.optionDescription}>{option.description}</span>
            </button>
          );
        })}
      </div>

      <section className={styles.previewBox} aria-label="Vista previa en vivo de la escala">
        <div className={styles.previewHeader}>
          <Heading as="h3" variant="h4" color="charcoal" noMargin>
            Vista Previa en Vivo ({porcentajeActual})
          </Heading>
          <Chip variant="success" size="sm">
            Operativo
          </Chip>
        </div>
        <p className={styles.previewText}>
          Los formularios, tablas, tarjetas de incidentes y controles del Centro de Mando se
          ajustan proporcionalmente según la escala seleccionada. Los mapas mantienen su precisión
          de navegación e interacción.
        </p>
        <div className={styles.previewActions}>
          <Button type="button" variant="primary" size="sm">
            Acción principal
          </Button>
          <Button type="button" variant="secondary" size="sm">
            Acción secundaria
          </Button>
        </div>
      </section>
    </div>
  );
}
