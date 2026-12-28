'use client';

import React from 'react';
import { AlertTriangle, Clock, ExternalLink, MapPin } from 'lucide-react';
import Button from '@/components/ui/Button';
import { DetailAlertBanner } from '@/components/common/drawer';
import { formatearTipologia } from '@/lib/utils/estadoUtils';
import styles from './UnidadOperativaDrawer.module.css';

export interface UnidadMisionIncidenteInfo {
  id?: string | null;
  codigo?: string | null;
  tipo?: string | null;
  direccion?: string | null;
}

export interface UnidadMisionActivaBannerProps {
  title: string;
  codigo?: string | null;
  tituloMision?: string | null;
  tiempoTranscurridoTexto?: string | null;
  incidente?: UnidadMisionIncidenteInfo | null;
  misionId?: string | null;
  onSelectIncidente?: (incidenteId: string) => void;
  onSelectMision?: (misionId: string) => void;
  onNavigateAction?: () => void;
  fallbackMensaje?: string;
  testId?: string;
}

/**
 * Banner estandarizado de misión activa para drawers de unidades en terreno
 * (Patrullas Verificadoras y Cuadrillas Operativas).
 */
export const UnidadMisionActivaBanner: React.FC<UnidadMisionActivaBannerProps> = ({
  title,
  codigo,
  tituloMision,
  tiempoTranscurridoTexto,
  incidente,
  misionId,
  onSelectIncidente,
  onSelectMision,
  onNavigateAction,
  fallbackMensaje = 'La unidad se encuentra despachada a una misión activa en terreno.',
  testId,
}) => {
  const incidenteId = incidente?.id;
  const tieneDatosMision = Boolean(codigo || tituloMision);
  const textoMision =
    codigo && tituloMision && !tituloMision.includes(codigo)
      ? `${codigo}: ${tituloMision}`
      : tituloMision || codigo;

  const action = incidenteId ? (
    onSelectIncidente ? (
      <Button
        type="button"
        variant="teal"
        size="sm"
        icon={<ExternalLink size={13} />}
        onClick={() => {
          onNavigateAction?.();
          onSelectIncidente(incidenteId);
        }}
        data-testid="btn-ver-incidente-mision"
      >
        Ver Incidente
      </Button>
    ) : (
      <Button
        href={`/gestion/centro-incidentes?incidenteId=${encodeURIComponent(incidenteId)}`}
        variant="teal"
        size="sm"
        icon={<ExternalLink size={13} />}
        onClick={onNavigateAction}
        data-testid="link-ver-incidente-mision"
      >
        Ver Incidente
      </Button>
    )
  ) : misionId && onSelectMision ? (
    <Button
      type="button"
      variant="teal"
      size="sm"
      icon={<ExternalLink size={13} />}
      onClick={() => {
        onNavigateAction?.();
        onSelectMision(misionId);
      }}
      data-testid="btn-ver-mision-unidad"
    >
      Ver Misión
    </Button>
  ) : undefined;

  return (
    <DetailAlertBanner
      variant="warning"
      icon={<AlertTriangle size={16} aria-hidden="true" />}
      title={title}
      meta={
        tiempoTranscurridoTexto ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={12} aria-hidden="true" />
            <span>Despachada hace: {tiempoTranscurridoTexto}</span>
          </span>
        ) : undefined
      }
      action={action}
      testId={testId}
    >
      {tieneDatosMision ? (
        <div>
          {textoMision && <div className={styles.misionTitulo}>{textoMision}</div>}
          {incidente && (incidente.codigo || incidente.tipo || incidente.direccion) && (
            <div className={styles.misionIncidenteInfo}>
              {(incidente.codigo || incidente.tipo) && (
                <>
                  <strong>Incidente:</strong>{' '}
                  {incidente.codigo || 'Asociado'}
                  {incidente.tipo && ` — ${formatearTipologia(incidente.tipo)}`}
                </>
              )}
              {incidente.direccion && (
                <div className={styles.misionIncidenteDireccion}>
                  <MapPin size={11} aria-hidden="true" />
                  <span>{incidente.direccion}</span>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <span>{fallbackMensaje}</span>
      )}
    </DetailAlertBanner>
  );
};

export default UnidadMisionActivaBanner;
