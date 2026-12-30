import type L from 'leaflet';
import type { CuadranteLimiteItem } from '@/types/mapaIntegral';
import {
  calcularCentroidePoligono,
  crearSwatchTexturaSvgHtml,
  inyectarPatronesSvgEnRenderer,
  normalizarTexturaCuadrante,
  obtenerPatternId,
  TEXTURAS_CUADRANTE_CONFIG,
} from './cuadrantePatterns';

function escapeHtmlSafe(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface RenderCuadrantesLayerOptions {
  mostrarCuadrantes?: boolean;
  modoDaltonismo?: boolean;
  mostrarConteoIncidentes?: boolean;
  conteoIncidentesPorCuadrante?: Record<string, number>;
  permitirClickEnMapa?: boolean;
  cuadranteResaltadoId?: string | null;
  onCuadranteClick?: (cuadranteId: string) => void;
  paneName?: string;
  leafletInstance?: typeof import('leaflet');
}

export function esGeometriaCuadranteValida(
  geom: unknown
): geom is GeoJSON.Polygon | GeoJSON.MultiPolygon {
  if (!geom || typeof geom !== 'object') return false;
  const c = geom as { type?: unknown; coordinates?: unknown };
  return (
    (c.type === 'Polygon' || c.type === 'MultiPolygon') &&
    Array.isArray(c.coordinates) &&
    c.coordinates.length > 0
  );
}

/**
 * Renderiza la capa de cuadrantes en cualquier mapa Leaflet con soporte de:
 * - Color y textura SVG nativa (solución accesible para daltonismo).
 * - Tooltip interactivo en hover con nombre, código y conteo de incidentes (donde aplica).
 * - Etiquetas permanentes en modo daltonismo.
 * - Propagación de clics al mapa cuando se usa en selectores de ubicación (LocationPickerMap).
 */
export function renderizarCapaCuadrantesLeaflet(
  map: L.Map,
  layerGroup: L.LayerGroup,
  cuadrantes: CuadranteLimiteItem[],
  options: RenderCuadrantesLayerOptions = {}
): void {
  if (typeof window === 'undefined') return;
  const L =
    options.leafletInstance ??
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('leaflet') as typeof import('leaflet'));

  const {
    mostrarCuadrantes = true,
    modoDaltonismo = false,
    mostrarConteoIncidentes = false,
    conteoIncidentesPorCuadrante,
    permitirClickEnMapa = false,
    cuadranteResaltadoId = null,
    onCuadranteClick,
    paneName = 'cuadrantesPane',
  } = options;

  layerGroup.clearLayers();

  if (!mostrarCuadrantes || cuadrantes.length === 0 || typeof L.geoJSON !== 'function') {
    return;
  }

  if (typeof map.createPane === 'function' && !map.getPane?.(paneName)) {
    const pane = map.createPane(paneName);
    if (pane) {
      pane.style.zIndex = '350';
    }
  }

  const validos = cuadrantes.filter((c) => esGeometriaCuadranteValida(c.geometry));
  if (validos.length === 0) return;

  const renderer =
    typeof L.svg === 'function'
      ? L.svg({ pane: map.getPane?.(paneName) ? paneName : undefined })
      : undefined;

  if (
    renderer &&
    typeof renderer.addTo === 'function' &&
    typeof (map as unknown as { addLayer?: unknown }).addLayer === 'function'
  ) {
    renderer.addTo(map);
  }

  const svgEl =
    (renderer as unknown as { _container?: SVGElement } | undefined)?._container ?? null;
  inyectarPatronesSvgEnRenderer(svgEl, validos, modoDaltonismo);

  validos.forEach((cuadrante) => {
    const geom = cuadrante.geometry;
    if (!esGeometriaCuadranteValida(geom)) return;

    const color = /^#[0-9A-Fa-f]{6}$/.test(cuadrante.color || '')
      ? cuadrante.color
      : '#1B6F7D';
    const textura = normalizarTexturaCuadrante(cuadrante.textura);
    const texturaCfg = TEXTURAS_CUADRANTE_CONFIG[textura];
    const patId = obtenerPatternId(cuadrante.id, modoDaltonismo);
    const estaResaltado = Boolean(
      cuadranteResaltadoId && cuadrante.id === cuadranteResaltadoId
    );

    const estiloBase: L.PathOptions = {
      color,
      fillColor: svgEl ? `url(#${patId})` : color,
      weight: estaResaltado ? (modoDaltonismo ? 4.5 : 4) : modoDaltonismo ? 3 : 2,
      opacity: estaResaltado ? 1 : modoDaltonismo ? 0.95 : 0.85,
      dashArray: texturaCfg.dashArray,
      fillOpacity: estaResaltado
        ? modoDaltonismo
          ? 0.92
          : 0.88
        : modoDaltonismo
          ? 0.85
          : 0.75,
    };

    const feature: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon> = {
      type: 'Feature',
      properties: {
        id: cuadrante.id,
        codigo: cuadrante.codigo,
        nombre: cuadrante.nombre,
      },
      geometry: geom,
    };

    const totalIncidentes =
      conteoIncidentesPorCuadrante && cuadrante.id in conteoIncidentesPorCuadrante
        ? conteoIncidentesPorCuadrante[cuadrante.id]
        : cuadrante.incidentesActivosCount;

    const swatchHtml = crearSwatchTexturaSvgHtml(color, textura, 14);
    const conteoHtml =
      mostrarConteoIncidentes && typeof totalIncidentes === 'number'
        ? `<div style="margin-top:3px;font-size:11px;color:#14505A;font-weight:700;">Incidentes activos: ${totalIncidentes}</div>`
        : '';

    const tooltipHtml = `
      <div style="font-family:var(--font-noto-sans,sans-serif);font-size:12px;line-height:1.35;min-width:140px;">
        <div style="display:flex;align-items:center;gap:6px;">
          ${swatchHtml}
          <strong style="color:#24272B;">${escapeHtmlSafe(cuadrante.nombre)}</strong>
        </div>
        ${
          modoDaltonismo
            ? `<div style="font-size:10px;color:#5F676E;margin-top:2px;">${escapeHtmlSafe(texturaCfg.etiqueta)}</div>`
            : ''
        }
        ${conteoHtml}
      </div>
    `;

    try {
      const geoLayer = L.geoJSON(feature, {
        pane: map.getPane?.(paneName) ? paneName : undefined,
        style: () => ({ ...estiloBase, renderer } as L.PathOptions),
        onEachFeature: (_feat, polyLayer) => {
          if (typeof polyLayer.bindTooltip === 'function') {
            polyLayer.bindTooltip(tooltipHtml, {
              sticky: true,
              direction: 'top',
              opacity: 0.96,
            });
          }
          if (typeof polyLayer.bindPopup === 'function') {
            polyLayer.bindPopup(tooltipHtml);
          }

          polyLayer.on('mouseover', () => {
            if ('setStyle' in polyLayer && typeof polyLayer.setStyle === 'function') {
              polyLayer.setStyle({
                ...estiloBase,
                weight: modoDaltonismo ? 4 : 3,
                fillOpacity: 0.95,
              });
            }
          });

          polyLayer.on('mouseout', () => {
            if ('setStyle' in polyLayer && typeof polyLayer.setStyle === 'function') {
              polyLayer.setStyle(estiloBase);
            }
          });

          if (permitirClickEnMapa) {
            polyLayer.on('click', (e: L.LeafletMouseEvent) => {
              if (e.originalEvent) {
                L.DomEvent.stopPropagation(e.originalEvent);
              }
              map.fire('click', {
                latlng: e.latlng,
                layerPoint: e.layerPoint,
                containerPoint: e.containerPoint,
                originalEvent: e.originalEvent,
              });
            });
          } else if (typeof onCuadranteClick === 'function') {
            polyLayer.on('click', (e: L.LeafletMouseEvent) => {
              if (e.originalEvent) {
                L.DomEvent.stopPropagation(e.originalEvent);
              }
              onCuadranteClick(cuadrante.id);
            });
          }
        },
      });

      geoLayer.addTo(layerGroup);

      if (modoDaltonismo && typeof L.marker === 'function' && typeof L.divIcon === 'function') {
        const centroide = calcularCentroidePoligono(geom);
        if (centroide) {
          const labelIcon = L.divIcon({
            className: 'sgrai-cuadrante-daltonismo-label',
            html: `<div style="background:#FFFFFF;border:2px solid ${color};color:#24272B;font-size:10px;font-weight:700;padding:2px 6px;white-space:nowrap;display:inline-flex;align-items:center;gap:4px;box-shadow:0 1px 2px rgba(0,0,0,0.2);">${swatchHtml}<span>${escapeHtmlSafe(cuadrante.nombre)}</span></div>`,
            iconSize: [0, 0],
            iconAnchor: [45, 12],
          });
          L.marker(centroide, {
            icon: labelIcon,
            interactive: false,
            pane: map.getPane?.(paneName) ? paneName : undefined,
          }).addTo(layerGroup);
        }
      }
    } catch {
      // Ignorar geometría inválida sin interrumpir el mapa
    }
  });
}
