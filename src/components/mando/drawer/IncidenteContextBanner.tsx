'use client';

import React from 'react';
import { Ban, CheckCircle2 } from 'lucide-react';
import { DetailAlertBanner } from '@/components/common/drawer';
import { TrazabilidadLecturaBox } from '../TrazabilidadLecturaBox';
import { formatearFechaHoraDrawer } from '@/lib/utils/estadoUtils';
import type { IncidenteDetalle } from '@/services/incidentesService';

export interface IncidenteContextBannerProps {
  detalle: IncidenteDetalle;
  misionUnidadActiva: IncidenteDetalle['misiones'][number] | null;
  tipoUnidadActivaResumen: 'CUADRILLA' | 'PATRULLA' | null;
}

/**
 * Tarjeta ordenada de Estado Operativo y Seguimiento en Terreno dentro de la pestaña Resumen.
 * Renderiza directamente <DetailAlertBanner /> o <TrazabilidadLecturaBox /> sin envolverlos
 * en <DetailSectionCard /> para evitar doble recuadro y doble franja lateral.
 */
export const IncidenteContextBanner: React.FC<IncidenteContextBannerProps> = ({
  detalle,
  misionUnidadActiva,
  tipoUnidadActivaResumen,
}) => {
  if (detalle.estado === 'NO_ABORDABLE') {
    return (
      <DetailAlertBanner
        variant="danger"
        role="alert"
        testId="banner-incidente-no-abordable"
        icon={<Ban size={16} aria-hidden="true" />}
        title="Caso cerrado en terreno como No Abordable"
        meta={
          detalle.fechaCierre
            ? `Cierre: ${formatearFechaHoraDrawer(detalle.fechaCierre)}`
            : undefined
        }
      >
        {detalle.motivoNoAbordable ? (
          <span>
            <strong>Motivo de no abordabilidad:</strong> {detalle.motivoNoAbordable}
          </span>
        ) : (
          <span>Declarado No Abordable tras verificación en terreno.</span>
        )}
      </DetailAlertBanner>
    );
  }

  if (detalle.estado === 'RESUELTO' && detalle.fechaCierre) {
    return (
      <DetailAlertBanner
        variant="success"
        role="status"
        testId="banner-incidente-resuelto"
        icon={<CheckCircle2 size={16} aria-hidden="true" />}
        title="Incidente resuelto formalmente"
        meta={`Cierre: ${formatearFechaHoraDrawer(detalle.fechaCierre)}`}
      />
    );
  }

  if (misionUnidadActiva) {
    return (
      <TrazabilidadLecturaBox
        variante="drawer"
        estado={misionUnidadActiva.trazabilidadNotificacion}
        tipoUnidad={tipoUnidadActivaResumen}
        testId="drawer-trazabilidad-resumen"
        metaDerecha={`${misionUnidadActiva.codigo} · ${
          misionUnidadActiva.cuadrilla?.nombre ?? misionUnidadActiva.patrulla?.nombre
        }`}
      />
    );
  }

  return null;
};
