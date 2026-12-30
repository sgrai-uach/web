import type { CuadranteLimiteItem } from '@/types/mapaIntegral';

export const TEXTURAS_CUADRANTE = [
  'SOLIDO',
  'DIAGONAL_DER',
  'DIAGONAL_IZQ',
  'CUADRICULA',
  'PUNTOS',
  'HORIZONTAL',
  'VERTICAL',
  'ROMBOS',
] as const;

export type TexturaCuadrante = (typeof TEXTURAS_CUADRANTE)[number];

export interface TexturaConfig {
  id: TexturaCuadrante;
  etiqueta: string;
  descripcion: string;
  dashArray?: string;
}

export const TEXTURAS_CUADRANTE_CONFIG: Record<TexturaCuadrante, TexturaConfig> = {
  SOLIDO: {
    id: 'SOLIDO',
    etiqueta: 'Sólido',
    descripcion: 'Relleno uniforme con borde continuo',
    dashArray: undefined,
  },
  DIAGONAL_DER: {
    id: 'DIAGONAL_DER',
    etiqueta: 'Rayas Diagonales (/)',
    descripcion: 'Líneas inclinadas hacia la derecha',
    dashArray: '8 4',
  },
  DIAGONAL_IZQ: {
    id: 'DIAGONAL_IZQ',
    etiqueta: 'Rayas Diagonales (\\)',
    descripcion: 'Líneas inclinadas hacia la izquierda',
    dashArray: '4 4',
  },
  CUADRICULA: {
    id: 'CUADRICULA',
    etiqueta: 'Cuadrícula',
    descripcion: 'Malla ortogonal cruzada',
    dashArray: '10 4 2 4',
  },
  PUNTOS: {
    id: 'PUNTOS',
    etiqueta: 'Puntos',
    descripcion: 'Trama punteada de alto contraste',
    dashArray: '2 6',
  },
  HORIZONTAL: {
    id: 'HORIZONTAL',
    etiqueta: 'Líneas Horizontales',
    descripcion: 'Bandas paralelas horizontales',
    dashArray: '12 3',
  },
  VERTICAL: {
    id: 'VERTICAL',
    etiqueta: 'Líneas Verticales',
    descripcion: 'Bandas paralelas verticales',
    dashArray: '6 3 2 3',
  },
  ROMBOS: {
    id: 'ROMBOS',
    etiqueta: 'Rombos',
    descripcion: 'Trama diagonal cruzada en rombo',
    dashArray: '14 4 4 4',
  },
};

/**
 * Paleta de presets accesibles para daltónicos (inspirada en Okabe-Ito + identidad institucional).
 */
export const COLORES_CUADRANTE_PRESETS = [
  { hex: '#1B6F7D', nombre: 'Teal Institucional' },
  { hex: '#2E7D32', nombre: 'Verde Bosque' },
  { hex: '#0284C7', nombre: 'Azul Cielo' },
  { hex: '#D97706', nombre: 'Ámbar Intenso' },
  { hex: '#7C3AED', nombre: 'Violeta Contraste' },
  { hex: '#C2410C', nombre: 'Terracota' },
  { hex: '#BE185D', nombre: 'Magenta Profundo' },
  { hex: '#3B3F45', nombre: 'Grafito Neutro' },
] as const;

export function normalizarTexturaCuadrante(raw?: string | null): TexturaCuadrante {
  if (raw && (TEXTURAS_CUADRANTE as readonly string[]).includes(raw)) {
    return raw as TexturaCuadrante;
  }
  return 'SOLIDO';
}

export function obtenerPatternId(cuadranteId: string, modoDaltonismo: boolean): string {
  const safeId = cuadranteId.replace(/[^a-zA-Z0-9_-]/g, '');
  return `sgrai-pat-${safeId}-${modoDaltonismo ? 'hc' : 'std'}`;
}

