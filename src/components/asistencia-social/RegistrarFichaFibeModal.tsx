'use client';

import React, { useContext, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, FileCheck2, FileDown, MapPin } from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { AuthContext } from '@/context/AuthContext';
import {
  descargarFichaFibePdf,
  registrarFichaFibe,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import {
  registrarFichaFibeSchema,
  type EventoAsistenciaSocialItem,
} from '@/types/asistenciaSocial';
import {
  construirDatosFibeIniciales,
  mapearAfectacionFibeANivelDanoVivienda,
  type DatosFichaFibe,
} from '@/types/fibe';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoSocial } from '@/lib/utils/chipVariants';
import FibeSeccionCabeceraDireccion from './fibe/FibeSeccionCabeceraDireccion';
import FibeSeccionComposicionHogar from './fibe/FibeSeccionComposicionHogar';
import FibeSeccionNecesidadesEspeciales from './fibe/FibeSeccionNecesidadesEspeciales';
import FibeSeccionViviendaYDano from './fibe/FibeSeccionViviendaYDano';
import FibeSeccionRedesYFirmas from './fibe/FibeSeccionRedesYFirmas';
import styles from './RegistrarFichaFibeModal.module.css';

interface RegistrarFichaFibeModalProps {
  isOpen: boolean;
  onClose: () => void;
  evento: EventoAsistenciaSocialItem | null;
  usuarioId?: string;
  onRegistrada: (eventoActualizado: EventoAsistenciaSocialItem) => void;
}

const PESTANAS_FIBE = [
  { id: 0, label: '1. Cabecera y Dirección' },
  { id: 1, label: '2. Composición Hogar' },
  { id: 2, label: '3. Necesidades Especiales' },
  { id: 3, label: '4. Vivienda y Daño' },
  { id: 4, label: '5. Redes y Firmas' },
] as const;

function obtenerPestanaDeCampo(campo: string): number {
  if (
    campo === 'folioFibe' ||
    campo.startsWith('datosFibe.encabezado') ||
    campo.startsWith('datosFibe.direccionHogar')
  ) {
    return 0;
  }
  if (
    campo === 'personasAfectadas' ||
    campo === 'observacionesSociales' ||
    campo.startsWith('datosFibe.composicionHogar')
  ) {
    return 1;
  }
  if (campo.startsWith('datosFibe.necesidadesEspeciales')) {
    return 2;
  }
  if (
    campo === 'nivelDanoVivienda' ||
    campo.startsWith('datosFibe.informacionVivienda') ||
    campo.startsWith('datosFibe.apreciacionDano')
  ) {
    return 3;
  }
  if (
    campo.startsWith('datosFibe.redesParticipacion') ||
    campo.startsWith('datosFibe.firmas')
  ) {
    return 4;
  }
  return 0;
}

