'use client';

import React, { useState } from 'react';
import {
  MapPin,
  ShieldAlert,
  Building2,
  Calendar,
  Copy,
  Check,
  Map as MapIcon,
  ChevronUp,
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
import PointPreviewMap from '@/components/maps/PointPreviewMap';
import { useDestinoMapaInterno } from '@/hooks/useDestinoMapaInterno';

interface PuntoCriticoDetalleModalProps {
  punto: PuntoCriticoItem | null;
  onCerrar: () => void;
  onEditar?: (punto: PuntoCriticoItem) => void;
  onEliminar?: (punto: PuntoCriticoItem) => void;
  puedeEliminar?: boolean;
  mostrarMapaInicial?: boolean;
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
  mostrarMapaInicial = false,
}: PuntoCriticoDetalleModalProps) {
  const [copiado, setCopiado] = useState(false);
  const { etiquetaDestino, construirUrl } = useDestinoMapaInterno('integral');
  const [mapaLocalOverride, setMapaLocalOverride] = useState<{
    clave: string;
    abierto: boolean;
  } | null>(null);

  if (!punto) return null;

  const clavePunto = `${punto.id}:${mostrarMapaInicial ? '1' : '0'}`;
  const mostrarMapaLocal =
    mapaLocalOverride?.clave === clavePunto ? mapaLocalOverride.abierto : mostrarMapaInicial;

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

  const urlMapa = construirUrl({
    latitud: punto.latitud,
    longitud: punto.longitud,
    etiqueta: `${punto.codigo} — ${punto.nombre}`,
  });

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
      {urlMapa && etiquetaDestino ? (
        <Button
          type="button"
          variant="outline"
          size="md"
          href={urlMapa}
          icon={<MapIcon size={14} aria-hidden="true" />}
        >
          Ver en {etiquetaDestino}
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="md"
          data-testid="btn-toggle-mini-mapa-punto-critico"
          aria-expanded={mostrarMapaLocal}
          onClick={() =>
            setMapaLocalOverride({
              clave: clavePunto,
              abierto: !mostrarMapaLocal,
            })
          }
          icon={
            mostrarMapaLocal ? (
              <ChevronUp size={14} aria-hidden="true" />
            ) : (
              <MapIcon size={14} aria-hidden="true" />
            )
          }
        >
          {mostrarMapaLocal ? 'Ocultar mapa' : 'Ver mapa'}
        </Button>
      )}
    </ModalFooterActions>
  );

  return (
    <Modal
      isOpen={Boolean(punto)}
      icon={<ShieldAlert size={20} />}
      eyebrow={punto.codigo || undefined}
      title="Ficha Detallada de Punto Crítico"
      subtitle={punto.nombre}
      bodySurface="light"
      headerBadges={
        <>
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
      size="lg"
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
        title="Coordenadas Geográficas"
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
        {!urlMapa && mostrarMapaLocal && (
          <div data-testid="contenedor-mini-mapa-punto-critico" style={{ marginTop: '12px' }}>
            <PointPreviewMap
              latitud={punto.latitud}
              longitud={punto.longitud}
              titulo={`${punto.codigo} — ${punto.nombre}`}
              direccion={punto.cuadrante?.nombre || 'Central Comunal'}
              prioridad={punto.prioridad}
              height="220px"
              minHeight="220px"
              compactOverlay
              testId="punto-critico-mini-mapa"
            />
          </div>
        )}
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
