'use client';

import React from 'react';
import {
  AFECTACION_ENSERES_FIBE,
  AFECTACION_VIVIENDA_FIBE,
  DONDE_DUERME_FIBE,
  OCUPACION_SITIO_FIBE,
  TIPOS_VIVIENDA_FIBE,
  type AfectacionEnseresFibe,
  type AfectacionViviendaFibe,
  type DatosFichaFibe,
  type DondeDuermeFibe,
  type OcupacionSitioFibe,
  type TipoViviendaFibe,
} from '@/types/fibe';
import styles from '../RegistrarFichaFibeModal.module.css';

interface FibeSeccionViviendaYDanoProps {
  datosFibe: DatosFichaFibe;
  onChangeDatos: (updater: (prev: DatosFichaFibe) => DatosFichaFibe) => void;
  erroresCampo: Record<string, string>;
  limpiarErrorCampo: (campo: string) => void;
  guardando: boolean;
}

function ToggleSiNo({
  name,
  value,
  onChange,
  disabled,
}: {
  name: string;
  value: boolean;
  onChange: (val: boolean) => void;
  disabled: boolean;
}) {
  return (
    <div className={styles.radioGroup}>
      <label className={styles.radioLabel}>
        <input
          type="radio"
          name={name}
          checked={value === true}
          disabled={disabled}
          onChange={() => onChange(true)}
        />
        <span>Sí</span>
      </label>
      <label className={styles.radioLabel}>
        <input
          type="radio"
          name={name}
          checked={value === false}
          disabled={disabled}
          onChange={() => onChange(false)}
        />
        <span>No</span>
      </label>
    </div>
  );
}

