import type { IncidenteResumen } from '@/services/incidentesService';
import type {
  EventoPrevencionDTO,
  EventoPrevencionListItemDTO,
  DetalleEventoPrevencionResponse,
} from '@/types/evento-prevencion';
import type { EventoRecuperacionResponse, DetalleEventoRecuperacionResponse } from '@/types/recuperacion';
import type {
  CuadranteLimiteItem,
  IncidenteMapaItem,
  PuntoCriticoMapaItem,
  RecursoMapaItem,
} from '@/types/mapaIntegral';
import { formatearEstado, formatearPrioridad } from '@/lib/utils/estadoUtils';
import { escapeHtml } from './mapaTelemetriaHelpers';
import styles from './MapaOperativoMando.module.css';

function obtenerClaseBadgePrioridad(prioridad?: string | null): string {
  switch ((prioridad || '').trim().toUpperCase()) {
    case 'CRITICA':
      return styles.popupBadgeDanger;
    case 'ALTA':
      return styles.popupBadgeWarning;
    case 'MEDIA':
      return styles.popupBadgeInfo;
    case 'BAJA':
      return styles.popupBadgeSuccess;
    default:
      return styles.popupBadgeNeutral;
  }
}

function obtenerClaseBadgeEstadoRecurso(estado?: string | null): string {
  switch ((estado || '').trim().toUpperCase()) {
    case 'DISPONIBLE':
      return styles.popupBadgeSuccess;
    case 'BAJO_STOCK':
      return styles.popupBadgeWarning;
    case 'EN_MANTENCION':
      return styles.popupBadgeNeutral;
    default:
      return styles.popupBadgeInfo;
  }
}

export function createHitoMisionPinSvg(): string {
  return `
    <svg width="34" height="44" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 0C8.05888 0 0 8.05888 0 18C0 31.5 18 46 18 46C18 46 36 31.5 36 18C36 8.05888 27.9411 0 18 0Z" fill="#14505A"/>
      <circle cx="18" cy="18" r="9" fill="#FFFFFF"/>
      <circle cx="18" cy="18" r="5" fill="#4FAE9B"/>
    </svg>
  `;
}

export function esGeometriaPoligonoValida(
  geom: unknown
): geom is GeoJSON.Polygon | GeoJSON.MultiPolygon {
  if (!geom || typeof geom !== 'object') return false;
  const candidate = geom as { type?: unknown; coordinates?: unknown };
  return (
    (candidate.type === 'Polygon' || candidate.type === 'MultiPolygon') &&
    Array.isArray(candidate.coordinates) &&
    candidate.coordinates.length > 0
  );
}

export function obtenerEstiloPoligonoCuadrante(codigo?: string | null, index = 0) {
  const norm = (codigo || '').trim().toUpperCase();
  const paleta: Record<string, { color: string; fillColor: string }> = {
    CUA_NORTE: { color: '#1B6F7D', fillColor: '#1B6F7D' },
    CUA_SUR: { color: '#2E7D32', fillColor: '#2E7D32' },
    CUA_COSTA: { color: '#14505A', fillColor: '#4FAE9B' },
    CUA_CALLE_CALLE: { color: '#B45309', fillColor: '#D97706' },
  };
  if (paleta[norm]) {
    return {
      ...paleta[norm],
      weight: 2,
      opacity: 0.85,
      dashArray: '6 4',
      fillOpacity: 0.08,
    };
  }
  const colores = ['#1B6F7D', '#2E7D32', '#14505A', '#B45309'];
  const c = colores[index % colores.length];
  return {
    color: c,
    fillColor: c,
    weight: 2,
    opacity: 0.85,
    dashArray: '6 4',
    fillOpacity: 0.08,
  };
}