function construirContenidoPatternSvg(
  textura: TexturaCuadrante,
  color: string,
  modoDaltonismo: boolean
): string {
  const strokeOpacity = modoDaltonismo ? '0.85' : '0.55';
  const strokeWidth = modoDaltonismo ? '2' : '1.4';
  const bgOpacity = modoDaltonismo ? '0.24' : '0.10';
  const dotRadius = modoDaltonismo ? '2.2' : '1.6';

  const bgRect = `<rect width="12" height="12" fill="${color}" fill-opacity="${bgOpacity}" />`;

  switch (textura) {
    case 'DIAGONAL_DER':
      return `${bgRect}<path d="M-3,12 l6,-6 M0,12 l12,-12 M9,15 l6,-6" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" />`;
    case 'DIAGONAL_IZQ':
      return `${bgRect}<path d="M-3,0 l6,6 M0,0 l12,12 M9,-3 l6,6" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" />`;
    case 'CUADRICULA':
      return `${bgRect}<path d="M 12 0 L 0 0 0 12" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" />`;
    case 'PUNTOS':
      return `${bgRect}<circle cx="3" cy="3" r="${dotRadius}" fill="${color}" fill-opacity="${strokeOpacity}" /><circle cx="9" cy="9" r="${dotRadius}" fill="${color}" fill-opacity="${strokeOpacity}" />`;
    case 'HORIZONTAL':
      return `${bgRect}<line x1="0" y1="6" x2="12" y2="6" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" />`;
    case 'VERTICAL':
      return `${bgRect}<line x1="6" y1="0" x2="6" y2="12" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" />`;
    case 'ROMBOS':
      return `${bgRect}<path d="M0,6 L6,0 L12,6 L6,12 Z" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" />`;
    case 'SOLIDO':
    default:
      return `<rect width="12" height="12" fill="${color}" fill-opacity="${modoDaltonismo ? '0.28' : '0.14'}" />`;
  }
}

/**
 * Inyecta definiciones <pattern> SVG dentro del contenedor SVG del renderer de Leaflet.
 */
export function inyectarPatronesSvgEnRenderer(
  svgElement: SVGElement | null | undefined,
  cuadrantes: Array<Pick<CuadranteLimiteItem, 'id' | 'color' | 'textura'>>,
  modoDaltonismo: boolean
): void {
  if (!svgElement || typeof document === 'undefined') return;

  const ns = 'http://www.w3.org/2000/svg';
  let defs = svgElement.querySelector('defs[data-sgrai-cuadrantes="true"]');
  if (!defs) {
    defs = document.createElementNS(ns, 'defs');
    defs.setAttribute('data-sgrai-cuadrantes', 'true');
    svgElement.insertBefore(defs, svgElement.firstChild);
  }

  defs.innerHTML = '';

  for (const c of cuadrantes) {
    const textura = normalizarTexturaCuadrante(c.textura);
    const color = /^#[0-9A-Fa-f]{6}$/.test(c.color || '') ? c.color : '#1B6F7D';
    const patId = obtenerPatternId(c.id, modoDaltonismo);

    const pattern = document.createElementNS(ns, 'pattern');
    pattern.setAttribute('id', patId);
    pattern.setAttribute('width', '12');
    pattern.setAttribute('height', '12');
    pattern.setAttribute('patternUnits', 'userSpaceOnUse');
    pattern.innerHTML = construirContenidoPatternSvg(textura, color, modoDaltonismo);
    defs.appendChild(pattern);
  }
}

/**
 * Genera una miniatura SVG inline para tablas, selectores, leyendas y tooltips.
 */
