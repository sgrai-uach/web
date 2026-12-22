'use client';

import React from 'react';
import { formatearRutEnVivo } from '@/lib/validations/rut';
import {
  TIPOS_AYUDA_REDES_FIBE,
  type DatosFichaFibe,
  type TipoAyudaRedesFibe,
} from '@/types/fibe';
import styles from '../RegistrarFichaFibeModal.module.css';

interface FibeSeccionRedesYFirmasProps {
  datosFibe: DatosFichaFibe;
  onChangeDatos: (updater: (prev: DatosFichaFibe) => DatosFichaFibe) => void;
  erroresCampo: Record<string, string>;
  limpiarErrorCampo: (campo: string) => void;
  guardando: boolean;
}

export default function FibeSeccionRedesYFirmas({
  datosFibe,
  onChangeDatos,
  erroresCampo,
  limpiarErrorCampo,
  guardando,
}: FibeSeccionRedesYFirmasProps) {
  const { redesParticipacion, firmas } = datosFibe;
  const org = redesParticipacion.participacionOrganizaciones;

  const setRedes = (patch: Partial<DatosFichaFibe['redesParticipacion']>) => {
    onChangeDatos((prev) => ({
      ...prev,
      redesParticipacion: { ...prev.redesParticipacion, ...patch },
    }));
  };

  const setOrg = (
    patch: Partial<DatosFichaFibe['redesParticipacion']['participacionOrganizaciones']>
  ) => {
    onChangeDatos((prev) => ({
      ...prev,
      redesParticipacion: {
        ...prev.redesParticipacion,
        participacionOrganizaciones: {
          ...prev.redesParticipacion.participacionOrganizaciones,
          ...patch,
        },
      },
    }));
  };

  const setFirmas = (patch: Partial<DatosFichaFibe['firmas']>) => {
    onChangeDatos((prev) => ({
      ...prev,
      firmas: { ...prev.firmas, ...patch },
    }));
  };

  const toggleTipoAyuda = (tipo: TipoAyudaRedesFibe, checked: boolean) => {
    const actual = new Set(redesParticipacion.tiposAyuda);
    if (checked) actual.add(tipo);
    else actual.delete(tipo);
    setRedes({ tiposAyuda: Array.from(actual) });
  };

  return (
    <div className={styles.formGrid}>
      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>6. Redes y Participación</h4>
        </div>

        <div className={styles.fieldGroup}>
          <span className={styles.label}>
            En su grupo familiar, ¿tienen la posibilidad de recibir ayuda en el corto plazo por parte de algún vecino, amigo, familiar u otro?
            <span className={styles.requiredMark}>*</span>
          </span>
          <div className={styles.radioGroup}>
            <label className={styles.radioLabel}>
              <input
                type="radio"
                name="fibe-ayuda-corto-plazo"
                checked={redesParticipacion.puedeRecibirAyudaCortoPlazo === true}
                disabled={guardando}
                onChange={() => setRedes({ puedeRecibirAyudaCortoPlazo: true })}
              />
              <span>Sí</span>
            </label>
            <label className={styles.radioLabel}>
              <input
                type="radio"
                name="fibe-ayuda-corto-plazo"
                checked={redesParticipacion.puedeRecibirAyudaCortoPlazo === false}
                disabled={guardando}
                onChange={() =>
                  setRedes({ puedeRecibirAyudaCortoPlazo: false, tiposAyuda: [] })
                }
              />
              <span>No</span>
            </label>
          </div>
        </div>

        {redesParticipacion.puedeRecibirAyudaCortoPlazo && (
          <div className={styles.fieldGroup}>
            <span className={styles.label}>¿Qué tipo de ayuda podría recibir de ellos?</span>
            <div className={styles.checkGrid}>
              {TIPOS_AYUDA_REDES_FIBE.map((t) => (
                <label key={t.value} className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={redesParticipacion.tiposAyuda.includes(t.value)}
                    disabled={guardando}
                    onChange={(e) => toggleTipoAyuda(t.value, e.target.checked)}
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className={styles.fieldGroup}>
          <span className={styles.label}>
            En los últimos 3 meses, ¿usted o alguien de su familia ha participado en algunas de las siguientes organizaciones o grupos organizados?
          </span>
          <div className={styles.checkGrid}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={org.noHaParticipado}
                disabled={guardando}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setOrg({
                    noHaParticipado: checked,
                    ...(checked
                      ? {
                          juntaVecinosOTerritorial: false,
                          clubDeportivoORecreativo: false,
                          organizacionReligiosaOIglesia: false,
                          agrupacionJuvenilAdultoMayorOMujeres: false,
                          otro: false,
                          otroDetalle: '',
                        }
                      : {}),
                  });
                }}
              />
              <span>No ha participado</span>
            </label>
            {(
              [
                ['juntaVecinosOTerritorial', 'Juntas de vecinos u otra organización territorial'],
                ['clubDeportivoORecreativo', 'Club deportivo o recreativo'],
                ['organizacionReligiosaOIglesia', 'Organización religiosa o iglesia'],
                ['agrupacionJuvenilAdultoMayorOMujeres', 'Agrupación juvenil, adulto mayor o mujeres'],
                ['otro', 'Otro'],
              ] as const
            ).map(([campo, label]) => (
              <label key={campo} className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={org[campo]}
                  disabled={guardando}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    onChangeDatos((prev) => {
                      const prevOrg =
                        prev.redesParticipacion.participacionOrganizaciones;
                      const nextOrg = {
                        ...prevOrg,
                        [campo]: checked,
                        ...(campo === 'otro' && !checked ? { otroDetalle: '' } : {}),
                      };
                      const alguna =
                        nextOrg.juntaVecinosOTerritorial ||
                        nextOrg.clubDeportivoORecreativo ||
                        nextOrg.organizacionReligiosaOIglesia ||
                        nextOrg.agrupacionJuvenilAdultoMayorOMujeres ||
                        nextOrg.otro;
                      nextOrg.noHaParticipado = !alguna;
                      return {
                        ...prev,
                        redesParticipacion: {
                          ...prev.redesParticipacion,
                          participacionOrganizaciones: nextOrg,
                        },
                      };
                    });
                    limpiarErrorCampo(
                      'datosFibe.redesParticipacion.participacionOrganizaciones.noHaParticipado'
                    );
                  }}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {erroresCampo[
            'datosFibe.redesParticipacion.participacionOrganizaciones.noHaParticipado'
          ] && (
            <span role="alert" className={styles.fieldError}>
              {
                erroresCampo[
                  'datosFibe.redesParticipacion.participacionOrganizaciones.noHaParticipado'
                ]
              }
            </span>
          )}

          {org.otro && (
            <input
              type="text"
              placeholder="Especifique otra organización*"
              value={org.otroDetalle ?? ''}
              disabled={guardando}
              onChange={(e) => {
                setOrg({ otroDetalle: e.target.value });
                limpiarErrorCampo(
                  'datosFibe.redesParticipacion.participacionOrganizaciones.otroDetalle'
                );
              }}
              className={styles.input}
            />
          )}
          {erroresCampo[
            'datosFibe.redesParticipacion.participacionOrganizaciones.otroDetalle'
          ] && (
            <span role="alert" className={styles.fieldError}>
              {
                erroresCampo[
                  'datosFibe.redesParticipacion.participacionOrganizaciones.otroDetalle'
                ]
              }
            </span>
          )}
        </div>
      </div>

      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>Declaración Jurada y Firmas</h4>
        </div>

        <div className={styles.declaracionBox}>
          El encuestado declara bajo juramento que los datos contenidos en este documento son
          verídicos a la fecha de la declaración, autorizando su uso y tratamiento exclusivo para
          fines de evaluación y respuesta ante emergencias por la Ilustre Municipalidad de Valdivia
          (DGRD) y el Ministerio de Desarrollo Social y Familia conforme a la normativa vigente.
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.fieldGroup}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '12px', color: '#14505A' }}>Encuestado/a</strong>
              <button
                type="button"
                disabled={guardando}
                onClick={() => {
                  const jefe = datosFibe.composicionHogar.integrantes[0];
                  if (!jefe) return;
                  const nombreCompleto = [
                    jefe.nombres,
                    jefe.primerApellido,
                    jefe.segundoApellido,
                  ]
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .join(' ');
                  setFirmas({
                    encuestadoRut: jefe.documentoIdentidad,
                    encuestadoNombreCompleto: nombreCompleto,
                  });
                  limpiarErrorCampo('datosFibe.firmas.encuestadoRut');
                  limpiarErrorCampo('datosFibe.firmas.encuestadoNombreCompleto');
                }}
                style={{
                  border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
                  background: '#ECEFF3',
                  color: '#14505A',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  cursor: 'pointer',
                  borderRadius: '0px',
                }}
              >
                Copiar desde Jefatura de Hogar
              </button>
            </div>
            <label htmlFor="fibe-encuestado-rut" className={styles.label}>
              RUT Encuestado/a<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-encuestado-rut"
              type="text"
              placeholder="12.345.678-5"
              value={firmas.encuestadoRut}
              disabled={guardando}
              onChange={(e) => {
                setFirmas({ encuestadoRut: formatearRutEnVivo(e.target.value) });
                limpiarErrorCampo('datosFibe.firmas.encuestadoRut');
              }}
              className={`${styles.input} ${erroresCampo['datosFibe.firmas.encuestadoRut'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.firmas.encuestadoRut'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.firmas.encuestadoRut']}
              </span>
            )}

            <label htmlFor="fibe-encuestado-nombre" className={styles.label}>
              Nombre Completo Encuestado/a<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-encuestado-nombre"
              type="text"
              value={firmas.encuestadoNombreCompleto}
              disabled={guardando}
              onChange={(e) => {
                setFirmas({ encuestadoNombreCompleto: e.target.value });
                limpiarErrorCampo('datosFibe.firmas.encuestadoNombreCompleto');
              }}
              className={`${styles.input} ${erroresCampo['datosFibe.firmas.encuestadoNombreCompleto'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.firmas.encuestadoNombreCompleto'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.firmas.encuestadoNombreCompleto']}
              </span>
            )}

            <label htmlFor="fibe-encuestado-correo" className={styles.label}>
              Correo Electrónico Encuestado/a
            </label>
            <input
              id="fibe-encuestado-correo"
              type="email"
              placeholder="correo@ejemplo.cl"
              value={firmas.encuestadoCorreo ?? ''}
              disabled={guardando}
              onChange={(e) => {
                setFirmas({ encuestadoCorreo: e.target.value });
                limpiarErrorCampo('datosFibe.firmas.encuestadoCorreo');
              }}
              className={`${styles.input} ${erroresCampo['datosFibe.firmas.encuestadoCorreo'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.firmas.encuestadoCorreo'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.firmas.encuestadoCorreo']}
              </span>
            )}

            <label className={styles.checkboxLabel} style={{ marginTop: '4px' }}>
              <input
                type="checkbox"
                checked={firmas.encuestadoDeclaraJuramento}
                disabled={guardando}
                onChange={(e) => {
                  setFirmas({ encuestadoDeclaraJuramento: e.target.checked });
                  limpiarErrorCampo('datosFibe.firmas.encuestadoDeclaraJuramento');
                }}
              />
              <span>
                Confirmo declaración jurada y firma del encuestado/a
                <span className={styles.requiredMark}>*</span>
              </span>
            </label>
            {erroresCampo['datosFibe.firmas.encuestadoDeclaraJuramento'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.firmas.encuestadoDeclaraJuramento']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <strong style={{ fontSize: '12px', color: '#14505A' }}>Encuestador/a</strong>
            <label htmlFor="fibe-encuestador-rut" className={styles.label}>
              RUT Encuestador/a<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-encuestador-rut"
              type="text"
              placeholder="11.111.111-1"
              value={firmas.encuestadorRut}
              disabled={guardando}
              onChange={(e) => {
                setFirmas({ encuestadorRut: formatearRutEnVivo(e.target.value) });
                limpiarErrorCampo('datosFibe.firmas.encuestadorRut');
              }}
              className={`${styles.input} ${erroresCampo['datosFibe.firmas.encuestadorRut'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.firmas.encuestadorRut'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.firmas.encuestadorRut']}
              </span>
            )}

            <label htmlFor="fibe-encuestador-nombre" className={styles.label}>
              Nombre Completo Encuestador/a<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-encuestador-nombre"
              type="text"
              value={firmas.encuestadorNombreCompleto}
              disabled={guardando}
              onChange={(e) => {
                setFirmas({ encuestadorNombreCompleto: e.target.value });
                limpiarErrorCampo('datosFibe.firmas.encuestadorNombreCompleto');
              }}
              className={`${styles.input} ${erroresCampo['datosFibe.firmas.encuestadorNombreCompleto'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.firmas.encuestadorNombreCompleto'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.firmas.encuestadorNombreCompleto']}
              </span>
            )}

            <label className={styles.checkboxLabel} style={{ marginTop: '4px' }}>
              <input
                type="checkbox"
                checked={firmas.encuestadorFirmaConfirmada}
                disabled={guardando}
                onChange={(e) => {
                  setFirmas({ encuestadorFirmaConfirmada: e.target.checked });
                  limpiarErrorCampo('datosFibe.firmas.encuestadorFirmaConfirmada');
                }}
              />
              <span>
                Confirmo firma del encuestador/a
                <span className={styles.requiredMark}>*</span>
              </span>
            </label>
            {erroresCampo['datosFibe.firmas.encuestadorFirmaConfirmada'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.firmas.encuestadorFirmaConfirmada']}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
