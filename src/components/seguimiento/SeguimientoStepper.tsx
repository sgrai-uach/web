'use client';

import React from 'react';
import { Check, X } from 'lucide-react';
import styles from '@/styles/seguimiento.module.css';
import Heading from '@/components/ui/Heading';
import type { EstadoIncidente } from '@/services/seguimientoService';

interface SeguimientoStepperProps {
  estado: EstadoIncidente;
}

const PASOS_ICS = [
  { id: 'PENDIENTE_VERIFICACION', label: '1. Revisión Call Center' },
  { id: 'REPORTADO', label: '2. Pendiente de Derivación' },
  { id: 'DERIVADO_CUADRANTE', label: '3. Derivado a Cuadrante' },
  { id: 'VERIFICANDO', label: '4. En Verificación' },
  { id: 'EN_ATENCION', label: '5. En Atención' },
  { id: 'FINAL', label: '6. Resuelto' },
];

export const SeguimientoStepper: React.FC<SeguimientoStepperProps> = ({ estado }) => {
  const getIndiceEstado = (est: EstadoIncidente): number => {
    switch (est) {
      case 'PENDIENTE_VERIFICACION':
        return 0;
      case 'REPORTADO':
        return 1;
      case 'DERIVADO_CUADRANTE':
        return 2;
      case 'VERIFICANDO':
        return 3;
      case 'EN_ATENCION':
        return 4;
      case 'RESUELTO':
      case 'NO_ABORDABLE':
        return 5;
      default:
        return 0;
    }
  };

  const indiceActual = getIndiceEstado(estado);
  const esNoAbordable = estado === 'NO_ABORDABLE';
  const esResuelto = estado === 'RESUELTO';
  const indiceFinal = PASOS_ICS.length - 1;

  return (
    <div className={styles.stepperContainer} role="region" aria-label="Progreso del incidente">
      <Heading as="h3" variant="h3" color="charcoal" className={styles.stepperTitle} noMargin>
        Progreso de la Atención
      </Heading>
      <ol className={styles.stepperGrid}>
        {PASOS_ICS.map((paso, index) => {
          const esCompletado =
            (!esNoAbordable && index < indiceActual) || (index === indiceFinal && esResuelto);
          const esActivo = index === indiceActual && !esResuelto && !esNoAbordable;
          const esCierreNoAbordable = index === indiceFinal && esNoAbordable;
          const esCierreResuelto = index === indiceFinal && esResuelto;

          let labelPaso = paso.label;
          if (index === indiceFinal) {
            labelPaso = esNoAbordable ? '6. No Abordable' : '6. Resuelto';
          }

          let barClass = styles.stepBar;
          if (esCompletado) barClass = `${styles.stepBar} ${styles.stepBarCompleted}`;
          else if (esActivo) barClass = `${styles.stepBar} ${styles.stepBarActive}`;
          else if (esCierreNoAbordable) barClass = `${styles.stepBar} ${styles.stepBarFailed}`;

          let numberClass = styles.stepNumberPending;
          if (esCompletado || esCierreResuelto) numberClass = styles.stepNumberCompleted;
          else if (esActivo) numberClass = styles.stepNumberActive;
          else if (esCierreNoAbordable) numberClass = styles.stepNumberClosed;

          let labelClass = styles.stepLabel;
          if (esActivo) labelClass = styles.stepLabelActive;
          else if (esCompletado || esCierreResuelto || esCierreNoAbordable) {
            labelClass = styles.stepLabelCompleted;
          }

          return (
            <li
              key={paso.id}
              className={styles.stepItem}
              aria-current={esActivo || esCierreResuelto || esCierreNoAbordable ? 'step' : undefined}
            >
              <div className={barClass} />
              <div className={`${styles.stepNumber} ${numberClass}`}>
                {esCompletado || esCierreResuelto ? (
                  <Check size={14} aria-label="Completado" />
                ) : esCierreNoAbordable ? (
                  <X size={14} aria-label="No abordable" />
                ) : (
                  index + 1
                )}
              </div>
              <span className={`${styles.stepLabel} ${labelClass}`}>{labelPaso}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