export default function FibeSeccionViviendaYDano({
  datosFibe,
  onChangeDatos,
  erroresCampo,
  limpiarErrorCampo,
  guardando,
}: FibeSeccionViviendaYDanoProps) {
  const { informacionVivienda, apreciacionDano } = datosFibe;

  const setVivienda = (patch: Partial<DatosFichaFibe['informacionVivienda']>) => {
    onChangeDatos((prev) => ({
      ...prev,
      informacionVivienda: { ...prev.informacionVivienda, ...patch },
    }));
  };

  const setDano = (patch: Partial<DatosFichaFibe['apreciacionDano']>) => {
    onChangeDatos((prev) => ({
      ...prev,
      apreciacionDano: { ...prev.apreciacionDano, ...patch },
    }));
  };

  return (
    <div className={styles.formGrid}>
      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>4. Información de la Vivienda</h4>
        </div>

        <div className={styles.fieldRow3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-tipo-vivienda" className={styles.label}>
              Tipo de vivienda<span className={styles.requiredMark}>*</span>
            </label>
            <select
              id="fibe-tipo-vivienda"
              value={informacionVivienda.tipoVivienda}
              disabled={guardando}
              onChange={(e) => {
                const tipo = e.target.value as TipoViviendaFibe;
                setVivienda({
                  tipoVivienda: tipo,
                  ...(tipo !== 'OTRO' ? { tipoViviendaOtro: '' } : {}),
                });
              }}
              className={styles.select}
            >
              {TIPOS_VIVIENDA_FIBE.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
            {informacionVivienda.tipoVivienda === 'OTRO' && (
              <input
                type="text"
                placeholder="Especifique tipo de vivienda*"
                value={informacionVivienda.tipoViviendaOtro ?? ''}
                disabled={guardando}
                onChange={(e) => {
                  setVivienda({ tipoViviendaOtro: e.target.value });
                  limpiarErrorCampo('datosFibe.informacionVivienda.tipoViviendaOtro');
                }}
                className={`${styles.input} ${erroresCampo['datosFibe.informacionVivienda.tipoViviendaOtro'] ? styles.inputError : ''}`}
              />
            )}
            {erroresCampo['datosFibe.informacionVivienda.tipoViviendaOtro'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.informacionVivienda.tipoViviendaOtro']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-ocupacion-sitio" className={styles.label}>
              Ocupación del Sitio<span className={styles.requiredMark}>*</span>
            </label>
            <select
              id="fibe-ocupacion-sitio"
              value={informacionVivienda.ocupacionSitio}
              disabled={guardando}
              onChange={(e) => {
                const ocup = e.target.value as OcupacionSitioFibe;
                setVivienda({
                  ocupacionSitio: ocup,
                  ...(ocup !== 'OTRO' ? { ocupacionSitioOtro: '' } : {}),
                });
              }}
              className={styles.select}
            >
              {OCUPACION_SITIO_FIBE.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
            {informacionVivienda.ocupacionSitio === 'OTRO' && (
              <input
                type="text"
                placeholder="Especifique ocupación del sitio*"
                value={informacionVivienda.ocupacionSitioOtro ?? ''}
                disabled={guardando}
                onChange={(e) => {
                  setVivienda({ ocupacionSitioOtro: e.target.value });
                  limpiarErrorCampo('datosFibe.informacionVivienda.ocupacionSitioOtro');
                }}
                className={`${styles.input} ${erroresCampo['datosFibe.informacionVivienda.ocupacionSitioOtro'] ? styles.inputError : ''}`}
              />
            )}
            {erroresCampo['datosFibe.informacionVivienda.ocupacionSitioOtro'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.informacionVivienda.ocupacionSitioOtro']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-donde-duerme" className={styles.label}>
              ¿Dónde está durmiendo el grupo familiar actualmente?
              <span className={styles.requiredMark}>*</span>
            </label>
            <select
              id="fibe-donde-duerme"
              value={informacionVivienda.dondeDuermeActualmente}
              disabled={guardando}
              onChange={(e) =>
                setVivienda({
                  dondeDuermeActualmente: e.target.value as DondeDuermeFibe,
                })
              }
              className={styles.select}
            >
              {DONDE_DUERME_FIBE.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.fieldGroup}>
            <span className={styles.label}>
              En caso de emergencia, ¿tiene seguro de hogar?
              <span className={styles.requiredMark}>*</span>
            </span>
            <ToggleSiNo
              name="fibe-seguro-hogar"
              value={informacionVivienda.tieneSeguroHogar}
              onChange={(val) => setVivienda({ tieneSeguroHogar: val })}
              disabled={guardando}
            />
          </div>

          <div className={styles.fieldGroup}>
            <span className={styles.label}>
              ¿Hay más de una vivienda en el sitio?
              <span className={styles.requiredMark}>*</span>
            </span>
            <ToggleSiNo
              name="fibe-mas-viviendas"
              value={informacionVivienda.masDeUnaViviendaEnSitio}
              onChange={(val) => setVivienda({ masDeUnaViviendaEnSitio: val })}
              disabled={guardando}
            />
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <span className={styles.label}>
            Producto de la emergencia, ¿perdió alguno de los siguientes servicios?
            <span className={styles.requiredMark}>*</span>
          </span>
          <div className={styles.fieldRow4}>
            {(
              [
                ['aguaPotable', 'Agua Potable'],
                ['electricidad', 'Electricidad'],
                ['alcantarillado', 'Alcantarillado'],
                ['gas', 'Gas'],
              ] as const
            ).map(([campo, label]) => (
              <div key={campo} className={styles.qtyRow}>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{label}</span>
                <ToggleSiNo
                  name={`fibe-srv-${campo}`}
                  value={informacionVivienda.perdidaServicios[campo]}
                  disabled={guardando}
                  onChange={(val) =>
                    setVivienda({
                      perdidaServicios: {
                        ...informacionVivienda.perdidaServicios,
                        [campo]: val,
                      },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>
            5. Apreciación de Daño (Uso exclusivo del Encuestador)
          </h4>
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-afectacion-enseres" className={styles.label}>
              ¿Qué tan afectados resultaron los enseres?
              <span className={styles.requiredMark}>*</span>
            </label>
            <select
              id="fibe-afectacion-enseres"
              value={apreciacionDano.afectacionEnseres}
              disabled={guardando}
              onChange={(e) =>
                setDano({ afectacionEnseres: e.target.value as AfectacionEnseresFibe })
              }
              className={styles.select}
            >
              {AFECTACION_ENSERES_FIBE.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-nivel-dano" className={styles.label}>
              ¿Qué tan afectada resultó la vivienda? (Nivel de daño)
              <span className={styles.requiredMark}>*</span>
            </label>
            <select
              id="fibe-nivel-dano"
              name="nivelDanoVivienda"
              value={apreciacionDano.afectacionVivienda}
              disabled={guardando}
              onChange={(e) => {
                const afectacion = e.target.value as AfectacionViviendaFibe;
                setDano({ afectacionVivienda: afectacion });
                limpiarErrorCampo('nivelDanoVivienda');
              }}
              className={`${styles.select} ${erroresCampo.nivelDanoVivienda ? styles.inputError : ''}`}
            >
              {AFECTACION_VIVIENDA_FIBE.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
            {erroresCampo.nivelDanoVivienda && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo.nivelDanoVivienda}
              </span>
            )}
          </div>
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.fieldGroup}>
            <span className={styles.label}>
              ¿Se observa daño significativo en la vivienda?
              <span className={styles.requiredMark}>*</span>
            </span>
            <ToggleSiNo
              name="fibe-dano-significativo"
              value={apreciacionDano.danoSignificativoVivienda}
              onChange={(val) => setDano({ danoSignificativoVivienda: val })}
              disabled={guardando}
            />
          </div>

          <div className={styles.fieldGroup}>
            <span className={styles.label}>
              ¿La vivienda puede ser habitada?
              <span className={styles.requiredMark}>*</span>
            </span>
            <ToggleSiNo
              name="fibe-vivienda-habitable"
              value={apreciacionDano.viviendaPuedeSerHabitada}
              onChange={(val) => setDano({ viviendaPuedeSerHabitada: val })}
              disabled={guardando}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
