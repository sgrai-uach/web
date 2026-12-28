'use client';

import React, { useState } from 'react';
import {
  MapPin,
  ShieldAlert,
  Building2,
  Calendar,
  Copy,
  Check,
  ExternalLink,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { PuntoCriticoItem, PrioridadPuntoCritico } from '@/types/puntoCritico';
import {
  Modal,
  ModalSectionCard,
  ModalSummaryBox,
  ModalKeyValueGrid,
  ModalFooterActions,
} from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip, { type ChipVariant } from '@/components/ui/Chip';

interface PuntoCriticoDetalleModalProps {
  punto: PuntoCriticoItem | null;
  onCerrar: () => void;
  onEditar?: (punto: PuntoCriticoItem) => void;
  onEliminar?: (punto: PuntoCriticoItem) => void;
  puedeEliminar?: boolean;
}

const PRIORIDAD_LABEL: Record<PrioridadPuntoCritico, string> = {
  CRITICA: 'Crítica',
  ALTA: 'Alta',
  MEDIA: 'Media',
  BAJA: 'Baja',
};

const PRIORIDAD_CHIP_VARIANT: Record<PrioridadPuntoCritico, ChipVariant> = {
  CRITICA: 'danger',
  ALTA: 'warning',
  MEDIA: 'warning',
  BAJA: 'success',
};

export default function PuntoCriticoDetalleModal({
  punto,
  onCerrar,
  onEditar,
  onEliminar,
  puedeEliminar = true,
}: PuntoCriticoDetalleModalProps) {
  const [copiado, setCopiado] = useState(false);

  if (!punto) return null;

  const prioridadLabel = PRIORIDAD_LABEL[punto.prioridad] || 'Media';
  const prioridadVariant = PRIORIDAD_CHIP_VARIANT[punto.prioridad] || 'warning';

  const handleCopiarCoordenadas = async () => {
    const texto = `${punto.latitud}, ${punto.longitud}`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  const formatearFecha = (fechaIso: string) => {
    try {
      return new Intl.DateTimeFormat('es-CL', {
        dateStyle: 'long',
        timeStyle: 'short',
        hour12: false,
        hourCycle: 'h23',
      }).format(new Date(fechaIso));
    } catch {
      return fechaIso;
    }
  };

  const urlMapa = `https://www.openstreetmap.org/?mlat=${punto.latitud}&mlon=${punto.longitud}#map=16/${punto.latitud}/${punto.longitud}`;

  const footerActions = (
    <ModalFooterActions>
      {onEditar && (
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => {
            onCerrar();
            onEditar(punto);
          }}
          icon={<Pencil size={14} aria-hidden="true" />}
        >
          Editar Punto Crítico
        </Button>
      )}
      {punto.activo && onEliminar && (
        <Button
          type="button"
          variant="destructive"
          size="md"
          onClick={() => {
            onCerrar();
            onEliminar(punto);
          }}
          disabled={!puedeEliminar}
          icon={<Trash2 size={14} aria-hidden="true" />}
        >
          Eliminar
        </Button>
      )}
      <Button
        type="button"
        variant="outline"
        size="md"
        href={urlMapa}
        target="_blank"
        rel="noopener noreferrer"
        icon={<ExternalLink size={14} aria-hidden="true" />}
      >
        Ver en Mapa
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="md"
        onClick={onCerrar}
      >
        Cerrar Ficha
      </Button>
    </ModalFooterActions>
  );

  return (
    <Modal
      isOpen={Boolean(punto)}
      icon={<ShieldAlert size={20} />}
      title="Ficha Detallada de Punto Crítico"
      subtitle={punto.nombre}
      bodySurface="light"
      headerBadges={
        <>
          <Chip variant="inverse" size="sm">
            {punto.codigo}
          </Chip>
          <Chip variant={prioridadVariant} size="sm">
            Prioridad {prioridadLabel}
          </Chip>
          <Chip variant={punto.activo ? 'success' : 'neutral'} size="sm" dot>
            {punto.estadoTexto}
          </Chip>
        </>
      }
      onClose={onCerrar}
      footerActions={footerActions}
      maxWidth="680px"
    >
      {punto.descripcion && (
        <ModalSummaryBox title="Descripción de Vulnerabilidad">
          {punto.descripcion}
        </ModalSummaryBox>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
        }}
      >
        <ModalSectionCard
          title="Amenaza y Riesgo"
          icon={<ShieldAlert size={16} aria-hidden="true" />}
          accent="teal"
        >
          <ModalKeyValueGrid
            columns={1}
            items={[
              {
                label: 'Tipo de Riesgo',
                value: punto.tipoRiesgo || 'No especificado',
              },
              {
                label: 'Nivel de Prioridad',
                value: prioridadLabel,
              },
            ]}
          />
        </ModalSectionCard>

        <ModalSectionCard
          title="Jurisdicción Municipal"
          icon={<Building2 size={16} aria-hidden="true" />}
          accent="teal"
        >
          <ModalKeyValueGrid
            columns={1}
            items={[
              {
                label: 'Cuadrante',
                value: punto.cuadrante?.nombre || 'Central Comunal',
              },
            ]}
          />
        </ModalSectionCard>
      </div>

      <ModalSectionCard
        title="Coordenadas Geográficas (PostGIS WGS 84)"
        icon={<MapPin size={16} aria-hidden="true" />}
        accent="teal"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopiarCoordenadas}
            icon={copiado ? <Check size={14} /> : <Copy size={14} />}
          >
            {copiado ? 'Coordenadas Copiadas' : 'Copiar Coordenadas'}
          </Button>
        }
      >
        <ModalKeyValueGrid
          columns={2}
          items={[
            {
              label: 'Latitud',
              value: (
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary-teal-dark, #1F4552)' }}>
                  {punto.latitud}
                </span>
              ),
            },
            {
              label: 'Longitud',
              value: (
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary-teal-dark, #1F4552)' }}>
                  {punto.longitud}
                </span>
              ),
            },
          ]}
        />
      </ModalSectionCard>

      {punto.creadoEn && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            color: 'var(--color-text-muted, #5F676E)',
            paddingTop: '4px',
          }}
        >
          <Calendar size={13} aria-hidden="true" />
          <span>Fecha de registro en catastro: {formatearFecha(punto.creadoEn)}</span>
        </div>
      )}
    </Modal>
  );
}