export function createIncidentePopupHtml(
  inc: IncidenteResumen | IncidenteMapaItem,
  options: {
    readOnly?: boolean;
    cuadrillaAsignada?: { id: string; nombre: string } | null;
  } = {}
): string {
  const { readOnly = false, cuadrillaAsignada = null } = options;
  const incMapa = inc as Partial<IncidenteMapaItem>;
  const incResumen = inc as Partial<IncidenteResumen>;

  const cuadranteNombre =
    incMapa.cuadrante?.nombre || incResumen.cuadranteNombre || null;
  const misionActiva = incMapa.misionActiva ?? null;
  const tipoPrincipal = incMapa.tipoIncidenteNombre
    ? `${incMapa.tipoIncidenteNombre} — ${inc.tipoAfectacion}`
    : inc.tipoAfectacion;

  const botonesTacticos = readOnly
    ? ''
    : `
      ${
        cuadrillaAsignada
          ? `<button
              id="btn-ver-cuadrilla-${escapeHtml(inc.id)}"
              type="button"
              class="${styles.popupActionBtn} ${styles.popupActionBtnSecondary}"
            >
              Ficha de Cuadrilla Desplegada
            </button>`
          : ''
      }
      <button
        id="btn-ver-incidente-${escapeHtml(inc.id)}"
        type="button"
        class="${styles.popupActionBtn}"
      >
        Ver Detalle del Incidente
      </button>
    `;

  return `
    <div class="${styles.popupCard}">
      <div class="${styles.popupHeader}">
        <strong class="${styles.popupCode}">${escapeHtml(inc.codigo)}</strong>
        <span class="${styles.popupBadge} ${obtenerClaseBadgePrioridad(inc.prioridad)}">
          ${escapeHtml(formatearPrioridad(inc.prioridad))}
        </span>
      </div>
      <div class="${styles.popupSubtitle}">${escapeHtml(tipoPrincipal)}</div>
      <div class="${styles.popupMuted}">${escapeHtml(inc.direccion)}</div>
      <div class="${styles.popupRows}">
        <div class="${styles.popupRow}">
          <span class="${styles.popupRowLabel}">Estado:</span>
          <strong class="${styles.popupRowValue}">${escapeHtml(formatearEstado(inc.estado))}</strong>
        </div>
        ${
          incMapa.folio
            ? `<div class="${styles.popupRow}">
                <span class="${styles.popupRowLabel}">Folio:</span>
                <strong class="${styles.popupRowValue}">${escapeHtml(incMapa.folio)}</strong>
              </div>`
            : ''
        }
        ${
          cuadranteNombre
            ? `<div class="${styles.popupRow}">
                <span class="${styles.popupRowLabel}">Cuadrante:</span>
                <strong class="${styles.popupRowValue}">${escapeHtml(cuadranteNombre)}</strong>
              </div>`
            : ''
        }
      </div>
      ${
        inc.requiereAsistenciaSocial
          ? `<div class="${styles.popupMetaBox} ${styles.popupMetaBoxWarning}">
              <strong>Asistencia Social:</strong> Requiere levantamiento de ficha FIBE
            </div>`
          : ''
      }
      ${
        misionActiva
          ? `<div class="${styles.popupMetaBox} ${styles.popupMetaBoxInfo}">
              <span><strong>Misión activa:</strong> ${escapeHtml(misionActiva.codigo)}</span>
              <span>${escapeHtml(formatearEstado(misionActiva.tipoMision))} · ${escapeHtml(formatearEstado(misionActiva.estado))}</span>
            </div>`
          : ''
      }
      ${
        !readOnly && cuadrillaAsignada
          ? `<div class="${styles.popupMetaBox} ${styles.popupMetaBoxInfo}">
              <strong>Cuadrilla en Terreno:</strong>
              <span>${escapeHtml(cuadrillaAsignada.nombre)}</span>
            </div>`
          : ''
      }
      ${botonesTacticos}
      ${readOnly ? `<div class="${styles.popupReadOnlyFooter}">Vista de supervisión en solo lectura</div>` : ''}
    </div>
  `;
}

