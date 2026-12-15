'use client';

import React, { useState } from 'react';
import { AlertCircle, FileCheck2, MapPin, Trash2, UserPlus } from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import {
  registrarFichaFibe,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import {
  NIVELES_DANO_VIVIENDA_FIBE,
  OPCIONES_CLASIFICACION_SENAPRED,
  ajustarListaIntegrantesSocialPorCantidad,
  mapearNivelDanoPreliminarAFibe,
  registrarFichaFibeSchema,
  resumirIntegrantesSocial,
  type ClasificacionAfectacionPersonaSenapred,
  type EventoAsistenciaSocialItem,
  type IntegranteFamiliaSocialDTO,
  type SexoPersonaSocial,
} from '@/types/asistenciaSocial';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoSocial } from '@/lib/utils/chipVariants';
import styles from './RegistrarFichaFibeModal.module.css';

interface RegistrarFichaFibeModalProps {
  isOpen: boolean;
  onClose: () => void;
  evento: EventoAsistenciaSocialItem | null;
  usuarioId?: string;
  onRegistrada: (eventoActualizado: EventoAsistenciaSocialItem) => void;
}

export default function RegistrarFichaFibeModal({
  isOpen,
  onClose,
  evento,
  usuarioId,
  onRegistrada,
}: RegistrarFichaFibeModalProps) {
  const nivelInicial = mapearNivelDanoPreliminarAFibe(
    evento?.nivelDanoVivienda ?? evento?.detallesEvaluacion?.nivelCompromisoVivienda
  );

  const [folioFibe, setFolioFibe] = useState(evento?.folioFibe ?? '');
  const [personasAfectadas, setPersonasAfectadas] = useState<string>(
    evento?.personasAfectadas && evento.personasAfectadas > 0
      ? String(evento.personasAfectadas)
      : ''
  );
  const [nivelDanoVivienda, setNivelDanoVivienda] = useState<string>(nivelInicial);
  const [observacionesSociales, setObservacionesSociales] = useState<string>(
    evento?.observacionesFibe ?? ''
  );
  const integrantesIniciales: IntegranteFamiliaSocialDTO[] = (
    evento?.detallesEvaluacion?.familias ?? []
  ).flatMap((f) => (Array.isArray(f.integrantes) ? f.integrantes : []));
  const [integrantes, setIntegrantes] = useState<IntegranteFamiliaSocialDTO[]>(
    integrantesIniciales
  );
  const [integrantesModificados, setIntegrantesModificados] = useState(false);

  const [guardando, setGuardando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  if (!isOpen || !evento) return null;

  const esEdicion = evento.estado === 'EN_EVALUACION_FIBE' && Boolean(evento.folioFibe);

  const limpiarErrorCampo = (campo: string) => {
    if (erroresCampo[campo]) {
      setErroresCampo((prev) => {
        const next = { ...prev };
        delete next[campo];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorGeneral(null);
    setErroresCampo({});

    const personasNum =
      personasAfectadas.trim() === '' ? undefined : Number(personasAfectadas);

    const inputParse = {
      folioFibe,
      ...(personasNum !== undefined ? { personasAfectadas: personasNum } : {}),
      ...(nivelDanoVivienda ? { nivelDanoVivienda } : {}),
      observacionesSociales: observacionesSociales.trim() === '' ? null : observacionesSociales,
      ...(integrantesModificados ? { integrantes } : {}),
    };

    const validacion = registrarFichaFibeSchema.safeParse(inputParse);
    if (!validacion.success) {
      const nuevosErrores: Record<string, string> = {};
      validacion.error.issues.forEach((issue) => {
        const campo = String(issue.path[0] || '');
        if (campo && !nuevosErrores[campo]) {
          nuevosErrores[campo] = issue.message;
        }
      });
      setErroresCampo(nuevosErrores);
      setErrorGeneral('Revise los campos marcados antes de guardar la Ficha FIBE.');
      return;
    }

    setGuardando(true);
    try {
      const actualizado = await registrarFichaFibe(
        evento.id,
        {
          folioFibe: validacion.data.folioFibe,
          personasAfectadas: validacion.data.personasAfectadas,
          nivelDanoVivienda: validacion.data.nivelDanoVivienda,
          observacionesSociales: validacion.data.observacionesSociales,
          ...(integrantesModificados ? { integrantes: validacion.data.integrantes } : {}),
        },
        usuarioId
      );
      onRegistrada(actualizado);
      onClose();
    } catch (err: unknown) {
      if (err instanceof AsistenciaSocialServiceError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setErroresCampo(err.fieldErrors);
        }
        setErrorGeneral(err.message);
      } else {
        setErrorGeneral('Ocurrió un error inesperado al registrar la Ficha FIBE.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={
        esEdicion
          ? `Editar Ficha FIBE — ${evento.codigo}`
          : `Registrar Ficha FIBE — ${evento.codigo}`
      }
      onClose={guardando ? () => {} : onClose}
      maxWidth="640px"
      actions={
        <div className={styles.actionsRow}>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={guardando}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-registrar-ficha-fibe"
            variant="primary"
            size="md"
            disabled={guardando}
            icon={<FileCheck2 size={16} />}
          >
            {guardando
              ? 'Guardando Ficha FIBE...'
              : esEdicion
                ? 'Actualizar Ficha FIBE'
                : 'Guardar Ficha FIBE'}
          </Button>
        </div>
      }
    >
      <div className={styles.resumenEvento}>
        <div className={styles.resumenTop}>
          <span className={styles.codigoEvento}>{evento.codigo}</span>
          <Chip variant={obtenerVarianteChipEstadoSocial(evento.estado)} size="sm">
            {formatearEstado(evento.estado)}
          </Chip>
        </div>
        <div className={styles.direccionTexto}>
          <MapPin size={14} color="var(--color-primary-teal, #1B6F7D)" />
          <span>{evento.direccionTexto}</span>
        </div>
      </div>

      {errorGeneral && (
        <div role="alert" className={styles.alertaError}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{errorGeneral}</span>
        </div>
      )}

      <form id="form-registrar-ficha-fibe" onSubmit={handleSubmit} className={styles.formGrid} noValidate>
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
            placeholder="Ej. FIBE-2026-0001"
            value={folioFibe}
            onChange={(e) => {
              setFolioFibe(e.target.value.toUpperCase());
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
              Formato alfanumérico y guiones, sin espacios (máx. 50 caracteres). Debe ser único en el expediente DGRD.
            </span>
          )}
        </div>

        <div className={styles.fieldRow}>
          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-personas" className={styles.label}>
              Integrantes familiares evaluados
            </label>
            <input
              id="fibe-personas"
              name="personasAfectadas"
              type="number"
              min={1}
              max={5000}
              step={1}
              value={personasAfectadas}
              onChange={(e) => {
                const raw = e.target.value;
                setPersonasAfectadas(raw);
                limpiarErrorCampo('personasAfectadas');
                const parsed = Number(raw);
                if (raw.trim() !== '' && Number.isInteger(parsed) && parsed >= 1 && parsed <= 500) {
                  setIntegrantes((prev) =>
                    ajustarListaIntegrantesSocialPorCantidad(prev, parsed, 'int-fibe')
                  );
                  setIntegrantesModificados(true);
                }
              }}
              disabled={guardando}
              className={`${styles.input} ${erroresCampo.personasAfectadas ? styles.inputError : ''}`}
              aria-invalid={Boolean(erroresCampo.personasAfectadas)}
            />
            {erroresCampo.personasAfectadas ? (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo.personasAfectadas}
              </span>
            ) : (
              <span className={styles.helperText}>
                Precargado con el catastro preliminar del caso social.
              </span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="fibe-nivel-dano" className={styles.label}>
              Nivel de daño en vivienda
            </label>
            <select
              id="fibe-nivel-dano"
              name="nivelDanoVivienda"
              value={nivelDanoVivienda}
              onChange={(e) => {
                setNivelDanoVivienda(e.target.value);
                limpiarErrorCampo('nivelDanoVivienda');
              }}
              disabled={guardando}
              className={`${styles.select} ${erroresCampo.nivelDanoVivienda ? styles.inputError : ''}`}
              aria-invalid={Boolean(erroresCampo.nivelDanoVivienda)}
            >
              <option value="">Seleccione nivel de daño...</option>
              {NIVELES_DANO_VIVIENDA_FIBE.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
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

        <div className={styles.fieldGroup}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <label className={styles.label}>
              Integrantes del hogar (Sexo, Edad y Condición SENAPRED)
            </label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={guardando}
              onClick={() => {
                const nuevos: IntegranteFamiliaSocialDTO[] = [
                  ...integrantes,
                  { id: `int-fibe-${Date.now()}-${integrantes.length + 1}`, sexo: 'H', edad: 30 },
                ];
                setIntegrantes(nuevos);
                setIntegrantesModificados(true);
                setPersonasAfectadas(String(nuevos.length));
              }}
              icon={<UserPlus size={13} />}
            >
              Agregar integrante
            </Button>
          </div>

          {integrantes.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px' }}>
              {(() => {
                const res = resumirIntegrantesSocial(integrantes);
                return (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <Chip variant="info" size="sm">
                      Adultas: {res.adultasH} H / {res.adultasM} M
                    </Chip>
                    <Chip variant="teal" size="sm">
                      NNA (&lt;18): {res.nnaH} H / {res.nnaM} M
                    </Chip>
                  </div>
                );
              })()}
              {integrantes.map((intg, idx) => (
                <div
                  key={intg.id || `fibe-int-${idx}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr 82px 1fr auto',
                    gap: '6px',
                    alignItems: 'center',
                    padding: '6px',
                    border: '1px solid var(--border-color-neutral, #DFE3E8)',
                    backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: 700 }}>#{idx + 1}</span>
                  <select
                    aria-label={`Sexo integrante FIBE #${idx + 1}`}
                    value={intg.sexo}
                    disabled={guardando}
                    onChange={(e) => {
                      const nuevos = integrantes.map((item, k) =>
                        k === idx ? { ...item, sexo: e.target.value as SexoPersonaSocial } : item
                      );
                      setIntegrantes(nuevos);
                      setIntegrantesModificados(true);
                    }}
                    className={styles.select}
                  >
                    <option value="H">Hombre (H)</option>
                    <option value="M">Mujer (M)</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    step={1}
                    aria-label={`Edad integrante FIBE #${idx + 1}`}
                    value={intg.edad}
                    disabled={guardando}
                    onChange={(e) => {
                      const edad = Math.max(0, Math.min(120, Math.trunc(Number(e.target.value) || 0)));
                      const nuevos = integrantes.map((item, k) =>
                        k === idx ? { ...item, edad } : item
                      );
                      setIntegrantes(nuevos);
                      setIntegrantesModificados(true);
                    }}
                    className={styles.input}
                  />
                  <select
                    aria-label={`Condición SENAPRED FIBE #${idx + 1}`}
                    value={intg.clasificacionSenapred ?? ''}
                    disabled={guardando}
                    onChange={(e) => {
                      const val = e.target.value as ClasificacionAfectacionPersonaSenapred | '';
                      const nuevos = integrantes.map((item, k) =>
                        k === idx ? { ...item, clasificacionSenapred: val || undefined } : item
                      );
                      setIntegrantes(nuevos);
                      setIntegrantesModificados(true);
                    }}
                    className={styles.select}
                  >
                    <option value="">Auto (según vivienda)</option>
                    {OPCIONES_CLASIFICACION_SENAPRED.map((op) => (
                      <option key={op.value} value={op.value}>
                        {op.label}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={guardando}
                    aria-label={`Quitar integrante FIBE #${idx + 1}`}
                    onClick={() => {
                      const nuevos = integrantes.filter((_, k) => k !== idx);
                      setIntegrantes(nuevos);
                      setIntegrantesModificados(true);
                      if (nuevos.length > 0) {
                        setPersonasAfectadas(String(nuevos.length));
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <span className={styles.helperText}>
              Opcional: desagregue sexo y edad de cada integrante para alimentar automáticamente el Informe ALFA de SENAPRED.
            </span>
          )}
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
            value={observacionesSociales}
            onChange={(e) => {
              setObservacionesSociales(e.target.value);
              limpiarErrorCampo('observacionesSociales');
            }}
            disabled={guardando}
            className={`${styles.textarea} ${erroresCampo.observacionesSociales ? styles.inputError : ''}`}
            aria-invalid={Boolean(erroresCampo.observacionesSociales)}
          />
          <div className={styles.observacionesFooter}>
            {erroresCampo.observacionesSociales ? (
              <span role="alert" className={styles.fieldError}>
                {erroresCampo.observacionesSociales}
              </span>
            ) : (
              <span className={styles.helperText}>
                Opcional. Información oficial para el expediente DGRD.
              </span>
            )}
            <span className={styles.helperText}>{observacionesSociales.length}/2000</span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
