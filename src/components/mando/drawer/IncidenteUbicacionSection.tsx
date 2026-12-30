'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, Map as MapIcon, ChevronUp } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { IncidenteDetalle } from '@/services/incidentesService';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import { DetailSectionCard, DetailKeyValueGrid } from '@/components/common/drawer';

const DynamicIncidenteMiniMapa = dynamic(() => import('./IncidenteMiniMapa'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: '220px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-bg-light, #ECEFF3)',
        color: 'var(--color-text-muted, #5F676E)',
        fontSize: '0.82rem',
        border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
        borderRadius: 'var(--radius-none, 0px)',
      }}
    >
      Cargando mapa de ubicación...
    </div>
  ),
});

interface IncidenteUbicacionSectionProps {
  detalle: IncidenteDetalle;
  mapaAbiertoPorDefecto?: boolean;
  titulo?: string;
  testId?: string;
  mapContainerTestId?: string;
}

export const IncidenteUbicacionSection: React.FC<IncidenteUbicacionSectionProps> = ({
  detalle,
  mapaAbiertoPorDefecto = true,
  titulo = 'Ubicación Territorial',
  testId,
  mapContainerTestId = 'contenedor-mini-mapa-incidente',
}) => {
  const [mapaDesplegado, setMapaDesplegado] = useState<boolean>(mapaAbiertoPorDefecto);

  const nombreCuadrante = detalle.cuadrante
    ? obtenerNombreCuadrante(detalle.cuadrante.nombre || detalle.cuadrante.id, 'No asignado')
    : 'No asignado';

  const tieneCoordenadasValidas =
    typeof detalle.latitud === 'number' &&
    typeof detalle.longitud === 'number' &&
    Number.isFinite(detalle.latitud) &&
    Number.isFinite(detalle.longitud);

  return (
    <DetailSectionCard
      title={titulo}
      icon={<MapPin size={16} />}
      testId={testId}
      actions={
        tieneCoordenadasValidas ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="btn-toggle-mapa-ubicacion"
            onClick={() => setMapaDesplegado((prev) => !prev)}
            aria-expanded={mapaDesplegado}
            aria-label={
              mapaDesplegado
                ? 'Ocultar mapa de ubicación territorial'
                : 'Desplegar mapa de ubicación territorial'
            }
          >
            {mapaDesplegado ? (
              <>
                <ChevronUp size={14} style={{ marginRight: '4px' }} aria-hidden="true" />
                <span>Ocultar mapa</span>
              </>
            ) : (
              <>
                <MapIcon size={14} style={{ marginRight: '4px' }} aria-hidden="true" />
                <span>Ver en mapa</span>
              </>
            )}
          </Button>
        ) : undefined
      }
    >
      <DetailKeyValueGrid
        items={[
          {
            label: 'Dirección / Referencia',
            fullWidth: true,
            value: detalle.direccion || 'No especificada',
          },
          {
            label: 'Cuadrante Asignado',
            value: detalle.cuadrante?.descripcion
              ? `${nombreCuadrante} — ${detalle.cuadrante.descripcion}`
              : nombreCuadrante,
          },
          {
            label: 'Coordenadas GPS',
            value: tieneCoordenadasValidas
              ? `${detalle.latitud.toFixed(4)}, ${detalle.longitud.toFixed(4)}`
              : 'Sin coordenadas registradas',
          },
        ]}
      />

      {mapaDesplegado && tieneCoordenadasValidas && (
        <div data-testid={mapContainerTestId}>
          <DynamicIncidenteMiniMapa
            latitud={detalle.latitud}
            longitud={detalle.longitud}
            direccion={detalle.direccion}
            codigo={detalle.codigo}
            prioridad={detalle.prioridad}
          />
        </div>
      )}
    </DetailSectionCard>
  );
};