export function createPuntoCriticoPopupHtml(
  punto: PuntoCriticoMapaItem,
  options: { readOnly?: boolean } = {}
): string {
  const { readOnly = true } = options;
  return `
    <div class="${styles.popupCard}">
      <div class="${styles.popupHeader} ${styles.popupHeaderWarning}">
        <strong class="${styles.popupCode} ${styles.popupCodeWarning}">${escapeHtml(punto.codigo)}</strong>
        <span class="${styles.popupBadge} ${obtenerClaseBadgePrioridad(punto.prioridad)}">
          ${escapeHtml(formatearPrioridad(punto.prioridad))}
        </span>
      </div>
      <div class="${styles.popupTitle}">${escapeHtml(punto.nombre)}</div>
      ${
        punto.descripcion
          ? `<div class="${styles.popupMuted}">${escapeHtml(punto.descripcion)}</div>`
          : ''
      }
      <div class="${styles.popupRows}">
        ${
          punto.tipoRiesgo
            ? `<div class="${styles.popupRow}">
                <span class="${styles.popupRowLabel}">Riesgo:</span>
                <strong class="${styles.popupRowValue}">${escapeHtml(punto.tipoRiesgo)}</strong>
              </div>`
            : ''
        }
        <div class="${styles.popupRow}">
          <span class="${styles.popupRowLabel}">Cuadrante:</span>
          <strong class="${styles.popupRowValue}">${escapeHtml(punto.cuadrante?.nombre || 'Sin cuadrante')}</strong>
        </div>
        <div class="${styles.popupRow}">
          <span class="${styles.popupRowLabel}">Misiones preventivas activas:</span>
          <strong class="${styles.popupRowValue}">${Number(punto.misionesPreventivasActivas) || 0}</strong>
        </div>
      </div>
      ${readOnly ? `<div class="${styles.popupReadOnlyFooter}">Punto crítico catastrado · Solo lectura</div>` : ''}
    </div>
  `;
}

export function createRecursoPopupHtml(
  recurso: RecursoMapaItem,
  options: { readOnly?: boolean } = {}
): string {
  const { readOnly = true } = options;
  const detallesEntries: Array<[string, string]> = [];
  const d = recurso.detalles;
  if (d && typeof d === 'object') {
    if (typeof d.patente === 'string' && d.patente.trim()) {
      detallesEntries.push(['Patente', d.patente.trim()]);
    }
    if (typeof d.marca === 'string' && d.marca.trim()) {
      detallesEntries.push(['Marca', d.marca.trim()]);
    }
    if (typeof d.modelo === 'string' && d.modelo.trim()) {
      detallesEntries.push(['Modelo', d.modelo.trim()]);
    }
    if (typeof d.tipoCombustible === 'string' && d.tipoCombustible.trim()) {
      detallesEntries.push(['Combustible', formatearEstado(d.tipoCombustible)]);
    }
  }

  return `
    <div class="${styles.popupCard}">
      <div class="${styles.popupHeader} ${styles.popupHeaderTeal}">
        <strong class="${styles.popupCode} ${styles.popupCodeTeal}">${escapeHtml(recurso.nombre)}</strong>
        <span class="${styles.popupBadge} ${obtenerClaseBadgeEstadoRecurso(recurso.estado)}">
          ${escapeHtml(formatearEstado(recurso.estado))}
        </span>
      </div>
      ${
        recurso.descripcion
          ? `<div class="${styles.popupMuted}">${escapeHtml(recurso.descripcion)}</div>`
          : ''
      }
      <div class="${styles.popupRows}">
        <div class="${styles.popupRow}">
          <span class="${styles.popupRowLabel}">Tipo:</span>
          <strong class="${styles.popupRowValue}">${recurso.esIndividual ? 'Activo individual' : 'Material'}</strong>
        </div>
        <div class="${styles.popupRow}">
          <span class="${styles.popupRowLabel}">Cuadrante:</span>
          <strong class="${styles.popupRowValue}">${escapeHtml(recurso.cuadrante?.nombre || 'Central Comunal')}</strong>
        </div>
        ${detallesEntries
          .map(
            ([label, val]) => `
            <div class="${styles.popupRow}">
              <span class="${styles.popupRowLabel}">${escapeHtml(label)}:</span>
              <strong class="${styles.popupRowValue}">${escapeHtml(val)}</strong>
            </div>`
          )
          .join('')}
      </div>
      ${readOnly ? `<div class="${styles.popupReadOnlyFooter}">Recurso disponible/operativo en base · Solo lectura</div>` : ''}
    </div>
  `;
}

