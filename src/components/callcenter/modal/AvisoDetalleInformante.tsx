import React from 'react';
import { Phone, User } from 'lucide-react';
import { ModalKeyValueGrid, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import type { AvisoItem } from '@/types/avisos';
import { formatearFuenteOrigen } from '@/lib/utils/estadoUtils';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';

interface DatosInformante {
  nombre?: string;
  telefono?: string;
  rut?: string;
  direccionAproximada?: string;
}

interface AvisoDetalleInformanteProps {
  aviso: AvisoItem;
  datosInf: DatosInformante;
}

export default function AvisoDetalleInformante({ aviso, datosInf }: AvisoDetalleInformanteProps) {
  return (
    <ModalSectionCard
      title="Datos del Informante y Contacto"
      icon={<User size={16} aria-hidden="true" />}
      accent="teal"
      actions={
        datosInf.telefono ? (
          <a
            href={`tel:${normalizarTelefonoParaEnvio(datosInf.telefono)}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: 'var(--color-charcoal, #3B3C43)',
              color: '#FFFFFF',
              padding: '0.35rem 0.75rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <Phone size={13} aria-hidden="true" />
            <span>Iniciar Llamada al Informante</span>
          </a>
        ) : undefined
      }
    >
      <ModalKeyValueGrid
        columns={1}
        items={[
          {
            label: 'Nombre',
            value: <strong>{datosInf.nombre || 'No registrado'}</strong>,
          },
          {
            label: 'Teléfono',
            value: datosInf.telefono ? (
              <a
                href={`tel:${normalizarTelefonoParaEnvio(datosInf.telefono)}`}
                style={{
                  color: 'var(--color-primary-teal, #2D5E6E)',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <Phone size={14} aria-hidden="true" />
                <span>{formatearTelefonoVisual(datosInf.telefono)}</span>
              </a>
            ) : (
              'Sin teléfono'
            ),
          },
          {
            label: 'RUT',
            value: datosInf.rut ? formatearRutVisual(datosInf.rut) : 'No proporcionado',
          },
          {
            label: 'Dirección Ref.',
            value: datosInf.direccionAproximada || 'No especificada',
          },
          {
            label: 'Canal Ingreso',
            value: formatearFuenteOrigen(aviso.origenReporte),
          },
        ]}
      />

      <ModalSummaryBox title="Descripción original recibida">
        {aviso.descripcion}
      </ModalSummaryBox>
    </ModalSectionCard>
  );
}
