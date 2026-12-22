'use client';

import React from 'react';
import { Compass } from 'lucide-react';
import Button from '@/components/ui/Button';
import { convertirWgs84AUtm, type DatosFichaFibe } from '@/types/fibe';
import styles from '../RegistrarFichaFibeModal.module.css';

interface FibeSeccionCabeceraDireccionProps {
  folioFibe: string;
  onChangeFolio: (val: string) => void;
  datosFibe: DatosFichaFibe;
  onChangeDatos: (updater: (prev: DatosFichaFibe) => DatosFichaFibe) => void;
  erroresCampo: Record<string, string>;
  limpiarErrorCampo: (campo: string) => void;
  guardando: boolean;
  latitud: number;
  longitud: number;
}

export default function FibeSeccionCabeceraDireccion({
  folioFibe,
  onChangeFolio,
  datosFibe,
  onChangeDatos,
  erroresCampo,
  limpiarErrorCampo,
  guardando,
  latitud,
  longitud,
}: FibeSeccionCabeceraDireccionProps) {
  const { encabezado, direccionHogar } = datosFibe;

  const setEncabezado = (patch: Partial<DatosFichaFibe['encabezado']>) => {
    onChangeDatos((prev) => ({
      ...prev,
      encabezado: { ...prev.encabezado, ...patch },
    }));
  };

  const setDireccion = (patch: Partial<DatosFichaFibe['direccionHogar']>) => {
    onChangeDatos((prev) => ({
      ...prev,
      direccionHogar: { ...prev.direccionHogar, ...patch },
    }));
  };

  return (
    <div className={styles.formGrid}>
      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>Encabezado Oficial FIBE</h4>
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-folio" className={styles.label}>
              Folio oficial de Ficha FIBE
              <span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-folio"
              name="folioFibe"
              type="text"
              maxLength={50}
              placeholder="Ej. 01.05.000001 o FIBE-2026-0001"
              value={folioFibe}
              onChange={(e) => {
                onChangeFolio(e.target.value.toUpperCase());
                limpiarErrorCampo('folioFibe');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo.folioFibe ? styles.inputError : ''}`}
              aria-invalid={Boolean(erroresCampo.folioFibe)}
              aria-describedby={erroresCampo.folioFibe ? 'fibe-folio-error' : 'fibe-folio-help'}
            />
            {erroresCampo.folioFibe ? (
              <span id="fibe-folio-error" role="alert" className={styles.fieldError}>
                {erroresCampo.folioFibe}
              </span>
            ) : (
              <span id="fibe-folio-help" className={styles.helperText}>
                Formato alfanumérico, puntos y guiones, sin espacios (máx. 50 caracteres).
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-nombre-emergencia" className={styles.label}>
              Nombre Emergencia
            </label>
            <input
              id="fibe-nombre-emergencia"
              type="text"
              maxLength={200}
              value={encabezado.nombreEmergencia ?? ''}
              onChange={(e) => setEncabezado({ nombreEmergencia: e.target.value })}
              disabled={guardando}
              className={styles.input}
              placeholder="Ej. Sistema Frontal Valdivia 2026"
            />
          </div>
        </div>

        <div className={styles.fieldRow3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-fecha-evento" className={styles.label}>
              Fecha Evento
            </label>
            <input
              id="fibe-fecha-evento"
              type="date"
              value={encabezado.fechaEvento ?? ''}
              onChange={(e) => setEncabezado({ fechaEvento: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-fecha-encuestaje" className={styles.label}>
              Fecha Encuestaje
            </label>
            <input
              id="fibe-fecha-encuestaje"
              type="date"
              value={encabezado.fechaEncuestaje ?? ''}
              onChange={(e) => setEncabezado({ fechaEncuestaje: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-fecha-digitacion" className={styles.label}>
              Fecha Digitación
            </label>
            <input
              id="fibe-fecha-digitacion"
              type="date"
              value={encabezado.fechaDigitacion ?? ''}
              onChange={(e) => setEncabezado({ fechaDigitacion: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>
        </div>
      </div>

      <div className={styles.sectionBox}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>1. Dirección del Hogar</h4>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={guardando}
            icon={<Compass size={13} />}
            onClick={() => {
              const utm = convertirWgs84AUtm(latitud, longitud);
              setDireccion({ utmHuso: utm.huso, utmEste: utm.este, utmNorte: utm.norte });
            }}
          >
            Calcular UTM desde mapa
          </Button>
        </div>

        <div className={styles.fieldRow3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-region" className={styles.label}>
              Región<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-dir-region"
              type="text"
              value={direccionHogar.region}
              onChange={(e) => {
                setDireccion({ region: e.target.value });
                limpiarErrorCampo('datosFibe.direccionHogar.region');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo['datosFibe.direccionHogar.region'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.direccionHogar.region'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.direccionHogar.region']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-comuna" className={styles.label}>
              Comuna<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-dir-comuna"
              type="text"
              value={direccionHogar.comuna}
              onChange={(e) => {
                setDireccion({ comuna: e.target.value });
                limpiarErrorCampo('datosFibe.direccionHogar.comuna');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo['datosFibe.direccionHogar.comuna'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.direccionHogar.comuna'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.direccionHogar.comuna']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-ciudad" className={styles.label}>
              Ciudad / Localidad<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-dir-ciudad"
              type="text"
              value={direccionHogar.ciudadLocalidad}
              onChange={(e) => {
                setDireccion({ ciudadLocalidad: e.target.value });
                limpiarErrorCampo('datosFibe.direccionHogar.ciudadLocalidad');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo['datosFibe.direccionHogar.ciudadLocalidad'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.direccionHogar.ciudadLocalidad'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.direccionHogar.ciudadLocalidad']}
              </span>
            )}
          </div>
        </div>

        <div className={styles.fieldRow3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-poblacion" className={styles.label}>
              Población / Sector / Villa
            </label>
            <input
              id="fibe-dir-poblacion"
              type="text"
              value={direccionHogar.poblacionSectorVilla ?? ''}
              onChange={(e) => setDireccion({ poblacionSectorVilla: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-uv" className={styles.label}>
              Unidad Vecinal
            </label>
            <input
              id="fibe-dir-uv"
              type="text"
              value={direccionHogar.unidadVecinal ?? ''}
              onChange={(e) => setDireccion({ unidadVecinal: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <span className={styles.label}>
              Zona<span className={styles.requiredMark}>*</span>
            </span>
            <div className={styles.radioGroup}>
              {(['URBANA', 'RURAL'] as const).map((zOpt) => (
                <label key={zOpt} className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="fibe-dir-zona"
                    checked={direccionHogar.zona === zOpt}
                    onChange={() => setDireccion({ zona: zOpt })}
                    disabled={guardando}
                  />
                  <span>{zOpt === 'URBANA' ? 'Urbana' : 'Rural'}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.fieldRow4}>
          <div className={styles.fieldGroup} style={{ gridColumn: 'span 2' }}>
            <label htmlFor="fibe-dir-calle" className={styles.label}>
              Avenida / Calle / Camino / Pasaje<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-dir-calle"
              type="text"
              value={direccionHogar.calle}
              onChange={(e) => {
                setDireccion({ calle: e.target.value });
                limpiarErrorCampo('datosFibe.direccionHogar.calle');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo['datosFibe.direccionHogar.calle'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.direccionHogar.calle'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.direccionHogar.calle']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-numero" className={styles.label}>
              Número<span className={styles.requiredMark}>*</span>
            </label>
            <input
              id="fibe-dir-numero"
              type="text"
              value={direccionHogar.numero}
              onChange={(e) => {
                setDireccion({ numero: e.target.value });
                limpiarErrorCampo('datosFibe.direccionHogar.numero');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo['datosFibe.direccionHogar.numero'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.direccionHogar.numero'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.direccionHogar.numero']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-depto" className={styles.label}>
              Departamento
            </label>
            <input
              id="fibe-dir-depto"
              type="text"
              placeholder="Depto"
              value={direccionHogar.departamento ?? ''}
              onChange={(e) => setDireccion({ departamento: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.fieldRow3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-block" className={styles.label}>
              Block
            </label>
            <input
              id="fibe-dir-block"
              type="text"
              placeholder="Block"
              value={direccionHogar.block ?? ''}
              onChange={(e) => setDireccion({ block: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-tel1" className={styles.label}>
              Teléfono #1
            </label>
            <input
              id="fibe-dir-tel1"
              type="tel"
              placeholder="+56 9 1234 5678"
              value={direccionHogar.telefono1 ?? ''}
              onChange={(e) => {
                setDireccion({ telefono1: e.target.value });
                limpiarErrorCampo('datosFibe.direccionHogar.telefono1');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo['datosFibe.direccionHogar.telefono1'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.direccionHogar.telefono1'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.direccionHogar.telefono1']}
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-dir-tel2" className={styles.label}>
              Teléfono #2
            </label>
            <input
              id="fibe-dir-tel2"
              type="tel"
              placeholder="+56 63 228 8600"
              value={direccionHogar.telefono2 ?? ''}
              onChange={(e) => {
                setDireccion({ telefono2: e.target.value });
                limpiarErrorCampo('datosFibe.direccionHogar.telefono2');
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo['datosFibe.direccionHogar.telefono2'] ? styles.inputError : ''}`}
            />
            {erroresCampo['datosFibe.direccionHogar.telefono2'] && (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo['datosFibe.direccionHogar.telefono2']}
              </span>
            )}
          </div>
        </div>

        <div className={styles.fieldRow3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-utm-huso" className={styles.label}>
              Localización UTM WGS84 — Huso
            </label>
            <input
              id="fibe-utm-huso"
              type="text"
              value={direccionHogar.utmHuso ?? ''}
              onChange={(e) => setDireccion({ utmHuso: e.target.value })}
              disabled={guardando}
              className={styles.input}
              placeholder="Ej. 18H"
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-utm-este" className={styles.label}>
              Este
            </label>
            <input
              id="fibe-utm-este"
              type="text"
              value={direccionHogar.utmEste ?? ''}
              onChange={(e) => setDireccion({ utmEste: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-utm-norte" className={styles.label}>
              Norte
            </label>
            <input
              id="fibe-utm-norte"
              type="text"
              value={direccionHogar.utmNorte ?? ''}
              onChange={(e) => setDireccion({ utmNorte: e.target.value })}
              disabled={guardando}
              className={styles.input}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