export function createCuadrantePopupHtml(cuadrante: CuadranteLimiteItem): string {
  return `
    <div class="${styles.popupCard}">
      <div class="${styles.popupHeader}">
        <strong class="${styles.popupCode}">${escapeHtml(cuadrante.nombre)}</strong>
        <span class="${styles.popupBadge} ${styles.popupBadgeInfo}">
          ${escapeHtml(cuadrante.codigo)}
        </span>
      </div>
      ${
        cuadrante.descripcion
          ? `<div class="${styles.popupMuted}">${escapeHtml(cuadrante.descripcion)}</div>`
          : ''
      }
      ${
        cuadrante.direccion
          ? `<div class="${styles.popupRows}">
              <div class="${styles.popupRow}">
                <span class="${styles.popupRowLabel}">Sede territorial:</span>
                <strong class="${styles.popupRowValue}">${escapeHtml(cuadrante.direccion)}</strong>
              </div>
            </div>`
          : ''
      }
      <div class="${styles.popupReadOnlyFooter}">Límite jurisdiccional de Cuadrante</div>
    </div>
  `;
}

type EventoPrevencionMapa =
  | EventoPrevencionDTO
  | EventoPrevencionListItemDTO
  | DetalleEventoPrevencionResponse;

export function createPrevencionPopupHtml(
  prev: EventoPrevencionMapa,
  options: { readOnly?: boolean } = {}
): string {
  const { readOnly = false } = options;
  const recursosList =
    prev.recursos && prev.recursos.length > 0
      ? prev.recursos
          .map(
            (r: { nombre?: string; cantidadAsignada?: number }) =>
              `<li class="${styles.popupListItem}"><strong>${escapeHtml(r.nombre) || 'Recurso'}:</strong> ${Number(r.cantidadAsignada) || 0} un.</li>`
          )
          .join('')
      : `<li class="${styles.popupListItem}">Equipamiento táctico estándar</li>`;

  const patrullaHtml = prev.patrulla
    ? `${escapeHtml(prev.patrulla.nombre)} (<strong>${escapeHtml(formatearEstado(prev.patrulla.estado))}</strong>)`
    : 'Sin patrulla asignada';

  const enlaceDetalle = readOnly
    ? ''
    : `<a href="/eventos-atp/prevencion/${encodeURIComponent(prev.id)}" class="${styles.popupActionLink}">
        Ver Detalle y Asignar Recursos &rarr;
      </a>`;

  return `
    <div class="${styles.popupCard}">
      <div class="${styles.popupHeader} ${styles.popupHeaderWarning}">
        <strong class="${styles.popupCode} ${styles.popupCodeWarning}">${escapeHtml(prev.codigo)}</strong>
        <span class="${styles.popupBadge} ${obtenerClaseBadgePrioridad(prev.prioridad)}">
          ${escapeHtml(formatearPrioridad(prev.prioridad))}
        </span>
      </div>

      <div class="${styles.popupTitle}">${escapeHtml(prev.nombre)}</div>
      <div class="${styles.popupMuted}">
        <strong>Sector:</strong> ${escapeHtml(prev.sector) || 'Valdivia'}
        ${prev.direccionTexto ? `<br><strong>Dirección:</strong> ${escapeHtml(prev.direccionTexto)}` : ''}
        ${prev.puntoCritico ? `<br><strong>Punto Crítico:</strong> ${escapeHtml(prev.puntoCritico.codigo)}` : ''}
      </div>

      <div class="${styles.popupMetaBox} ${styles.popupMetaBoxWarning}">
        <strong>Patrulla Asignada:</strong>
        <span>${patrullaHtml}</span>
        ${prev.mision ? `<span>Misión: <strong>${escapeHtml(prev.mision.codigo)}</strong> (${escapeHtml(formatearEstado(prev.mision.estado))})</span>` : ''}
      </div>

      <div class="${styles.popupMuted}">
        <strong>Instrucciones:</strong>
        <div>${escapeHtml(prev.descripcion) || 'Sin instrucciones registradas'}</div>
      </div>

      <div class="${styles.popupMuted}">
        <strong>Insumos Despachados:</strong>
        <ul class="${styles.popupList}">
          ${recursosList}
        </ul>
      </div>
      ${enlaceDetalle}
      ${readOnly ? `<div class="${styles.popupReadOnlyFooter}">Vista de supervisión en solo lectura</div>` : ''}
    </div>
  `;
}