export function crearSwatchTexturaSvgHtml(
  colorRaw?: string | null,
  texturaRaw?: string | null,
  size = 18
): string {
  const color = /^#[0-9A-Fa-f]{6}$/.test(colorRaw || '') ? (colorRaw as string) : '#1B6F7D';
  const textura = normalizarTexturaCuadrante(texturaRaw);
  const patId = `swatch-${textura}-${color.slice(1)}`;
  const inner = construirContenidoPatternSvg(textura, color, true);

  return `<svg width="${size}" height="${size}" viewBox="0 0 18 18" style="display:inline-block;vertical-align:middle;border:1.5px solid ${color};flex-shrink:0;" aria-hidden="true"><defs><pattern id="${patId}" width="12" height="12" patternUnits="userSpaceOnUse">${inner}</pattern></defs><rect width="18" height="18" fill="url(#${patId})" /></svg>`;
}

export interface CoordenadaSimple {
  latitud: number;
  longitud: number;
}

function orientacion(p: CoordenadaSimple, q: CoordenadaSimple, r: CoordenadaSimple): number {
  const val =
    (q.longitud - p.longitud) * (r.latitud - q.latitud) -
    (q.latitud - p.latitud) * (r.longitud - q.longitud);
  if (Math.abs(val) < 1e-12) return 0;
  return val > 0 ? 1 : 2;
}

function enSegmento(p: CoordenadaSimple, q: CoordenadaSimple, r: CoordenadaSimple): boolean {
  return (
    q.longitud <= Math.max(p.longitud, r.longitud) &&
    q.longitud >= Math.min(p.longitud, r.longitud) &&
    q.latitud <= Math.max(p.latitud, r.latitud) &&
    q.latitud >= Math.min(p.latitud, r.latitud)
  );
}

function segmentosSeCruzan(
  p1: CoordenadaSimple,
  q1: CoordenadaSimple,
  p2: CoordenadaSimple,
  q2: CoordenadaSimple
): boolean {
  const o1 = orientacion(p1, q1, p2);
  const o2 = orientacion(p1, q1, q2);
  const o3 = orientacion(p2, q2, p1);
  const o4 = orientacion(p2, q2, q1);

  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && enSegmento(p1, p2, q1)) return true;
  if (o2 === 0 && enSegmento(p1, q2, q1)) return true;
  if (o3 === 0 && enSegmento(p2, p1, q2)) return true;
  if (o4 === 0 && enSegmento(p2, q1, q2)) return true;
  return false;
}

/**
 * Detecta si los segmentos del polígono cerrado se cruzan entre sí (auto-intersección).
 */
export function tieneAutoInterseccion(coordenadas: CoordenadaSimple[]): boolean {
  const n = coordenadas.length;
  if (n < 4) return false;

  for (let i = 0; i < n; i++) {
    const a1 = coordenadas[i];
    const a2 = coordenadas[(i + 1) % n];

    for (let j = i + 2; j < n; j++) {
      // No comparar segmentos adyacentes (incluyendo último con primero)
      if (i === 0 && j === n - 1) continue;
      const b1 = coordenadas[j];
      const b2 = coordenadas[(j + 1) % n];
      if (segmentosSeCruzan(a1, a2, b1, b2)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Calcula un punto interior representativo (centroide promedio del anillo exterior)
 * para ubicar etiquetas permanentes accesibles.
 */
export function calcularCentroidePoligono(
  geometry: CuadranteLimiteItem['geometry']
): [number, number] | null {
  if (!geometry || typeof geometry !== 'object') return null;
  const geo = geometry as { type?: string; coordinates?: unknown };
  if (!Array.isArray(geo.coordinates)) return null;

  const anillo =
    geo.type === 'Polygon'
      ? (geo.coordinates[0] as unknown)
      : (geo.coordinates[0] as unknown[] | undefined)?.[0];

  if (!Array.isArray(anillo) || anillo.length === 0) return null;

  let sumLat = 0;
  let sumLng = 0;
  let count = 0;

  for (const pt of anillo) {
    if (!Array.isArray(pt) || pt.length < 2) continue;
    const lng = Number(pt[0]);
    const lat = Number(pt[1]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      sumLat += lat;
      sumLng += lng;
      count++;
    }
  }

  if (count === 0) return null;
  return [sumLat / count, sumLng / count];
}
