'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, HeartHandshake, Layers } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import {
  DetailSectionCard,
  DetailKeyValueGrid,
} from '@/components/common/drawer';
import { VinculoEventoAtpPanel } from '@/components/eventos-atp/VinculoEventoAtpPanel';
import { formatearEstado, formatearFechaHoraDrawer } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoAsistenciaSocial } from '@/lib/utils/chipVariants';
import type { IncidenteDetalle } from '@/services/incidentesService';

export interface IncidenteVinculacionesSectionProps {
  detalle: IncidenteDetalle;
  readOnly?: boolean;
  puedeCrearEventoFibe?: boolean;
  puedeDerivarSocial?: boolean;
  onAbrirDerivarSocial?: () => void;
  onEventoAtpCambio?: (nuevoEventoAtpId: string | null) => void;
}

export const IncidenteVinculacionesSection: React.FC<IncidenteVinculacionesSectionProps> = ({
  detalle,
  readOnly = false,
  puedeCrearEventoFibe = false,
  puedeDerivarSocial = false,
  onAbrirDerivarSocial,
  onEventoAtpCambio,
}) => {
  const eventoSocial = detalle.eventoAsistenciaSocial ?? detalle.asistenciaSocial ?? null;
  const tieneEventoSocialActivo = Boolean(
    eventoSocial && eventoSocial.estado !== 'DESCARTADO'
  );

  return (
    <>
      <DetailSectionCard
        title="Asistencia Social (DGRD — FIBE)"
        icon={<HeartHandshake size={16} />}
      >
        {eventoSocial ? (
          <>
            <DetailKeyValueGrid
              items={[
                {
                  label: 'Código evento social',
                  value: <strong>{eventoSocial.codigo}</strong>,
                },
                {
                  label: 'Estado',
                  value: (
                    <Chip
                      variant={obtenerVarianteChipEstadoAsistenciaSocial(eventoSocial.estado)}
                      size="sm"
                    >
                      {formatearEstado(eventoSocial.estado)}
                    </Chip>
                  ),
                },
                {
                  label: 'Asistente social',
                  value: eventoSocial.asistenteSocialNombre || 'Sin asignar',
                },
                ...(eventoSocial.actualizadoEn
                  ? [
                      {
                        label: 'Última actualización',
                        value: formatearFechaHoraDrawer(eventoSocial.actualizadoEn),
                      },
                    ]
                  : []),
              ]}
            />
            {!readOnly && (
              <div>
                <Link
                  href={`/gestion/asistente-social?estado=${encodeURIComponent(
                    eventoSocial.estado || 'ASIGNADO'
                  )}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    color: 'var(--color-primary-teal, #2D5E6E)',
                    textDecoration: 'none',
                  }}
                >
                  <span>Ver en Panel Asistencia Social</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p
              style={{
                margin: 0,
                fontSize: '0.8125rem',
                color: 'var(--color-text-muted, #5F676E)',
              }}
            >
              {detalle.requiereAsistenciaSocial
                ? 'Se constató requerimiento de Ficha FIBE en terreno, aún sin evento de asistencia social creado.'
                : 'No hay evento de asistencia social (FIBE) vinculado a este incidente.'}
            </p>
            {!readOnly &&
              detalle.estado === 'RESUELTO' &&
              detalle.requiereAsistenciaSocial &&
              !tieneEventoSocialActivo &&
              puedeDerivarSocial &&
              onAbrirDerivarSocial && (
                <div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon={<HeartHandshake size={14} />}
                    onClick={onAbrirDerivarSocial}
                  >
                    Derivar a Asistencia Social
                  </Button>
                </div>
              )}
            {!readOnly &&
              detalle.estado !== 'RESUELTO' &&
              detalle.requiereAsistenciaSocial &&
              !tieneEventoSocialActivo &&
              puedeCrearEventoFibe && (
                <div>
                  <Button
                    href={`/gestion/asistente-social/nuevo?incidenteId=${detalle.id}`}
                    variant="secondary"
                    size="sm"
                    icon={<HeartHandshake size={14} />}
                  >
                    Crear Evento FIBE
                  </Button>
                </div>
              )}
          </div>
        )}
      </DetailSectionCard>

      <DetailSectionCard title="Evento ATP" icon={<Layers size={16} />}>
        <VinculoEventoAtpPanel
          tipoEntidad="INCIDENTE"
          entidadId={detalle.id}
          eventoAtpId={detalle.eventoAtpId}
          readOnly={readOnly}
          ocultarTitulo
          onCambio={onEventoAtpCambio}
        />
      </DetailSectionCard>
    </>
  );
};