export function createRecuperacionPopupHtml(
  rec: EventoRecuperacionResponse | DetalleEventoRecuperacionResponse,
  options: { readOnly?: boolean } = {}
): string {
  const { readOnly = false } = options;
  const recursosList =
    rec.recursos && rec.recursos.length > 0
      ? rec.recursos
          .map(
            (r: { nombre?: string; cantidadAsignada?: number }) =>
              `<li class="${styles.popupListItem}"><strong>${escapeHtml(r.nombre) || 'Recurso'}:</strong> ${Number(r.cantidadAsignada) || 0} un.</li>`
          )
          .join('')
      : `<li class="${styles.popupListItem}">Sin recursos registrados</li>`;

  const enlaceDetalle = readOnly
    ? ''
    : `<a href="/eventos-atp/recuperacion/${encodeURIComponent(rec.id)}" class="${styles.popupActionLink}">
        Ver Detalle y Asignar Recursos &rarr;
      </a>`;

  return `
    <div class="${styles.popupCard}">
      <div class="${styles.popupHeader} ${styles.popupHeaderTeal}">
        <strong class="${styles.popupCode} ${styles.popupCodeTeal}">${escapeHtml(rec.codigo)}</strong>
        <span class="${styles.popupBadge} ${obtenerClaseBadgePrioridad(rec.prioridad)}">
          ${escapeHtml(formatearPrioridad(rec.prioridad))}
        </span>
      </div>

      <div class="${styles.popupTitle}">${escapeHtml(rec.nombre)}</div>
      <div class="${styles.popupMuted}">
        <strong>Sector:</strong> ${escapeHtml(rec.sector) || 'Valdivia'}
        ${rec.direccionTexto ? `<br><strong>Dirección:</strong> ${escapeHtml(rec.direccionTexto)}` : ''}
      </div>

      <div class="${styles.popupMetaBox} ${styles.popupMetaBoxSuccess}">
        <strong>Patrulla Asignada:</strong>
        <span>${escapeHtml(rec.patrulla?.nombre) || 'Patrulla'} (${escapeHtml(formatearEstado(rec.patrulla?.estado, 'En recuperación'))})</span>
        ${rec.mision ? `<span>Misión: <strong>${escapeHtml(rec.mision.codigo)}</strong> (${escapeHtml(formatearEstado(rec.mision.estado))})</span>` : ''}
      </div>

      ${
        rec.familiasAfectadas
          ? `<div class="${styles.popupMuted}">
              <strong>Familias Beneficiadas:</strong> ${Number(rec.familiasAfectadas) || 0}
            </div>`
          : ''
      }

      <div class="${styles.popupMuted}">
        <strong>Insumos Despachados:</strong>
        <ul class="${styles.popupList}">
          ${recursosList}
        </ul>
      </div>

      ${enlaceDetalle}
      ${readOnly ? `<div class="${styles.popupReadOnlyFooter}">Vista de supervisión en solo lectura</div>` : ''}
    </div>
  `;
}
