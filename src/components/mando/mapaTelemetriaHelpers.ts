import { formatearTiempoRelativo } from '@/lib/utils/timeUtils';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import {
  construirClaveUnidadTelemetria,
  type PosicionUnidadActivaDTO,
  type TipoUnidadTelemetria,
  type UnidadTelemetriaEnriquecida,
} from '@/types/telemetria';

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
 * Cruza las posiciones GPS recibidas con los catálogos cargados de patrullas y cuadrillas.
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

    if (pos.tipoUnidad === 'PATRULLA') {
      const patrulla = patrullasById.get(pos.unidadId);
      return {
        ...pos,
        clave,
        nombreUnidad: patrulla?.nombre || patrulla?.codigo || `Patrulla #${idCorto}`,
        codigoUnidad: patrulla?.codigo ?? null,
        delegacionNombre: patrulla?.delegacion?.nombre ?? null,
        misionCodigo: patrulla?.misionActiva?.codigo ?? null,
        estadoOperativo: patrulla?.estado ?? null,
      };
    }

    const cuadrilla = cuadrillasById.get(pos.unidadId);
    return {
      ...pos,
      clave,
      nombreUnidad: cuadrilla?.nombre || `Cuadrilla #${idCorto}`,
      codigoUnidad: null,
      delegacionNombre: cuadrilla?.delegacion?.nombre ?? null,
      misionCodigo: cuadrilla?.misionActiva?.codigo ?? null,
      estadoOperativo: cuadrilla?.estado ?? null,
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
 * Genera el HTML SVG del marcador en vivo para una Patrulla o Cuadrilla.
 * - PATRULLA: fondo Teal Oscuro (#14505A) con borde Menta (#4FAE9B) e ícono de escudo/verificación.
 * - CUADRILLA: fondo Charcoal (#3B3F45) con borde Ámbar/Naranja operativo (#E65100) e ícono de cuadrilla.
 * - Si 'rumbo' es válido (0..360), añade un indicador direccional rotado (0° = Norte).
 */
export function createUnidadTelemetriaIconHtml(
  unidad: UnidadTelemetriaEnriquecida,
  seleccionada = false
): string {
  const esPatrulla = unidad.tipoUnidad === 'PATRULLA';
  const fillColor = esPatrulla ? '#14505A' : '#3B3F45';
  const accentColor = esPatrulla ? '#4FAE9B' : '#E65100';
  const rumboDeg = esRumboValido(unidad.rumbo) ? normalizarRumbo(unidad.rumbo) : null;

  // Silueta vectorial sobria (sin emojis) diferenciada por tipo de unidad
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

  return `
    <div
      data-testid="marcador-telemetria-${escapeHtml(unidad.clave)}"
      data-tipo-unidad="${escapeHtml(unidad.tipoUnidad)}"
      style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer;"
    >
      ${arrowHtml}
      <div
        style="width: 30px; height: 30px; border-radius: 9999px; background-color: ${fillColor}; border: 2.5px solid #FFFFFF; outline: 2px solid ${accentColor}; display: flex; align-items: center; justify-content: center; ${ringSelection}"
      >
        <svg width="24" height="24" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          ${innerSvg}
        </svg>
      </div>
    </div>
  `;
}

/**
 * Construye la ficha/popup HTML sanitizada de una unidad transmitiendo GPS en tiempo real.
 */
export function createUnidadTelemetriaPopupHtml(
  unidad: UnidadTelemetriaEnriquecida,
  options: {
    ahoraMs?: number;
    puedeVerFichaCuadrilla?: boolean;
  } = {}
): string {
  const { ahoraMs = Date.now(), puedeVerFichaCuadrilla = false } = options;
  const esPatrulla = unidad.tipoUnidad === 'PATRULLA';
  const colorHeader = esPatrulla ? '#14505A' : '#3B3F45';
  const colorAcento = esPatrulla ? '#1B6F7D' : '#E65100';
  const badgeBg = esPatrulla ? '#E0F2F1' : '#FFF3E0';
  const badgeBorder = esPatrulla ? '#1B6F7D' : '#FFCC80';

  const tipoTexto = obtenerEtiquetaTipoUnidad(unidad.tipoUnidad);
  const tiempoRelativo = formatearTiempoRelativo(
    unidad.timestamp || unidad.recibidoEn,
    ahoraMs
  );
  const precisionTexto = formatearPrecisionMetros(unidad.precision);
  const rumboTexto = formatearRumbo(unidad.rumbo);
  const velocidadKmh = convertirVelocidadKmh(unidad.velocidad);

  const filasMetricas: string[] = [
    `<div style="display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px solid #ECEFF3;">
      <span style="color: #5F676E;">Actualización:</span>
      <strong style="color: #2B2B2B;">${escapeHtml(tiempoRelativo)}</strong>
    </div>`,
    `<div style="display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px solid #ECEFF3;">
      <span style="color: #5F676E;">Coordenadas:</span>
      <strong style="color: #2B2B2B; font-variant-numeric: tabular-nums;">${unidad.lat.toFixed(5)}, ${unidad.lng.toFixed(5)}</strong>
    </div>`,
  ];

  if (precisionTexto) {
    filasMetricas.push(
      `<div style="display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px solid #ECEFF3;">
        <span style="color: #5F676E;">Precisión GPS:</span>
        <strong style="color: #2B2B2B;">${escapeHtml(precisionTexto)}</strong>
      </div>`
    );
  }

  if (rumboTexto) {
    filasMetricas.push(
      `<div style="display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px solid #ECEFF3;">
        <span style="color: #5F676E;">Rumbo:</span>
        <strong style="color: #2B2B2B;">${escapeHtml(rumboTexto)}</strong>
      </div>`
    );
  }

  if (velocidadKmh !== null) {
    filasMetricas.push(
      `<div style="display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px solid #ECEFF3;">
        <span style="color: #5F676E;">Velocidad:</span>
        <strong style="color: #2B2B2B;">${velocidadKmh} km/h</strong>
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
    metadatosOperativos.push(
      `<span><strong>Misión:</strong> ${escapeHtml(unidad.misionCodigo)}</span>`
    );
  }

  const botonFichaCuadrilla =
    !esPatrulla && puedeVerFichaCuadrilla
      ? `<button
          id="btn-ver-telemetria-cuadrilla-${escapeHtml(unidad.unidadId)}"
          data-action="ver-cuadrilla"
          data-cuadrilla-id="${escapeHtml(unidad.unidadId)}"
          type="button"
          style="width: 100%; margin-top: 8px; background-color: #14505A; color: #FFFFFF; border: none; padding: 6px 8px; font-size: 12px; font-weight: 700; cursor: pointer; text-align: center;"
        >
          Ver Ficha de Cuadrilla
        </button>`
      : '';

  return `
    <div style="font-family: inherit; font-size: 12px; color: #2B2B2B; min-width: 230px; max-width: 270px; padding: 2px;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 2px solid ${colorHeader}; padding-bottom: 5px; margin-bottom: 6px;">
        <strong style="color: ${colorHeader}; font-size: 13px; line-height: 1.2;">${escapeHtml(unidad.nombreUnidad)}</strong>
        <span style="background-color: ${badgeBg}; color: ${colorAcento}; border: 1px solid ${badgeBorder}; padding: 2px 6px; font-size: 10px; font-weight: 700; white-space: nowrap;">
          ${escapeHtml(tipoTexto)}
        </span>
      </div>
      ${
        unidad.codigoUnidad && unidad.codigoUnidad !== unidad.nombreUnidad
          ? `<div style="font-size: 11px; color: #5F676E; margin-bottom: 4px;">Código: <strong>${escapeHtml(unidad.codigoUnidad)}</strong></div>`
          : ''
      }
      ${
        metadatosOperativos.length > 0
          ? `<div style="background-color: #ECEFF3; padding: 5px 7px; margin-bottom: 6px; font-size: 11px; display: flex; flex-direction: column; gap: 2px;">${metadatosOperativos.join('')}</div>`
          : ''
      }
      <div style="font-size: 11.5px;">
        ${filasMetricas.join('')}
      </div>
      ${botonFichaCuadrilla}
    </div>
  `;
}
