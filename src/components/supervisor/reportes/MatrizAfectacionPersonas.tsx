'use client';

import React from 'react';
import { Info } from 'lucide-react';
import {
  CATEGORIAS_AFECTACION_SENAPRED,
  calcularTotalFilaAfectacion,
  type CategoriaAfectacionSenapred,
  type FilaAfectacionPersonas,
  type MatrizAfectacionPersonas as MatrizAfectacionPersonasType,
  type ReferenciaSgraiBorrador,
} from '@/types/reportesSenapred';
import styles from './ReportesSenapred.module.css';

export interface MatrizAfectacionPersonasProps {
  matriz: MatrizAfectacionPersonasType;
  onChange: (matrizActualizada: MatrizAfectacionPersonasType) => void;
  referenciaSgrai?: ReferenciaSgraiBorrador | null;
  disabled?: boolean;
}

type ColumnaSexoEdad = 'adultasH' | 'adultasM' | 'nnaH' | 'nnaM';

export const MatrizAfectacionPersonas: React.FC<MatrizAfectacionPersonasProps> = ({
  matriz,
  onChange,
  referenciaSgrai,
  disabled = false,
}) => {
  const manejarCambioCelda = (
    categoria: CategoriaAfectacionSenapred,
    columna: ColumnaSexoEdad,
    raw: string
  ) => {
    const entero = raw === '' ? 0 : Math.max(0, Math.trunc(Number(raw) || 0));
    const filaActual: FilaAfectacionPersonas = {
      ...matriz[categoria],
      [columna]: entero,
    };
    filaActual.total = calcularTotalFilaAfectacion(filaActual);

    onChange({
      ...matriz,
      [categoria]: filaActual,
    });
  };

  const totalesGenerales = CATEGORIAS_AFECTACION_SENAPRED.reduce(
    (acc, cat) => {
      const f = matriz[cat.clave];
      const totalFila = calcularTotalFilaAfectacion(f);
      return {
        adultasH: acc.adultasH + (f.adultasH || 0),
        adultasM: acc.adultasM + (f.adultasM || 0),
        nnaH: acc.nnaH + (f.nnaH || 0),
        nnaM: acc.nnaM + (f.nnaM || 0),
        total: acc.total + totalFila,
      };
    },
    { adultasH: 0, adultasM: 0, nnaH: 0, nnaM: 0, total: 0 }
  );

  return (
    <div className={styles.sectionBlock}>
      {referenciaSgrai && (
        <div className={styles.referenciaBanner} role="note">
          <Info size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Referencia SGRAI del Evento ATP:</strong>{' '}
            {referenciaSgrai.personasTotalSgrai} persona(s) registrada(s) ({referenciaSgrai.personasDesagregadasAuto}{' '}
            desagregada(s) automáticamente por sexo/edad desde terreno y FIBE
            {referenciaSgrai.personasSinDesgloseSexoEdad > 0
              ? `; ${referenciaSgrai.personasSinDesgloseSexoEdad} pendiente(s) de desagregar H/M`
              : ''}
            ). En vivienda daño menor: {referenciaSgrai.personasEnViviendaDanoMenor} · En daño mayor/destruida:{' '}
            {referenciaSgrai.personasEnViviendaDanoMayorODestruida} · Niños/NNA registrados:{' '}
            {referenciaSgrai.ninosTotalSgrai}.
          </div>
        </div>
      )}

      <div className={styles.matrixScroll}>
        <table className={styles.matrixTable} aria-label="Matriz de afectación a personas SENAPRED">
          <thead>
            <tr>
              <th rowSpan={2} scope="col" className={styles.matrixCategoryHeader}>
                Clasificación
              </th>
              <th colSpan={2} scope="colgroup">
                ADULTAS (&gt;= 18)
              </th>
              <th colSpan={2} scope="colgroup">
                NNA* (&lt; 18)
              </th>
              <th rowSpan={2} scope="col">
                TOTAL
              </th>
            </tr>
            <tr>
              <th scope="col">H</th>
              <th scope="col">M</th>
              <th scope="col">H</th>
              <th scope="col">M</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORIAS_AFECTACION_SENAPRED.map((cat) => {
              const fila = matriz[cat.clave];
              const totalFila = calcularTotalFilaAfectacion(fila);
              return (
                <tr key={cat.clave}>
                  <th scope="row" className={styles.matrixCategoryCell}>
                    {cat.etiqueta}
                  </th>
                  {(
                    [
                      { key: 'adultasH', label: `Adultas H ${cat.etiqueta}` },
                      { key: 'adultasM', label: `Adultas M ${cat.etiqueta}` },
                      { key: 'nnaH', label: `NNA H ${cat.etiqueta}` },
                      { key: 'nnaM', label: `NNA M ${cat.etiqueta}` },
                    ] as const
                  ).map((col) => (
                    <td key={col.key}>
                      <input
                        type="number"
                        min={0}
                        max={999999}
                        step={1}
                        disabled={disabled}
                        aria-label={col.label}
                        value={fila[col.key] ?? 0}
                        onChange={(e) =>
                          manejarCambioCelda(cat.clave, col.key, e.target.value)
                        }
                        className={styles.matrixInput}
                      />
                    </td>
                  ))}
                  <td className={styles.matrixTotalCell}>{totalFila}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className={styles.matrixCategoryCell}>
                TOTAL GENERAL
              </th>
              <td className={styles.matrixFootCell}>{totalesGenerales.adultasH}</td>
              <td className={styles.matrixFootCell}>{totalesGenerales.adultasM}</td>
              <td className={styles.matrixFootCell}>{totalesGenerales.nnaH}</td>
              <td className={styles.matrixFootCell}>{totalesGenerales.nnaM}</td>
              <td className={styles.matrixTotalCell}>{totalesGenerales.total}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className={styles.helperText}>
        Considerar solo una clasificación excluyente por persona · Se debe desagregar por sexo · *NNA: Niño, Niña o Adolescente (&lt;18 años).
      </p>
    </div>
  );
};
