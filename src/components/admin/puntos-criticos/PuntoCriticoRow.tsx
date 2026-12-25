'use client';

import React, { useState } from 'react';
import { Copy, Check, ExternalLink, MapPin, AlertCircle, Pencil, Trash2 } from 'lucide-react';
import type { PuntoCriticoItem, PrioridadPuntoCritico } from '@/types/puntoCritico';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';

interface PuntoCriticoRowProps {
  punto: PuntoCriticoItem;
  indice: number;
  onSeleccionar?: (punto: PuntoCriticoItem) => void;
  onEditar?: (punto: PuntoCriticoItem) => void;
  onEliminar?: (punto: PuntoCriticoItem) => void;
  puedeEliminar?: boolean;
}

const PRIORIDAD_LABELS: Record<PrioridadPuntoCritico, string> = {
  CRITICA: 'Crítica',
  ALTA: 'Alta',
  MEDIA: 'Media',
  BAJA: 'Baja',
};

export default function PuntoCriticoRow({
  punto,
  indice,
  onSeleccionar,
  onEditar,
  onEliminar,
  puedeEliminar = true,
}: PuntoCriticoRowProps) {
  void indice;
  const [copiado, setCopiado] = useState(false);

  const prioridadLabel = PRIORIDAD_LABELS[punto.prioridad] || 'Media';

  const handleCopiarCoordenadas = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const texto = `${punto.latitud}, ${punto.longitud}`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Fallback silencioso si el navegador restringe portapapeles
    }
  };

  const urlMapa = `https://www.openstreetmap.org/?mlat=${punto.latitud}&mlon=${punto.longitud}#map=16/${punto.latitud}/${punto.longitud}`;

  return (
    <tr
      onClick={() => onSeleccionar?.(punto)}
      className={tableStyles.rowInteractive}
    >
      {/* Identificador / Nombre / Sector */}
      <td>
        <div className={tableStyles.cellStack}>
          <span className={tableStyles.cellCode}>
            {punto.codigo}
          </span>
          <span className={tableStyles.cellPrimary} style={{ fontSize: '14px' }}>
            {punto.nombre}
          </span>
          {punto.descripcion && (
            <span
              className={tableStyles.cellSecondary}
              style={{
                maxWidth: '340px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={punto.descripcion}
            >
              {punto.descripcion}
            </span>
          )}
        </div>
      </td>

      {/* Tipo de Riesgo */}
      <td>
        {punto.tipoRiesgo ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: 'var(--color-charcoal, #3B3C43)',
              fontWeight: 500,
            }}
          >
            <AlertCircle size={14} style={{ color: 'var(--color-primary-teal, #2D5E6E)', flexShrink: 0 }} aria-hidden="true" />
            <span>{punto.tipoRiesgo}</span>
          </span>
        ) : (
          <span className={tableStyles.cellEmpty}>-</span>
        )}
      </td>

      {/* Prioridad / Gravedad */}
      <td>
        <Chip variant={obtenerVarianteChipPrioridad(punto.prioridad)} size="md">
          {prioridadLabel}
        </Chip>
      </td>

      {/* Coordenadas Geográficas y Enlace a Mapa */}
      <td>
        <div className={tableStyles.cellStack}>
          <div className={tableStyles.cellMetaRow}>
            <MapPin size={13} style={{ color: 'var(--color-primary-teal, #2D5E6E)', flexShrink: 0 }} aria-hidden="true" />
            <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>
              {punto.latitud.toFixed(4)}, {punto.longitud.toFixed(4)}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
            <button
              type="button"
              onClick={handleCopiarCoordenadas}
              title="Copiar coordenadas al portapapeles"
              style={{
                background: 'none',
                border: 'none',
                padding: '2px 4px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                color: copiado ? 'var(--color-success, #2E7D32)' : 'var(--color-primary-teal, #2D5E6E)',
                fontWeight: 600,
              }}
            >
              {copiado ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
              <span>{copiado ? 'Copiado' : 'Copiar'}</span>
            </button>

            <span style={{ color: '#D5DCE4', fontSize: '12px' }}>|</span>

            <a
              href={urlMapa}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="Ver en OpenStreetMap"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                color: 'var(--color-primary-teal, #2D5E6E)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              <span>Mapa</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          </div>
        </div>
      </td>

      {/* Cuadrante Asociada */}
      <td>
        <TableCuadranteTag
          nombre={punto.cuadrante?.nombre || 'Central Comunal'}
          esComunal={!punto.cuadrante?.nombre}
        />
      </td>

      {/* Estado Actual */}
      <td>
        <Chip variant={punto.activo ? 'success' : 'neutral'} size="md" dot>
          {punto.estadoTexto}
        </Chip>
      </td>

      {/* Acciones de Edición y Desactivación (HU-55 / HU-56) */}
      <td className={tableStyles.actionsCell}>
        <div className={tableStyles.actionsGroup}>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEditar?.(punto);
            }}
            icon={<Pencil size={14} aria-hidden="true" />}
            title={`Editar características de ${punto.codigo}`}
            aria-label={`Editar ${punto.codigo}`}
          >
            Editar
          </Button>

          {punto.activo ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEliminar?.(punto);
              }}
              disabled={!puedeEliminar}
              title={puedeEliminar ? 'Eliminar punto crítico' : 'Sin permisos para eliminar'}
              icon={<Trash2 size={14} aria-hidden="true" />}
              aria-label={`Eliminar punto crítico ${punto.codigo}`}
            >
              Eliminar
            </Button>
          ) : (
            <span
              style={{
                fontSize: '12px',
                color: 'var(--color-text-muted, #5F676E)',
                fontStyle: 'italic',
              }}
            >
              Inactivo
            </span>
          )}
        </div>
      </td>
    </tr>
  );
}
