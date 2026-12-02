import { formatearTiempoRelativo } from '@/lib/utils/timeUtils';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import {
  construirClaveUnidadTelemetria,
  type PosicionUnidadActivaDTO,
  type TipoUnidadTelemetria,
  type UnidadTelemetriaEnriquecida,
} from '@/types/telemetria';
import styles from './MapaOperativoMando.module.css';

/**
 * Escapa entidades HTML para prevenir XSS dentro de popups Leaflet.
 */
export function escapeHtml(str?: string | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function esRumboValido(rumbo?: number | null): rumbo is number {
  return typeof rumbo === 'number' && Number.isFinite(rumbo) && rumbo >= 0 && rumbo <= 360;
}

export function normalizarRumbo(rumbo: number): number {
  const mod = ((rumbo % 360) + 360) % 360;
  return Math.round(mod);
}

const PUNTOS_CARDINALES = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'] as const;

export function formatearRumbo(rumbo?: number | null): string | null {
  if (!esRumboValido(rumbo)) return null;
  const grados = normalizarRumbo(rumbo);
  const idx = Math.round((grados % 360) / 45) % 8;
  return `${grados}° (${PUNTOS_CARDINALES[idx]})`;
}

export function convertirVelocidadKmh(velocidadMs?: number | null): number | null {
  if (typeof velocidadMs !== 'number' || !Number.isFinite(velocidadMs) || velocidadMs < 0) {
    return null;
  }
  return Math.round(velocidadMs * 3.6 * 10) / 10;
}

export function formatearPrecisionMetros(precision?: number | null): string | null {
  if (typeof precision !== 'number' || !Number.isFinite(precision) || precision < 0) {
    return null;
  }
  return `±${Math.round(precision)} m`;
}

export function obtenerEtiquetaTipoUnidad(tipoUnidad: TipoUnidadTelemetria): string {
  return tipoUnidad === 'PATRULLA' ? 'Patrulla Verificadora' : 'Cuadrilla Operativa';
}

/**
 * Cruza las posiciones GPS recibidas con los metadatos enriquecidos del backend (H49)
 * o con los catálogos cargados de patrullas y cuadrillas (H70).
 */
export function enriquecerUnidadesTelemetria(
  posiciones: PosicionUnidadActivaDTO[],
  patrullas: PatrullaVerificadoraDTO[] = [],
  cuadrillas: CuadrillaItem[] = []
): UnidadTelemetriaEnriquecida[] {
  const patrullasById = new Map<string, PatrullaVerificadoraDTO>();
  for (const p of patrullas) {
    if (p?.id) patrullasById.set(p.id, p);
  }

  const cuadrillasById = new Map<string, CuadrillaItem>();
  for (const c of cuadrillas) {
    if (c?.id) cuadrillasById.set(c.id, c);
  }

  return posiciones.map((pos) => {
    const clave = construirClaveUnidadTelemetria(pos.tipoUnidad, pos.unidadId);
    const idCorto = pos.unidadId.slice(0, 6).toUpperCase();
    const senalActiva = pos.senalActiva !== false;

    if (pos.tipoUnidad === 'PATRULLA') {
      const patrulla = patrullasById.get(pos.unidadId);
      return {
        ...pos,
        clave,
        senalActiva,
        nombreUnidad:
          patrulla?.nombre || pos.nombre || patrulla?.codigo || pos.codigo || `Patrulla #${idCorto}`,
        codigoUnidad: patrulla?.codigo ?? pos.codigo ?? null,
        delegacionNombre: patrulla?.delegacion?.nombre ?? pos.delegacion?.nombre ?? null,
        misionCodigo: patrulla?.misionActiva?.codigo ?? pos.misionActiva?.codigo ?? null,
        misionTipo: pos.misionActiva?.tipoMision ?? null,
        misionEstado: pos.misionActiva?.estado ?? null,
        estadoOperativo: patrulla?.estado ?? pos.estado ?? null,
      };
    }

    const cuadrilla = cuadrillasById.get(pos.unidadId);
    return {
      ...pos,
      clave,
      senalActiva,
      nombreUnidad: cuadrilla?.nombre || pos.nombre || pos.codigo || `Cuadrilla #${idCorto}`,
      codigoUnidad: pos.codigo ?? null,
      delegacionNombre: cuadrilla?.delegacion?.nombre ?? pos.delegacion?.nombre ?? null,
      misionCodigo: cuadrilla?.misionActiva?.codigo ?? pos.misionActiva?.codigo ?? null,
      misionTipo: pos.misionActiva?.tipoMision ?? null,
      misionEstado: pos.misionActiva?.estado ?? null,
      estadoOperativo: cuadrilla?.estado ?? pos.estado ?? null,
    };
  });
}

/**
 * Estilo institucional del círculo translúcido de exactitud GPS (L.circle).
 */
export function obtenerEstiloCirculoPrecision(tipoUnidad: TipoUnidadTelemetria) {
  if (tipoUnidad === 'PATRULLA') {
    return {
      color: '#1B6F7D',
      fillColor: '#4FAE9B',
      fillOpacity: 0.16,
      weight: 1.5,
      dashArray: '4 4',
    };
  }

  return {
    color: '#E65100',
    fillColor: '#E65100',
    fillOpacity: 0.14,
    weight: 1.5,
    dashArray: '4 4',
  };
}

/**
 * Genera el HTML SVG del marcador para una Patrulla o Cuadrilla en terreno.
 * Diferencia visualmente señal GPS en vivo (`senalActiva: true`) de última posición
 * persistida en PostgreSQL (`senalActiva: false`).
 */
export function createUnidadTelemetriaIconHtml(
  unidad: UnidadTelemetriaEnriquecida,
  seleccionada = false
): string {
  const esPatrulla = unidad.tipoUnidad === 'PATRULLA';
  const esEnVivo = unidad.senalActiva !== false;
  const fillColor = esEnVivo
    ? esPatrulla
      ? '#14505A'
      : '#3B3F45'
    : '#5F676E';
  const accentColor = esEnVivo
    ? esPatrulla
      ? '#4FAE9B'
      : '#E65100'
    : esPatrulla
      ? '#1B6F7D'
      : '#B45309';
  const rumboDeg = esEnVivo && esRumboValido(unidad.rumbo) ? normalizarRumbo(unidad.rumbo) : null;

  const innerSvg = esPatrulla
    ? `<path d="M18 11.5L13 13.8V18C13 21.1 15.1 23.8 18 24.8C20.9 23.8 23 21.1 23 18V13.8L18 11.5Z" fill="#FFFFFF"/><circle cx="18" cy="17.8" r="2.2" fill="${fillColor}"/>`
    : `<path d="M12.5 20.5H23.5V22.5H12.5V20.5ZM13.5 19.2C13.5 16.5 15.2 14.3 17.2 13.7V12.2H18.8V13.7C20.8 14.3 22.5 16.5 22.5 19.2H13.5Z" fill="#FFFFFF"/>`;

  const arrowHtml =
    rumboDeg !== null
      ? `
        <div
          data-testid="telemetria-rumbo-arrow"
          data-rumbo="${rumboDeg}"
          style="position: absolute; inset: 0; transform: rotate(${rumboDeg}deg); pointer-events: none;"
        >
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <polygon points="22,1 27,10 17,10" fill="${accentColor}" stroke="#FFFFFF" stroke-width="1.2"/>
          </svg>
        </div>
      `
      : '';

  const ringSelection = seleccionada
    ? `box-shadow: 0 0 0 3px ${accentColor}, 0 2px 8px rgba(0,0,0,0.35);`
    : `box-shadow: 0 2px 6px rgba(0,0,0,0.3);`;

  const borderStyle = esEnVivo
    ? `border: 2.5px solid #FFFFFF; outline: 2px solid ${accentColor};`
    : `border: 2px dashed #FFFFFF; outline: 2px dashed ${accentColor}; opacity: 0.85;`;

  const statusIndicator = esEnVivo
    ? `<span style="position: absolute; top: 3px; right: 3px; width: 9px; height: 9px; border-radius: 9999px; background-color: #2E7D32; border: 1.5px solid #FFFFFF;" title="Señal GPS en vivo"></span>`
    : `<span style="position: absolute; bottom: 2px; right: 2px; width: 10px; height: 10px; border-radius: 9999px; background-color: #E65100; border: 1.5px solid #FFFFFF;" title="Última posición persistida"></span>`;

  return `
    <div
      data-testid="marcador-telemetria-${escapeHtml(unidad.clave)}"
      data-tipo-unidad="${escapeHtml(unidad.tipoUnidad)}"
      data-senal-activa="${esEnVivo ? 'true' : 'false'}"
      style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer;"
    >
      ${arrowHtml}
      <div
        style="width: 30px; height: 30px; border-radius: 9999px; background-color: ${fillColor}; ${borderStyle} display: flex; align-items: center; justify-content: center; ${ringSelection}"
      >
        <svg width="24" height="24" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          ${innerSvg}
        </svg>
      </div>
      ${statusIndicator}
    </div>
  `;
}

/**
 * Construye la ficha/popup HTML sanitizada de una unidad en terreno estilizada con CSS Modules.
 */
export function createUnidadTelemetriaPopupHtml(
  unidad: UnidadTelemetriaEnriquecida,
  options: {
    ahoraMs?: number;
    puedeVerFichaCuadrilla?: boolean;
    readOnly?: boolean;
  } = {}
): string {
  const { ahoraMs = Date.now(), puedeVerFichaCuadrilla = false, readOnly = false } = options;
  const esPatrulla = unidad.tipoUnidad === 'PATRULLA';
  const esEnVivo = unidad.senalActiva !== false;

  const tipoTexto = obtenerEtiquetaTipoUnidad(unidad.tipoUnidad);
  const tiempoRelativo = formatearTiempoRelativo(
    unidad.timestamp || unidad.recibidoEn,
    ahoraMs
  );
  const precisionTexto = formatearPrecisionMetros(unidad.precision);
  const rumboTexto = formatearRumbo(unidad.rumbo);
  const velocidadKmh = convertirVelocidadKmh(unidad.velocidad);

  const filasMetricas: string[] = [
    `<div class="${styles.popupRow}">
      <span class="${styles.popupRowLabel}">${esEnVivo ? 'Actualización:' : 'Último registro:'}</span>
      <strong class="${styles.popupRowValue}">${escapeHtml(tiempoRelativo)}</strong>
    </div>`,
    `<div class="${styles.popupRow}">
      <span class="${styles.popupRowLabel}">Coordenadas:</span>
      <strong class="${styles.popupRowValue}">${unidad.lat.toFixed(5)}, ${unidad.lng.toFixed(5)}</strong>
    </div>`,
  ];

  if (unidad.estadoOperativo) {
    filasMetricas.push(
      `<div class="${styles.popupRow}">
        <span class="${styles.popupRowLabel}">Estado unidad:</span>
        <strong class="${styles.popupRowValue}">${escapeHtml(formatearEstado(unidad.estadoOperativo))}</strong>
      </div>`
    );
  }

  if (precisionTexto) {
    filasMetricas.push(
      `<div class="${styles.popupRow}">
        <span class="${styles.popupRowLabel}">Precisión GPS:</span>
        <strong class="${styles.popupRowValue}">${escapeHtml(precisionTexto)}</strong>
      </div>`
    );
  }

  if (rumboTexto) {
    filasMetricas.push(
      `<div class="${styles.popupRow}">
        <span class="${styles.popupRowLabel}">Rumbo:</span>
        <strong class="${styles.popupRowValue}">${escapeHtml(rumboTexto)}</strong>
      </div>`
    );
  }

  if (velocidadKmh !== null) {
    filasMetricas.push(
      `<div class="${styles.popupRow}">
        <span class="${styles.popupRowLabel}">Velocidad:</span>
        <strong class="${styles.popupRowValue}">${velocidadKmh} km/h</strong>
      </div>`
    );
  }

  const metadatosOperativos: string[] = [];
  if (unidad.delegacionNombre) {
    metadatosOperativos.push(
      `<span><strong>Delegación:</strong> ${escapeHtml(unidad.delegacionNombre)}</span>`
    );
  }
  if (unidad.misionCodigo) {
    const detalleMision = [
      unidad.misionTipo ? formatearEstado(unidad.misionTipo) : '',
      unidad.misionEstado ? formatearEstado(unidad.misionEstado) : '',
    ]
      .filter(Boolean)
      .join(' · ');
    metadatosOperativos.push(
      `<span><strong>Misión:</strong> ${escapeHtml(unidad.misionCodigo)}${detalleMision ? ` (${escapeHtml(detalleMision)})` : ''}</span>`
    );
  }

  const botonFichaCuadrilla =
    !readOnly && !esPatrulla && puedeVerFichaCuadrilla
      ? `<button
          id="btn-ver-telemetria-cuadrilla-${escapeHtml(unidad.unidadId)}"
          data-action="ver-cuadrilla"
          data-cuadrilla-id="${escapeHtml(unidad.unidadId)}"
          type="button"
          class="${styles.popupActionBtn} ${styles.popupActionBtnSecondary}"
        >
          Ver Ficha de Cuadrilla
        </button>`
      : '';

  const senalBadgeClass = esEnVivo ? styles.popupBadgeSuccess : styles.popupBadgeWarning;
  const senalTexto = esEnVivo ? 'Señal en vivo' : 'Última posición persistida';
  const tipoBadgeClass = esPatrulla ? styles.popupBadgeInfo : styles.popupBadgeWarning;

  return `
    <div class="${styles.popupCard}">
      <div class="${styles.popupHeader} ${esPatrulla ? '' : styles.popupHeaderCharcoal}">
        <strong class="${styles.popupCode}">${escapeHtml(unidad.nombreUnidad)}</strong>
        <span class="${styles.popupBadge} ${tipoBadgeClass}">
          ${escapeHtml(tipoTexto)}
        </span>
      </div>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px;">
        <span class="${styles.popupBadge} ${senalBadgeClass}">
          ${escapeHtml(senalTexto)}
        </span>
        ${
          unidad.codigoUnidad && unidad.codigoUnidad !== unidad.nombreUnidad
            ? `<span class="${styles.popupMuted}" style="margin-bottom: 0;">Cód.: <strong>${escapeHtml(unidad.codigoUnidad)}</strong></span>`
            : ''
        }
      </div>
      ${
        metadatosOperativos.length > 0
          ? `<div class="${styles.popupMetaBox}">${metadatosOperativos.join('')}</div>`
          : ''
      }
      <div class="${styles.popupRows}">
        ${filasMetricas.join('')}
      </div>
      ${botonFichaCuadrilla}
      ${readOnly ? `<div class="${styles.popupReadOnlyFooter}">Vista de supervisión en solo lectura</div>` : ''}
    </div>
  `;
}
