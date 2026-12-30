'use client';

import React from 'react';
import { CheckCircle2, FileText, GitCompareArrows } from 'lucide-react';
import type { IncidenteDetalle } from '@/services/incidentesService';
import {
  esJustificacionSinCambios,
  formatearFechaHoraDrawer,
  formatearFuenteOrigen,
  formatearTipologia,
  fueTipologiaModificada,
} from '@/lib/utils/estadoUtils';
import {
  DetailSectionCard,
  DetailKeyValueGrid,
  type DetailKeyValueItem,
} from '@/components/common/drawer';
import Chip from '@/components/ui/Chip';
import styles from '@/styles/mando.module.css';

interface IncidenteResumenSectionProps {
  detalle: IncidenteDetalle;
  cuadranteNombre?: string;
  tiempoTranscurrido?: { texto: string; esCerrado: boolean } | null;
  onVerReporteCambioAfectacion?: (misionId: string, reporteId: string) => void;
}

export const IncidenteResumenSection: React.FC<IncidenteResumenSectionProps> = ({
  detalle,
  cuadranteNombre,
  tiempoTranscurrido,
  onVerReporteCambioAfectacion,
}) => {
  // Determinar si hubo cambio de tipo de afectación y a qué misión/reporte vincula
  const cambioAfectacion = React.useMemo(() => {
    if (detalle.reclasificacionTipologia) {
      return {
        misionId: detalle.reclasificacionTipologia.misionId,
        misionCodigo: detalle.reclasificacionTipologia.misionCodigo,
        reporteId: `reclasificacion-${detalle.reclasificacionTipologia.hitoId}`,
        tipoAnterior: detalle.reclasificacionTipologia.tipoAnterior,
        tipoNuevo: detalle.reclasificacionTipologia.tipoNuevo,
        justificacion: detalle.reclasificacionTipologia.justificacion,
      };
    }

    const justif = detalle.justificacionReclasificacion?.trim() || '';
    const esGlosaSoloPrioridad =
      /^(?:Reporte de evaluaci[oó]n[^:]*:\s*)?Prioridad (?:actualizada|asignada)\b/i.test(
        justif
      );

    if (justif.length > 0 && !esGlosaSoloPrioridad && detalle.misiones.length > 0) {
      const misionVerif =
        detalle.misiones.find((m) => m.tipoMision === 'VERIFICACION') || detalle.misiones[0];
      return {
        misionId: misionVerif.id,
        misionCodigo: misionVerif.codigo,
        reporteId: 'verificacion-terreno',
        tipoAnterior: null,
        tipoNuevo: detalle.tipoAfectacion,
        justificacion: detalle.justificacionReclasificacion || null,
      };
    }

    return null;
  }, [detalle]);

  const huboCambioTipologia = cambioAfectacion
    ? cambioAfectacion.tipoAnterior
      ? fueTipologiaModificada(cambioAfectacion.tipoAnterior, cambioAfectacion.tipoNuevo)
      : !esJustificacionSinCambios(cambioAfectacion.justificacion)
    : false;

  const tooltipCambio = cambioAfectacion
    ? !huboCambioTipologia
      ? `La tipología (${cambioAfectacion.tipoNuevo}) fue constatada en terreno sin modificaciones por la patrulla. Click para ver el reporte en la misión ${cambioAfectacion.misionCodigo}`
      : cambioAfectacion.tipoAnterior
        ? `Tipo de afectación cambiado en terreno (${cambioAfectacion.tipoAnterior} → ${cambioAfectacion.tipoNuevo}). Click para ver el reporte en la misión ${cambioAfectacion.misionCodigo}`
        : `Tipo de afectación reclasificado en terreno (${cambioAfectacion.tipoNuevo}). Click para ver el reporte en la misión ${cambioAfectacion.misionCodigo}`
    : '';

  const items: DetailKeyValueItem[] = [
    {
      label: 'Tipo de Afectación',
      value: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span>{formatearTipologia(detalle.tipoAfectacion)}</span>
          {cambioAfectacion && onVerReporteCambioAfectacion && (
            <Chip
              data-testid="btn-ver-cambio-afectacion"
              variant={huboCambioTipologia ? 'teal' : 'success'}
              size="sm"
              icon={
                huboCambioTipologia ? (
                  <GitCompareArrows size={12} />
                ) : (
                  <CheckCircle2 size={12} />
                )
              }
              onClick={() =>
                onVerReporteCambioAfectacion(
                  cambioAfectacion.misionId,
                  cambioAfectacion.reporteId
                )
              }
              title={tooltipCambio}
              aria-label={tooltipCambio}
            >
              {!huboCambioTipologia
                ? 'Confirmada sin cambios'
                : cambioAfectacion.tipoAnterior
                  ? `Antes: ${cambioAfectacion.tipoAnterior}`
                  : 'Reclasificado'}
            </Chip>
          )}
        </span>
      ),
    },
    {
      label: 'Código de Seguimiento',
      value: detalle.codigoSeguimiento,
    },
    {
      label: 'Origen del Reporte',
      value: formatearFuenteOrigen(detalle.fuenteOrigen),
    },
    {
      label: 'Fecha de Ingreso',
      value: formatearFechaHoraDrawer(detalle.creadoEn),
    },
  ];

  if (cuadranteNombre) {
    items.push({
      label: 'Cuadrante territorial',
      value: cuadranteNombre,
    });
  }

  if (tiempoTranscurrido) {
    items.push({
      label: tiempoTranscurrido.esCerrado ? 'Duración total al cierre' : 'Tiempo transcurrido',
      testId: 'drawer-tiempo-transcurrido',
      value: (
        <span>
          <strong>{tiempoTranscurrido.texto}</strong>
          {detalle.fechaCierre ? ` · Cierre: ${formatearFechaHoraDrawer(detalle.fechaCierre)}` : ''}
        </span>
      ),
    });
  } else if (detalle.estado === 'RESUELTO' && detalle.fechaCierre) {
    items.push({
      label: 'Fecha de Cierre',
      testId: 'resumen-fecha-cierre',
      value: formatearFechaHoraDrawer(detalle.fechaCierre),
    });
  }

  if (typeof detalle.personasAfectadas === 'number') {
    items.push({
      label: 'Personas afectadas',
      value: detalle.personasAfectadas,
    });
  }

  items.push({
    label: 'Descripción del Relato',
    fullWidth: true,
    value: (
      <p className={styles.drawerDataValue} style={{ margin: 0 }}>
        {detalle.descripcion || 'Sin descripción detallada ingresada.'}
      </p>
    ),
  });

  return (
    <DetailSectionCard title="Resumen del Incidente" icon={<FileText size={16} />}>
      <DetailKeyValueGrid items={items} />
    </DetailSectionCard>
  );
};
