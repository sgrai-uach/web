'use client';

import React from 'react';
import { AlertCircle, MapPin } from 'lucide-react';
import { ModalKeyValueGrid, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import Chip from '@/components/ui/Chip';
import type {
  IncidenteMisionResumen,
  PrevencionMisionResumen,
  TipoMision,
} from '@/types/misiones';
import { formatearEstado, formatearPrioridad, formatearTipologia } from '@/lib/utils/estadoUtils';
import {
  obtenerVarianteChipEstadoIncidente,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import styles from '@/styles/mision-detalle.module.css';

interface MisionContextoSectionProps {
  incidente: IncidenteMisionResumen | null;
  prevencion: PrevencionMisionResumen | null;
  descripcionMision: string | null;
  tipoMision?: TipoMision;
  tieneContextoAlternativo?: boolean;
}

export const MisionContextoSection: React.FC<MisionContextoSectionProps> = ({
  incidente,
  prevencion,
  descripcionMision,
  tipoMision,
  tieneContextoAlternativo = false,
}) => {
  if (!incidente && !prevencion && tieneContextoAlternativo && !descripcionMision) {
    return null;
  }

  const soloInstrucciones = Boolean(!incidente && !prevencion && tieneContextoAlternativo && descripcionMision);

  const tituloSeccion = incidente
    ? 'Incidente Operativo Asociado'
    : prevencion
      ? 'Punto Crítico Preventivo Asociado'
      : tieneContextoAlternativo
        ? 'Instrucciones de la Misión'
        : tipoMision && tipoMision !== 'PREVENCION'
          ? 'Contexto Operativo de la Misión'
          : 'Punto Crítico Preventivo Asociado';

  return (
    <ModalSectionCard
      title={tituloSeccion}
      icon={<AlertCircle size={16} aria-hidden="true" />}
      accent="teal"
      actions={
        incidente && incidente.requiereAsistenciaSocial ? (
          <Chip
            variant="warning"
            size="sm"
            title="Este caso requiere aplicación de Ficha Básica de Emergencia (FIBE)"
          >
            Requiere Asistencia Social (FIBE)
          </Chip>
        ) : undefined
      }
    >
      {descripcionMision &&
        (soloInstrucciones ? (
          <p className={styles.instruccionesTexto}>{descripcionMision}</p>
        ) : (
          <ModalSummaryBox title="Instrucciones de la Misión">
            {descripcionMision}
          </ModalSummaryBox>
        ))}

      {incidente && (
        <ModalKeyValueGrid
          columns="auto"
          items={[
            {
              label: 'Código Incidente',
              value: (
                <span>
                  <strong>{incidente.codigo}</strong>{' '}
                  <small className={styles.textoSecundario}>
                    (Seguimiento: {incidente.codigoSeguimiento})
                  </small>
                </span>
              ),
            },
            {
              label: 'Tipo de Emergencia',
              value: <strong>{formatearTipologia(incidente.tipoAfectacion)}</strong>,
            },
            {
              label: 'Dirección',
              value: (
                <span className={styles.inlineIconText}>
                  <MapPin size={14} color="var(--color-primary-teal, #2D5E6E)" className={styles.inlineIconShrink} />
                  <span>{incidente.direccion}</span>
                </span>
              ),
            },
            {
              label: 'Cuadrante',
              value: incidente.cuadranteNombre || 'Sin cuadrante asignado',
            },
            {
              label: 'Estado del Incidente',
              value: (
                <Chip variant={obtenerVarianteChipEstadoIncidente(incidente.estado)} size="sm">
                  {formatearEstado(incidente.estado)}
                </Chip>
              ),
            },
            {
              label: 'Prioridad del Incidente',
              value: (
                <Chip variant={obtenerVarianteChipPrioridad(incidente.prioridad)} size="sm">
                  {formatearPrioridad(incidente.prioridad)}
                </Chip>
              ),
            },
          ]}
        />
      )}

      {prevencion && !incidente && (
        <ModalKeyValueGrid
          columns="auto"
          items={[
            {
              label: 'Código Punto Crítico',
              value: <strong>{prevencion.codigo}</strong>,
            },
            {
              label: 'Nombre del Punto',
              value: <strong>{prevencion.nombre}</strong>,
            },
            {
              label: 'Cuadrante',
              value: prevencion.cuadranteNombre || 'Sin cuadrante',
            },
            {
              label: 'Coordenadas',
              value: `${prevencion.latitud.toFixed(4)}, ${prevencion.longitud.toFixed(4)}`,
            },
            ...(prevencion.descripcion
              ? [
                  {
                    label: 'Descripción Preventiva',
                    value: prevencion.descripcion,
                    fullWidth: true,
                  },
                ]
              : []),
          ]}
        />
      )}

      {!incidente && !prevencion && !tieneContextoAlternativo && (
        <p className={styles.textoVacioDiscreto}>
          Misión operativa independiente sin incidente ni punto preventivo asociado.
        </p>
      )}
    </ModalSectionCard>
  );
};
