import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  AlertTriangle,
  Shield,
  HardHat,
  UserCheck,
  HeartHandshake,
  ShieldAlert,
  PackageCheck,
  Boxes,
} from 'lucide-react';
import type {
  IncidenteMapaProperties,
  RecursoTerrenoMapaProperties,
  TipoUnidadTerreno,
} from '@/types/mapa';
import { escapeHtml } from './mapaTelemetriaHelpers';
import { formatearEstado, formatearPrioridad } from '@/lib/utils/estadoUtils';
import { formatearTiempoRelativo } from '@/lib/utils/timeUtils';

interface PriorityVisualConfig {
  color: string;
  label: string;
  borderStyle: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const PRIORITY_VISUAL_MAP: Record<string, PriorityVisualConfig> = {
  CRITICA: {
    color: '#D32F2F',
    label: 'CRÍT',
    borderStyle: '2.5px double #FFFFFF',
    Icon: AlertTriangle,
  },
  ALTA: {
    color: '#E65100',
    label: 'ALTA',
    borderStyle: '2px solid #FFFFFF',
    Icon: AlertTriangle,
  },
  MEDIA: {
    color: '#1B6F7D',
    label: 'MED',
    borderStyle: '2px solid #FFFFFF',
    Icon: AlertTriangle,
  },
  BAJA: {
    color: '#5F676E',
    label: 'BAJA',
    borderStyle: '2px solid #FFFFFF',
    Icon: AlertTriangle,
  },
};

export function renderLucideSvg(
  IconComponent: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>,
  size: number,
  color: string,
  strokeWidth = 2.2
): string {
  return renderToStaticMarkup(
    React.createElement(IconComponent, { size, color, strokeWidth, 'aria-hidden': true } as Record<string, unknown>)
  );
}

/**
 * Genera el HTML del marcador de Incidente con iconografía Lucide SVG,
 * codificación redundante (color + ícono distinto + etiqueta de prioridad)
 * para accesibilidad de personas daltónicas.
 */
export function createIncidenteMapaIconHtml(props: {
  prioridad?: string | null;
  requiereAsistenciaSocial?: boolean;
  fibeDestacado?: boolean;
}): string {
  const norm = (props.prioridad || '').trim().toUpperCase();
  const cfg = PRIORITY_VISUAL_MAP[norm] ?? PRIORITY_VISUAL_MAP.MEDIA;
  const esFibe = Boolean(props.requiereAsistenciaSocial);
  const resaltarFibe = esFibe && Boolean(props.fibeDestacado);
  const bgColor = esFibe && resaltarFibe ? '#E65100' : cfg.color;
  const iconSvg = renderLucideSvg(
    esFibe ? HeartHandshake : cfg.Icon,
    15,
    '#FFFFFF'
  );

  const ringStyle = resaltarFibe
    ? 'box-shadow: 0 0 0 3px #E65100, 0 0 0 5px #FFF3E0, 0 3px 8px rgba(0,0,0,0.35);'
    : 'box-shadow: 0 2px 6px rgba(0,0,0,0.32);';

  const fibeBadge = esFibe
    ? `<span title="Requiere Ficha FIBE" style="position: absolute; top: -7px; right: -8px; background-color: #E65100; color: #FFFFFF; border: 1.5px solid #FFFFFF; font-size: 8px; font-weight: 800; padding: 0 3px; line-height: 12px; letter-spacing: 0.03em;">FIBE</span>`
    : '';

  const priorityTag = `<span style="margin-top: 1px; background-color: #24272B; color: #FFFFFF; font-size: 8px; font-weight: 800; padding: 0 3px; line-height: 11px; letter-spacing: 0.04em; border: 1px solid #FFFFFF;">${cfg.label}</span>`;

  return `
    <div
      data-testid="marcador-incidente-mapa"
      data-prioridad="${escapeHtml(norm || 'MEDIA')}"
      data-fibe="${esFibe ? 'true' : 'false'}"
      style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;"
    >
      <div
        style="position: relative; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; background-color: ${bgColor}; border: ${cfg.borderStyle}; ${ringStyle}"
      >
        ${iconSvg}
        ${fibeBadge}
      </div>
      ${priorityTag}
    </div>
  `;
}

/**
 * Genera el HTML del marcador romboidal Flat UI para Puntos Críticos Comunales,
 * con ícono Lucide ShieldAlert vertical y codificación por prioridad.
 */
export function createPuntoCriticoMapaIconHtml(prioridad?: string | null): string {
  const norm = (prioridad || '').trim().toUpperCase();
  const color =
    norm === 'CRITICA'
      ? '#D32F2F'
      : norm === 'ALTA'
        ? '#E65100'
        : norm === 'MEDIA'
          ? '#1B6F7D'
          : norm === 'BAJA'
            ? '#2E7D32'
            : '#5F676E';
  const iconSvg = renderLucideSvg(ShieldAlert, 13, '#FFFFFF', 2.2);

  return `
    <div
      data-testid="marcador-punto-critico-mapa"
      data-prioridad="${escapeHtml(norm || 'SIN_PRIORIDAD')}"
      style="width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer;"
    >
      <div
        style="width: 24px; height: 24px; border-radius: 0px; transform: rotate(45deg); background-color: ${color}; border: 2px solid #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.32); display: flex; align-items: center; justify-content: center;"
      >
        <span style="transform: rotate(-45deg); display: flex; align-items: center; justify-content: center;">
          ${iconSvg}
        </span>
      </div>
    </div>
  `;
}

/**
 * Genera el HTML del marcador cuadrado Flat UI para Recursos Logísticos,
 * con ícono Lucide Boxes y color por estado operativo.
 */
export function createRecursoMapaIconHtml(estado?: string | null): string {
  const norm = (estado || '').trim().toUpperCase();
  const color =
    norm === 'BAJO_STOCK'
      ? '#E65100'
      : norm === 'EN_MANTENCION'
        ? '#5F676E'
        : '#2E7D6B';
  const outlineColor =
    norm === 'BAJO_STOCK'
      ? '#E65100'
      : norm === 'EN_MANTENCION'
        ? '#3B3F45'
        : '#14505A';
  const iconSvg = renderLucideSvg(Boxes, 15, '#FFFFFF');

  return `
    <div
      data-testid="marcador-recurso-mapa"
      data-estado="${escapeHtml(norm || 'DISPONIBLE')}"
      style="width: 30px; height: 30px; border-radius: 0px; background-color: ${color}; border: 2px solid #FFFFFF; outline: 2px solid ${outlineColor}; box-shadow: 0 2px 6px rgba(0,0,0,0.28); display: flex; align-items: center; justify-content: center; cursor: pointer;"
    >
      ${iconSvg}
    </div>
  `;
}

/**
 * Genera el HTML del marcador de Unidad en Terreno (Patrulla, Cuadrilla, Asistente Social)
 * con forma e ícono Lucide SVG diferenciados para accesibilidad daltónica.
 * Si ubicacionReciente es false (> 30 min), atenúa el marcador con borde discontinuo sin ocultarlo.
 */
export function createUnidadTerrenoIconHtml(
  unidad: Pick<
    RecursoTerrenoMapaProperties,
    'id' | 'tipoUnidad' | 'ubicacionReciente' | 'nombre'
  >,
  seleccionada = false
): string {
  const esPatrulla = unidad.tipoUnidad === 'PATRULLA';
  const esAsistente = unidad.tipoUnidad === 'ASISTENTE_SOCIAL';

  const fillColor = esPatrulla
    ? '#14505A' // --color-primary-teal-dark
    : esAsistente
    ? '#1B6F7D' // --color-primary-teal
    : '#3B3F45'; // --color-charcoal

  const accentColor = esPatrulla
    ? '#4FAE9B' // --color-accent-mint
    : esAsistente
    ? '#A9CBA4' // --color-sage
    : '#E65100'; // --color-warning

  const Icon = esPatrulla ? Shield : esAsistente ? UserCheck : HardHat;
  const iconSvg = renderLucideSvg(Icon, 16, '#FFFFFF');

  const opacity = unidad.ubicacionReciente ? '1' : '0.58';
  const borderStyle = unidad.ubicacionReciente ? 'solid' : 'dashed';
  const ringSelection = seleccionada
    ? `box-shadow: 0 0 0 3px ${accentColor}, 0 2px 8px rgba(0,0,0,0.35);`
    : 'box-shadow: 0 2px 6px rgba(0,0,0,0.28);';

  return `
    <div
      data-testid="marcador-unidad-${escapeHtml(unidad.tipoUnidad)}-${escapeHtml(unidad.id)}"
      data-tipo-unidad="${escapeHtml(unidad.tipoUnidad)}"
      data-ubicacion-reciente="${unidad.ubicacionReciente ? 'true' : 'false'}"
      style="position: relative; width: 32px; height: 32px; border-radius: 0px; background-color: ${fillColor}; border: 2px ${borderStyle} #FFFFFF; outline: 2px solid ${accentColor}; display: flex; align-items: center; justify-content: center; opacity: ${opacity}; ${ringSelection} cursor: pointer;"
    >
      ${iconSvg}
    </div>
  `;
}

export function createPrevencionLucideIconHtml(): string {
  const iconSvg = renderLucideSvg(ShieldAlert, 16, '#FFFFFF');
  return `
    <div style="width: 30px; height: 30px; background-color: #D97706; border: 2px solid #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.28); display: flex; align-items: center; justify-content: center; cursor: pointer;">
      ${iconSvg}
    </div>
  `;
}

export function createRecuperacionLucideIconHtml(): string {
  const iconSvg = renderLucideSvg(PackageCheck, 16, '#FFFFFF');
  return `
    <div style="width: 30px; height: 30px; background-color: #0D9488; border: 2px solid #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.28); display: flex; align-items: center; justify-content: center; cursor: pointer;">
      ${iconSvg}
    </div>
  `;
}

export function obtenerEtiquetaTipoUnidadTerreno(tipo: TipoUnidadTerreno): string {
  switch (tipo) {
    case 'PATRULLA':
      return 'Patrulla Verificadora';
    case 'CUADRILLA':
      return 'Cuadrilla Operativa';
    case 'ASISTENTE_SOCIAL':
      return 'Asistente Social';
  }
}

export function createIncidenteMapaPopupHtml(
  inc: IncidenteMapaProperties,
  puedeAsignar = true
): string {
  const cfg = PRIORITY_VISUAL_MAP[inc.prioridad] ?? PRIORITY_VISUAL_MAP.MEDIA;
  const badgeFibe = inc.requiereAsistenciaSocial
    ? `<span style="background-color: #FFF3E0; color: #E65100; border: 1px solid #FFCC80; padding: 1px 6px; font-size: 11px; font-weight: 700;">Requiere Ficha FIBE</span>`
    : '';

  const pendienteConfirmacion = inc.estado === 'DERIVADO_CUADRANTE' && Boolean(inc.misionActivaId);
  const chipConfirmacionPendiente = pendienteConfirmacion
    ? `<span style="background-color: #FFF3E0; color: #E65100; border: 1px solid #FFCC80; padding: 1px 6px; font-size: 11px; font-weight: 700;">Confirmación pendiente</span>`
    : '';

  const btnAsignar =
    puedeAsignar && inc.estado === 'DERIVADO_CUADRANTE' && !inc.misionActivaId
      ? `<button type="button" data-action="asignar-patrulla" data-incidente-id="${escapeHtml(inc.id)}" style="background-color: #4FAE9B; color: #FFFFFF; border: none; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; border-radius: 0;">Asignar patrulla</button>`
      : '';

  return `
    <div style="min-width: 230px; font-family: inherit; font-size: 12px; color: #2B2B2B;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 6px;">
        <strong style="color: ${cfg.color}; font-size: 13px;">${escapeHtml(inc.codigo)}</strong>
        <span style="background-color: #ECEFF3; color: #3B3F45; padding: 1px 6px; font-size: 11px; font-weight: 700;">${escapeHtml(formatearPrioridad(inc.prioridad))}</span>
      </div>
      <div style="font-weight: 700; margin-bottom: 3px;">${escapeHtml(inc.tipoAfectacion)}</div>
      <div style="color: #5F676E; margin-bottom: 4px;">${escapeHtml(inc.direccionTexto)}</div>
      <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px;">
        <span style="background-color: #E0F2F1; color: #14505A; padding: 1px 6px; font-size: 11px; font-weight: 600;">${escapeHtml(formatearEstado(inc.estado))}</span>
        ${chipConfirmacionPendiente}
        ${badgeFibe}
      </div>
      <div style="display: flex; gap: 6px; flex-wrap: wrap;">
        <button type="button" data-action="ver-detalle" data-incidente-id="${escapeHtml(inc.id)}" style="background-color: #1B6F7D; color: #FFFFFF; border: none; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; border-radius: 0;">Ver detalle</button>
        ${btnAsignar}
      </div>
    </div>
  `;
}

export function createRecursoTerrenoPopupHtml(
  unidad: RecursoTerrenoMapaProperties,
  ahoraMs: number = Date.now()
): string {
  const tipoLabel = obtenerEtiquetaTipoUnidadTerreno(unidad.tipoUnidad);
  const tiempoRel = unidad.ultimaActualizacionUbicacion
    ? formatearTiempoRelativo(unidad.ultimaActualizacionUbicacion, ahoraMs)
    : 'Sin registro reciente';
  const vigenciaBadge = unidad.ubicacionReciente
    ? `<span style="background-color: #E8F5E9; color: #2E7D32; border: 1px solid #A5D6A7; padding: 1px 6px; font-size: 11px; font-weight: 700;">Señal reciente</span>`
    : `<span style="background-color: #FFF3E0; color: #E65100; border: 1px solid #FFCC80; padding: 1px 6px; font-size: 11px; font-weight: 700;">Señal &gt; 30 min</span>`;

  return `
    <div style="min-width: 225px; font-family: inherit; font-size: 12px; color: #2B2B2B;">
      <div style="font-size: 11px; font-weight: 700; color: #14505A; margin-bottom: 2px;">${escapeHtml(tipoLabel)}</div>
      <div style="font-weight: 700; font-size: 13px; margin-bottom: 4px;">${escapeHtml(unidad.nombre)}</div>
      <div style="color: #5F676E; margin-bottom: 4px;">Estado: <strong>${escapeHtml(formatearEstado(unidad.estado))}</strong></div>
      ${unidad.cuadranteNombre ? `<div style="color: #5F676E; margin-bottom: 4px;">Cuadrante: ${escapeHtml(unidad.cuadranteNombre)}</div>` : ''}
      <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 8px; flex-wrap: wrap;">
        ${vigenciaBadge}
        <span style="color: #5F676E; font-size: 11px;">${escapeHtml(tiempoRel)}</span>
      </div>
      <button type="button" data-action="ver-unidad" data-unidad-id="${escapeHtml(unidad.id)}" data-tipo-unidad="${escapeHtml(unidad.tipoUnidad)}" style="background-color: #14505A; color: #FFFFFF; border: none; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; border-radius: 0;">Ver detalle de unidad</button>
    </div>
  `;
}
