'use client';

import React from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import {
  PARENTESCOS_FIBE,
  RUBROS_FIBE,
  type DatosFichaFibe,
  type GeneroFibe,
  type IntegranteFibeDTO,
  type NacionalidadFibe,
} from '@/types/fibe';
import styles from '../RegistrarFichaFibeModal.module.css';

interface FibeSeccionComposicionHogarProps {
  datosFibe: DatosFichaFibe;
  onChangeDatos: (updater: (prev: DatosFichaFibe) => DatosFichaFibe) => void;
  erroresCampo: Record<string, string>;
  limpiarErrorCampo: (campo: string) => void;
  guardando: boolean;
}

const INDICADORES_INTEGRANTE: ReadonlyArray<{
  campo: 'estudia' | 'trabaja' | 'perdidaTrabajo' | 'discapacidad' | 'dependencia';
  label: string;
}> = [
  { campo: 'estudia', label: 'Estudia*' },
  { campo: 'trabaja', label: 'Trabaja*' },
  { campo: 'perdidaTrabajo', label: 'Pérdida de Trabajo*' },
  { campo: 'discapacidad', label: 'Discapacidad*' },
  { campo: 'dependencia', label: 'Dependencia*' },
];

export default function FibeSeccionComposicionHogar({
  datosFibe,
  onChangeDatos,
  erroresCampo,
  limpiarErrorCampo,
  guardando,
}: FibeSeccionComposicionHogarProps) {
  const { composicionHogar } = datosFibe;
  const integrantes = composicionHogar.integrantes;

  const actualizarIntegrante = (
    idx: number,
    patch: Partial<IntegranteFibeDTO>
  ) => {
    onChangeDatos((prev) => ({
      ...prev,
      composicionHogar: {
        ...prev.composicionHogar,
        integrantes: prev.composicionHogar.integrantes.map((item, k) =>
          k === idx ? { ...item, ...patch } : item
        ),
      },
    }));
  };

  const agregarIntegrante = () => {
    const nuevo: IntegranteFibeDTO = {
      id: `fibe-int-${Date.now()}-${integrantes.length + 1}`,
      numero: integrantes.length + 1,
      documentoIdentidad: '',
      nombres: '',
      primerApellido: '',
      segundoApellido: '',
      nacionalidad: 'CH',
      genero: 'F',
      edad: 30,
      estudia: false,
      trabaja: false,
      perdidaTrabajo: false,
      rubro: '1',
      discapacidad: false,
      dependencia: false,
      parentesco: 'Hijo/a',
    };
    const nuevaLista = [...integrantes, nuevo];
    onChangeDatos((prev) => ({
      ...prev,
      composicionHogar: {
        ...prev.composicionHogar,
        integrantes: nuevaLista,
      },
    }));
  };

  const quitarIntegrante = (idx: number) => {
    if (integrantes.length <= 1 || idx === 0) return;
    const nuevaLista = integrantes
      .filter((_, k) => k !== idx)
      .map((item, k) => ({
        ...item,
        numero: k + 1,
        ...(k === 0 ? { parentesco: 'Jefatura hogar' } : {}),
      }));
    onChangeDatos((prev) => ({
      ...prev,
      composicionHogar: {
        ...prev.composicionHogar,
        integrantes: nuevaLista,
      },
    }));
  };

  return (
    <div className={styles.sectionBox}>
      <div className={styles.sectionHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <h4 className={styles.sectionTitle}>2. Composición del Hogar</h4>
          <Chip variant="info" size="sm">
            Total integrantes: {integrantes.length}
          </Chip>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={guardando || integrantes.length >= 500}
          onClick={agregarIntegrante}
          icon={<UserPlus size={14} />}
        >
          Agregar integrante
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {integrantes.map((intg, idx) => {
          const prefijoErr = `datosFibe.composicionHogar.integrantes.${idx}`;
          const esJefe = idx === 0;
          return (
            <div key={intg.id || `fibe-int-${idx}`} className={styles.integranteCard}>
              <div className={styles.integranteHeader}>
                <strong style={{ fontSize: '12px', color: '#14505A' }}>
                  Integrante #{idx + 1} {esJefe ? '— Jefatura de hogar' : ''}
                </strong>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={guardando || integrantes.length <= 1 || esJefe}
                  aria-label={`Quitar integrante #${idx + 1}`}
                  onClick={() => quitarIntegrante(idx)}
                >
                  <Trash2 size={13} />
                </Button>
              </div>

              <div className={styles.fieldRow4}>
                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-doc-${idx}`} className={styles.label}>
                    C.I. / Doc. Identidad<span className={styles.requiredMark}>*</span>
                  </label>
                  <input
                    id={`fibe-int-doc-${idx}`}
                    type="text"
                    value={intg.documentoIdentidad}
                    onChange={(e) => {
                      actualizarIntegrante(idx, { documentoIdentidad: e.target.value });
                      limpiarErrorCampo(`${prefijoErr}.documentoIdentidad`);
                    }}
                    disabled={guardando}
                    placeholder={intg.nacionalidad === 'CH' ? '12.345.678-5' : 'N° Pasaporte/DNI'}
                    className={`${styles.input} ${erroresCampo[`${prefijoErr}.documentoIdentidad`] ? styles.inputError : ''}`}
                  />
                  {erroresCampo[`${prefijoErr}.documentoIdentidad`] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[`${prefijoErr}.documentoIdentidad`]}
                    </span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-nom-${idx}`} className={styles.label}>
                    Nombre(s)<span className={styles.requiredMark}>*</span>
                  </label>
                  <input
                    id={`fibe-int-nom-${idx}`}
                    type="text"
                    value={intg.nombres}
                    onChange={(e) => {
                      actualizarIntegrante(idx, { nombres: e.target.value });
                      limpiarErrorCampo(`${prefijoErr}.nombres`);
                    }}
                    disabled={guardando}
                    className={`${styles.input} ${erroresCampo[`${prefijoErr}.nombres`] ? styles.inputError : ''}`}
                  />
                  {erroresCampo[`${prefijoErr}.nombres`] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[`${prefijoErr}.nombres`]}
                    </span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-ap1-${idx}`} className={styles.label}>
                    Primer Apellido<span className={styles.requiredMark}>*</span>
                  </label>
                  <input
                    id={`fibe-int-ap1-${idx}`}
                    type="text"
                    value={intg.primerApellido}
                    onChange={(e) => {
                      actualizarIntegrante(idx, { primerApellido: e.target.value });
                      limpiarErrorCampo(`${prefijoErr}.primerApellido`);
                    }}
                    disabled={guardando}
                    className={`${styles.input} ${erroresCampo[`${prefijoErr}.primerApellido`] ? styles.inputError : ''}`}
                  />
                  {erroresCampo[`${prefijoErr}.primerApellido`] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[`${prefijoErr}.primerApellido`]}
                    </span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-ap2-${idx}`} className={styles.label}>
                    Segundo Apellido<span className={styles.requiredMark}>*</span>
                  </label>
                  <input
                    id={`fibe-int-ap2-${idx}`}
                    type="text"
                    value={intg.segundoApellido}
                    onChange={(e) => {
                      actualizarIntegrante(idx, { segundoApellido: e.target.value });
                      limpiarErrorCampo(`${prefijoErr}.segundoApellido`);
                    }}
                    disabled={guardando}
                    className={`${styles.input} ${erroresCampo[`${prefijoErr}.segundoApellido`] ? styles.inputError : ''}`}
                  />
                  {erroresCampo[`${prefijoErr}.segundoApellido`] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[`${prefijoErr}.segundoApellido`]}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.fieldRow4}>
                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-nac-${idx}`} className={styles.label}>
                    Nacionalidad<span className={styles.requiredMark}>*</span>
                  </label>
                  <select
                    id={`fibe-int-nac-${idx}`}
                    value={intg.nacionalidad}
                    onChange={(e) =>
                      actualizarIntegrante(idx, {
                        nacionalidad: e.target.value as NacionalidadFibe,
                      })
                    }
                    disabled={guardando}
                    className={styles.select}
                  >
                    <option value="CH">Chilena (CH)</option>
                    <option value="EXT">Extranjera (EXT)</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-gen-${idx}`} className={styles.label}>
                    Género<span className={styles.requiredMark}>*</span>
                  </label>
                  <select
                    id={`fibe-int-gen-${idx}`}
                    value={intg.genero}
                    onChange={(e) =>
                      actualizarIntegrante(idx, { genero: e.target.value as GeneroFibe })
                    }
                    disabled={guardando}
                    className={styles.select}
                  >
                    <option value="F">Femenino (F)</option>
                    <option value="M">Masculino (M)</option>
                    <option value="OTRO">Otro</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-edad-${idx}`} className={styles.label}>
                    Edad<span className={styles.requiredMark}>*</span>
                  </label>
                  <input
                    id={`fibe-int-edad-${idx}`}
                    type="number"
                    min={0}
                    max={120}
                    value={intg.edad}
                    onChange={(e) => {
                      const val = Math.max(
                        0,
                        Math.min(120, Math.trunc(Number(e.target.value) || 0))
                      );
                      actualizarIntegrante(idx, { edad: val });
                      limpiarErrorCampo(`${prefijoErr}.edad`);
                    }}
                    disabled={guardando}
                    className={`${styles.input} ${erroresCampo[`${prefijoErr}.edad`] ? styles.inputError : ''}`}
                  />
                  {erroresCampo[`${prefijoErr}.edad`] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[`${prefijoErr}.edad`]}
                    </span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-rubro-${idx}`} className={styles.label}>
                    Rubro<span className={styles.requiredMark}>*</span>
                  </label>
                  <select
                    id={`fibe-int-rubro-${idx}`}
                    value={intg.rubro}
                    onChange={(e) => {
                      actualizarIntegrante(idx, { rubro: e.target.value });
                      limpiarErrorCampo(`${prefijoErr}.rubro`);
                    }}
                    disabled={guardando}
                    className={`${styles.select} ${erroresCampo[`${prefijoErr}.rubro`] ? styles.inputError : ''}`}
                  >
                    {RUBROS_FIBE.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  {erroresCampo[`${prefijoErr}.rubro`] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[`${prefijoErr}.rubro`]}
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label htmlFor={`fibe-int-par-${idx}`} className={styles.label}>
                    Parentesco<span className={styles.requiredMark}>*</span>
                  </label>
                  <select
                    id={`fibe-int-par-${idx}`}
                    value={esJefe ? 'Jefatura hogar' : intg.parentesco}
                    onChange={(e) => {
                      actualizarIntegrante(idx, { parentesco: e.target.value });
                      limpiarErrorCampo(`${prefijoErr}.parentesco`);
                    }}
                    disabled={guardando || esJefe}
                    className={`${styles.select} ${erroresCampo[`${prefijoErr}.parentesco`] ? styles.inputError : ''}`}
                  >
                    {esJefe ? (
                      <option value="Jefatura hogar">Jefatura hogar</option>
                    ) : (
                      PARENTESCOS_FIBE.filter((p) => p !== 'Jefatura hogar').map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))
                    )}
                  </select>
                  {erroresCampo[`${prefijoErr}.parentesco`] && (
                    <span role="alert" className={styles.fieldError}>
                      {erroresCampo[`${prefijoErr}.parentesco`]}
                    </span>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <span className={styles.label}>
                    Indicadores FIBE (Sí / No)<span className={styles.requiredMark}>*</span>
                  </span>
                  <div className={styles.indicadoresGrid}>
                    {INDICADORES_INTEGRANTE.map(({ campo, label }) => {
                      const valor = intg[campo];
                      return (
                        <div key={campo} className={styles.indicadorCell}>
                          <span className={styles.indicadorLabel}>{label}</span>
                          <div className={styles.radioGroup}>
                            <label className={styles.radioLabelCompact}>
                              <input
                                type="radio"
                                name={`fibe-int-${campo}-${idx}`}
                                checked={valor === true}
                                disabled={guardando}
                                onChange={() => actualizarIntegrante(idx, { [campo]: true })}
                              />
                              <span>Sí</span>
                            </label>
                            <label className={styles.radioLabelCompact}>
                              <input
                                type="radio"
                                name={`fibe-int-${campo}-${idx}`}
                                checked={valor === false}
                                disabled={guardando}
                                onChange={() => actualizarIntegrante(idx, { [campo]: false })}
                              />
                              <span>No</span>
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.fieldRow}>
        <div className={styles.fieldGroup}>
          <label htmlFor="fibe-num-embarazadas" className={styles.label}>
            N° Embarazadas<span className={styles.requiredMark}>*</span>
          </label>
          <input
            id="fibe-num-embarazadas"
            type="number"
            min={0}
            max={integrantes.length}
            value={composicionHogar.numeroEmbarazadas}
            onChange={(e) => {
              const val = Math.max(0, Math.trunc(Number(e.target.value) || 0));
              onChangeDatos((prev) => ({
                ...prev,
                composicionHogar: { ...prev.composicionHogar, numeroEmbarazadas: val },
              }));
              limpiarErrorCampo('datosFibe.composicionHogar.numeroEmbarazadas');
            }}
            disabled={guardando}
            className={`${styles.input} ${erroresCampo['datosFibe.composicionHogar.numeroEmbarazadas'] ? styles.inputError : ''}`}
          />
          {erroresCampo['datosFibe.composicionHogar.numeroEmbarazadas'] && (
            <span role="alert" className={styles.fieldError}>
              {erroresCampo['datosFibe.composicionHogar.numeroEmbarazadas']}
            </span>
          )}
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="fibe-num-cronicos" className={styles.label}>
            N° Enfermos crónicos<span className={styles.requiredMark}>*</span>
          </label>
          <input
            id="fibe-num-cronicos"
            type="number"
            min={0}
            max={integrantes.length}
            value={composicionHogar.numeroEnfermosCronicos}
            onChange={(e) => {
              const val = Math.max(0, Math.trunc(Number(e.target.value) || 0));
              onChangeDatos((prev) => ({
                ...prev,
                composicionHogar: { ...prev.composicionHogar, numeroEnfermosCronicos: val },
              }));
              limpiarErrorCampo('datosFibe.composicionHogar.numeroEnfermosCronicos');
            }}
            disabled={guardando}
            className={`${styles.input} ${erroresCampo['datosFibe.composicionHogar.numeroEnfermosCronicos'] ? styles.inputError : ''}`}
          />
          {erroresCampo['datosFibe.composicionHogar.numeroEnfermosCronicos'] && (
            <span role="alert" className={styles.fieldError}>
              {erroresCampo['datosFibe.composicionHogar.numeroEnfermosCronicos']}
            </span>
          )}
        </div>
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="fibe-observaciones" className={styles.label}>
          Observaciones sociales de la emergencia
        </label>
        <textarea
          id="fibe-observaciones"
          name="observacionesSociales"
          maxLength={2000}
          placeholder="Registre antecedentes sociales relevantes levantados en terreno..."
          value={composicionHogar.observaciones ?? ''}
          onChange={(e) => {
            const val = e.target.value;
            onChangeDatos((prev) => ({
              ...prev,
              composicionHogar: { ...prev.composicionHogar, observaciones: val },
            }));
            limpiarErrorCampo('observacionesSociales');
          }}
          disabled={guardando}
          className={`${styles.textarea} ${erroresCampo.observacionesSociales ? styles.inputError : ''}`}
        />
        <div className={styles.observacionesFooter}>
          <span className={styles.helperText}>
            Opcional. Información oficial de la Ficha FIBE.
          </span>
          <span className={styles.helperText}>
            {(composicionHogar.observaciones ?? '').length}/2000
          </span>
        </div>
      </div>
    </div>
  );
}
