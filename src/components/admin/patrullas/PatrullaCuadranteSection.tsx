'use client';

import React from 'react';
import { MapPin } from 'lucide-react';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import type { CatalogoItem } from '@/types/catalogos';
import styles from './PatrullaForm.module.css';

interface PatrullaCuadranteSectionProps {
  cuadranteId: string;
  cuadrantes: CatalogoItem[];
  errorCuadrante?: string;
  cargando?: boolean;
  onChangeCuadrante: (val: string) => void;
  onBlurCuadrante: () => void;
}

export const PatrullaCuadranteSection: React.FC<PatrullaCuadranteSectionProps> = ({
  cuadranteId,
  cuadrantes,
  errorCuadrante,
  cargando = false,
  onChangeCuadrante,
  onBlurCuadrante,
}) => {
  return (
    <section className={styles.section} aria-labelledby="seccion-cuadrante">
      <div className={styles.sectionHeader}>
        <MapPin size={20} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
        <h2 id="seccion-cuadrante" className={styles.sectionTitle}>
          Asignación Territorial
        </h2>
      </div>
      <p className={styles.sectionDescription}>
        Seleccione la jurisdicción territorial de la Municipalidad de Valdivia a la cual estará
        adscrita la patrulla como base operativa.
      </p>

      <div className={styles.fieldGrid}>
        <div className={styles.fieldGroup}>
          <label htmlFor="patrulla-cuadrante" className={styles.fieldLabel}>
            Cuadrante Base
            <span className={styles.requiredMark} aria-hidden="true">
              *
            </span>
          </label>
          <select
            id="patrulla-cuadrante"
            required
            value={cuadranteId}
            disabled={cargando}
            onChange={(e) => onChangeCuadrante(e.target.value)}
            onBlur={onBlurCuadrante}
            className={`${styles.selectField} ${errorCuadrante ? styles.inputError : ''}`}
            aria-invalid={Boolean(errorCuadrante)}
            aria-describedby={errorCuadrante ? 'error-patrulla-cuadrante' : 'help-patrulla-cuadrante'}
          >
            <option value="">
              {cargando ? 'Cargando cuadrantes...' : '-- Seleccione Cuadrante --'}
            </option>
            {cuadrantes.map((d) => {
              const nombreLimpio = d.nombre.startsWith('DEL_')
                ? obtenerNombreCuadrante(d.nombre)
                : d.nombre;
              return (
                <option key={d.id} value={d.id}>
                  {nombreLimpio}
                </option>
              );
            })}
          </select>
          {errorCuadrante ? (
            <span id="error-patrulla-cuadrante" className={styles.errorText} role="alert">
              {errorCuadrante}
            </span>
          ) : (
            <span id="help-patrulla-cuadrante" className={styles.helperText}>
              Sector territorial para despacho rápido de triage e incidentes en terreno.
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

export default PatrullaCuadranteSection;
