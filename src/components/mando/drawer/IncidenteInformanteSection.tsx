'use client';

import React from 'react';
import { Phone, UserRound } from 'lucide-react';
import type { IncidenteDetalle } from '@/services/incidentesService';
import {
  DetailSectionCard,
  DetailKeyValueGrid,
  type DetailKeyValueItem,
} from '@/components/common/drawer';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';

interface IncidenteInformanteSectionProps {
  detalle: IncidenteDetalle;
  titulo?: string;
  mostrarRut?: boolean;
  collapsible?: boolean;
  defaultOpen?: boolean;
  testId?: string;
}

export const IncidenteInformanteSection: React.FC<IncidenteInformanteSectionProps> = ({
  detalle,
  titulo = 'Informante y Operador',
  mostrarRut = false,
  collapsible = false,
  defaultOpen = true,
  testId,
}) => {
  const telefonoRaw = detalle.informante?.telefono;
  const telefonoEnmascarado = Boolean(telefonoRaw && telefonoRaw.includes('*'));
  const telefonoFormateado = telefonoRaw ? formatearTelefonoVisual(telefonoRaw) : 'No registrado';
  const telefonoHref =
    telefonoRaw && !telefonoEnmascarado ? normalizarTelefonoParaEnvio(telefonoRaw) : '';

  const items: DetailKeyValueItem[] = [
    {
      label: 'Nombre Informante',
      value: detalle.informante?.nombre || 'Anónimo',
    },
  ];

  if (mostrarRut || detalle.informante?.rut) {
    items.push({
      label: 'RUT Informante',
      value: detalle.informante?.rut
        ? formatearRutVisual(detalle.informante.rut)
        : 'No registrado',
    });
  }

  items.push(
    {
      label: 'Teléfono Contacto',
      value: telefonoHref ? (
        <a
          href={`tel:${telefonoHref}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            color: 'var(--color-primary-teal, #2D5E6E)',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          <Phone size={12} aria-hidden="true" />
          <span>{telefonoFormateado}</span>
        </a>
      ) : (
        telefonoFormateado
      ),
    },
    {
      label: 'Registrado Por',
      value: detalle.creadoPor?.nombre || 'Sistema Automatizado',
    },
    {
      label: 'Encargado Asignado',
      value: detalle.encargado?.nombre || 'Sin encargado designado',
    }
  );

  return (
    <DetailSectionCard
      title={titulo}
      icon={<UserRound size={16} />}
      collapsible={collapsible}
      defaultOpen={defaultOpen}
      testId={testId}
    >
      <DetailKeyValueGrid items={items} />
    </DetailSectionCard>
  );
};