export default function RegistrarFichaFibeModal({
  isOpen,
  onClose,
  evento,
  usuarioId,
  onRegistrada,
}: RegistrarFichaFibeModalProps) {
  const auth = useContext(AuthContext);
  const [pestanaActiva, setPestanaActiva] = useState<number>(0);

  const [folioFibe, setFolioFibe] = useState(evento?.folioFibe ?? '');
  const [datosFibe, setDatosFibe] = useState<DatosFichaFibe>(() =>
    evento
      ? construirDatosFibeIniciales(evento, auth?.usuario ?? null)
      : construirDatosFibeIniciales(
          {
            id: '',
            codigo: '',
            descripcion: '',
            tipoAfectacion: 'OTRO_EXCEPCIONAL',
            personasAfectadas: 1,
            familiasAfectadas: 1,
            direccionTexto: '',
            latitud: -39.8142,
            longitud: -73.2459,
            prioridad: 'MEDIA',
            estado: 'ASIGNADO',
            contactoNombre: null,
            contactoTelefono: null,
            contactoRut: null,
            cuadranteId: null,
            cuadranteNombre: null,
            incidenteId: null,
            eventoAtpId: null,
            asistenteSocialId: null,
            asistenteSocialNombre: null,
            creadoPor: { id: '', nombre: '' },
            creadoEn: new Date().toISOString(),
            actualizadoEn: new Date().toISOString(),
          },
          auth?.usuario ?? null
        )
  );

  const [guardando, setGuardando] = useState(false);
  const [descargandoPdf, setDescargandoPdf] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  if (!isOpen || !evento) return null;

  const esEdicion = evento.estado === 'EN_EVALUACION_FIBE' && Boolean(evento.folioFibe);

  const handleDescargarPdf = async () => {
    setErrorGeneral(null);
    setDescargandoPdf(true);
    try {
      await descargarFichaFibePdf(evento.id, evento.folioFibe);
    } catch (err: unknown) {
      if (err instanceof AsistenciaSocialServiceError) {
        setErrorGeneral(err.message);
      } else {
        setErrorGeneral('No fue posible descargar el PDF de la Ficha FIBE.');
      }
    } finally {
      setDescargandoPdf(false);
    }
  };

  const limpiarErrorCampo = (campo: string) => {
    if (erroresCampo[campo]) {
      setErroresCampo((prev) => {
        const next = { ...prev };
        delete next[campo];
        return next;
      });
    }
  };

  const pestanaTieneError = (tabId: number) =>
    Object.keys(erroresCampo).some((campo) => obtenerPestanaDeCampo(campo) === tabId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorGeneral(null);
    setErroresCampo({});

    const obsTrim = (datosFibe.composicionHogar.observaciones ?? '').trim();
    const datosSincronizados: DatosFichaFibe = {
      ...datosFibe,
      composicionHogar: {
        ...datosFibe.composicionHogar,
        observaciones: obsTrim === '' ? null : obsTrim,
      },
    };

    const inputParse = {
      folioFibe,
      personasAfectadas: Math.max(1, datosSincronizados.composicionHogar.integrantes.length),
      nivelDanoVivienda: mapearAfectacionFibeANivelDanoVivienda(
        datosSincronizados.apreciacionDano.afectacionVivienda
      ),
      observacionesSociales: obsTrim === '' ? null : obsTrim,
      datosFibe: datosSincronizados,
    };

    const validacion = registrarFichaFibeSchema.safeParse(inputParse);
    if (!validacion.success) {
      const nuevosErrores: Record<string, string> = {};
      validacion.error.issues.forEach((issue) => {
        const campo = issue.path.map(String).join('.');
        if (campo && !nuevosErrores[campo]) {
          nuevosErrores[campo] = issue.message;
        }
      });
      setErroresCampo(nuevosErrores);
      const primerCampo = Object.keys(nuevosErrores)[0];
      if (primerCampo) {
        setPestanaActiva(obtenerPestanaDeCampo(primerCampo));
      }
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
          datosFibe: validacion.data.datosFibe,
        },
        usuarioId
      );
      onRegistrada(actualizado);
      onClose();
    } catch (err: unknown) {
      if (err instanceof AsistenciaSocialServiceError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          setErroresCampo(err.fieldErrors);
          const primerCampo = Object.keys(err.fieldErrors)[0];
          if (primerCampo) {
            setPestanaActiva(obtenerPestanaDeCampo(primerCampo));
          }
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
      maxWidth="1080px"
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

          <div className={styles.actionsRight}>
            {esEdicion && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleDescargarPdf}
                disabled={guardando || descargandoPdf}
                icon={<FileDown size={16} />}
              >
                {descargandoPdf ? 'Generando PDF...' : 'Descargar PDF'}
              </Button>
            )}
            {pestanaActiva > 0 && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setPestanaActiva((p) => Math.max(0, p - 1))}
                disabled={guardando}
                icon={<ChevronLeft size={16} />}
              >
                Anterior
              </Button>
            )}
            {pestanaActiva < PESTANAS_FIBE.length - 1 && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() =>
                  setPestanaActiva((p) => Math.min(PESTANAS_FIBE.length - 1, p + 1))
                }
                disabled={guardando}
                icon={<ChevronRight size={16} />}
              >
                Siguiente
              </Button>
            )}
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

      <div className={styles.tabsBar} role="tablist" aria-label="Secciones de la Ficha FIBE">
        {PESTANAS_FIBE.map((tab) => {
          const activa = pestanaActiva === tab.id;
          const conError = pestanaTieneError(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activa}
              className={`${styles.tabButton} ${activa ? styles.tabButtonActive : ''}`}
              onClick={() => setPestanaActiva(tab.id)}
            >
              <span>{tab.label}</span>
              {conError && <span className={styles.tabErrorDot} aria-label="Tiene errores" />}
            </button>
          );
        })}
      </div>

      <form
        id="form-registrar-ficha-fibe"
        onSubmit={handleSubmit}
        className={styles.formGrid}
        noValidate
      >
        {pestanaActiva === 0 && (
          <FibeSeccionCabeceraDireccion
            folioFibe={folioFibe}
            onChangeFolio={setFolioFibe}
            datosFibe={datosFibe}
            onChangeDatos={setDatosFibe}
            erroresCampo={erroresCampo}
            limpiarErrorCampo={limpiarErrorCampo}
            guardando={guardando}
            latitud={Number(evento.latitud)}
            longitud={Number(evento.longitud)}
          />
        )}

        {pestanaActiva === 1 && (
          <FibeSeccionComposicionHogar
            datosFibe={datosFibe}
            onChangeDatos={setDatosFibe}
            erroresCampo={erroresCampo}
            limpiarErrorCampo={limpiarErrorCampo}
            guardando={guardando}
          />
        )}

        {pestanaActiva === 2 && (
          <FibeSeccionNecesidadesEspeciales
            datosFibe={datosFibe}
            onChangeDatos={setDatosFibe}
            erroresCampo={erroresCampo}
            limpiarErrorCampo={limpiarErrorCampo}
            guardando={guardando}
          />
        )}

        {pestanaActiva === 3 && (
          <FibeSeccionViviendaYDano
            datosFibe={datosFibe}
            onChangeDatos={setDatosFibe}
            erroresCampo={erroresCampo}
            limpiarErrorCampo={limpiarErrorCampo}
            guardando={guardando}
          />
        )}

        {pestanaActiva === 4 && (
          <FibeSeccionRedesYFirmas
            datosFibe={datosFibe}
            onChangeDatos={setDatosFibe}
            erroresCampo={erroresCampo}
            limpiarErrorCampo={limpiarErrorCampo}
            guardando={guardando}
          />
        )}
      </form>
    </Modal>
  );
}
