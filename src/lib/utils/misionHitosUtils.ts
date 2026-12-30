import type { ChipVariant } from '@/components/ui/Chip';
import {
  esHitoTipologiaSinCambios,
  formatearHitoBitacora,
  limpiarDescripcionBitacora,
} from '@/lib/utils/estadoUtils';
import { obtenerConfigHito } from '@/lib/utils/misionHitos';
import type {
  MisionBitacoraHito,
  MisionHitoTimelineItem,
  RegistradoPorHito,
} from '@/types/misiones';

function obtenerTimestampOrden(creadoEn: string): number {
  const ms = Date.parse(creadoEn);
  return Number.isFinite(ms) ? ms : Number.NaN;
}

/**
 * Compara dos hitos cronológicos en orden ascendente determinista por (creadoEn ASC, id ASC).
 */
export function compararHitosCronologicos(
  a: Pick<MisionHitoTimelineItem, 'creadoEn' | 'id'>,
  b: Pick<MisionHitoTimelineItem, 'creadoEn' | 'id'>
): number {
  const msA = obtenerTimestampOrden(a.creadoEn);
  const msB = obtenerTimestampOrden(b.creadoEn);

  if (Number.isFinite(msA) && Number.isFinite(msB) && msA !== msB) {
    return msA - msB;
  }

  const cmpFecha = a.creadoEn.localeCompare(b.creadoEn);
  if (cmpFecha !== 0) {
    return cmpFecha;
  }

  return a.id.localeCompare(b.id);
}

/**
 * Deduplica hitos por `id` y los ordena ascendentemente por (creadoEn ASC, id ASC).
 */
export function ordenarYDeduplicarHitos(
  hitos: MisionHitoTimelineItem[]
): MisionHitoTimelineItem[] {
  const mapaPorId = new Map<string, MisionHitoTimelineItem>();
  for (const hito of hitos) {
    if (!hito || typeof hito.id !== 'string' || hito.id.trim() === '') continue;
    mapaPorId.set(hito.id, hito);
  }
  return Array.from(mapaPorId.values()).sort(compararHitosCronologicos);
}

/**
 * Inserta o actualiza un hito en la colección existente manteniendo unicidad por `id`
 * y orden cronológico ascendente (creadoEn ASC, id ASC).
 */
export function agregarHitoOrdenado(
  listaActual: MisionHitoTimelineItem[],
  nuevoHito: MisionHitoTimelineItem
): MisionHitoTimelineItem[] {
  if (!nuevoHito || typeof nuevoHito.id !== 'string' || nuevoHito.id.trim() === '') {
    return listaActual;
  }

  const mapaPorId = new Map<string, MisionHitoTimelineItem>();
  for (const item of listaActual) {
    mapaPorId.set(item.id, item);
  }
  mapaPorId.set(nuevoHito.id, nuevoHito);

  return Array.from(mapaPorId.values()).sort(compararHitosCronologicos);
}

/**
 * Valida y normaliza el payload del evento WebSocket `mision:hito_registrado`.
 * Retorna `null` si el payload no cumple la estructura mínima de `MisionHitoTimelineItem`.
 */
export function normalizarPayloadHitoRegistrado(
  rawPayload: unknown
): MisionHitoTimelineItem | null {
  if (!rawPayload || typeof rawPayload !== 'object') return null;

  const p = rawPayload as Record<string, unknown>;
  const candidato = (
    p.data && typeof p.data === 'object'
      ? p.data
      : p.datos && typeof p.datos === 'object'
        ? p.datos
        : p
  ) as Record<string, unknown>;

  const idHito =
    typeof candidato.id === 'string'
      ? candidato.id
      : typeof candidato.hitoId === 'string'
        ? candidato.hitoId
        : '';
  const creadoEn =
    typeof candidato.creadoEn === 'string'
      ? candidato.creadoEn
      : typeof candidato.registradoEn === 'string'
        ? candidato.registradoEn
        : '';

  if (
    idHito.trim() === '' ||
    typeof candidato.misionId !== 'string' ||
    candidato.misionId.trim() === '' ||
    typeof candidato.hito !== 'string' ||
    candidato.hito.trim() === '' ||
    creadoEn.trim() === ''
  ) {
    return null;
  }

  const registradoPorRaw =
    candidato.registradoPor && typeof candidato.registradoPor === 'object'
      ? (candidato.registradoPor as Record<string, unknown>)
      : null;

  const registradoPor: RegistradoPorHito | null =
    registradoPorRaw && typeof registradoPorRaw.nombre === 'string'
      ? {
          id: typeof registradoPorRaw.id === 'string' ? registradoPorRaw.id : '',
          nombre: registradoPorRaw.nombre,
          email:
            typeof registradoPorRaw.email === 'string' ? registradoPorRaw.email : null,
          rolNombre:
            typeof registradoPorRaw.rolNombre === 'string'
              ? registradoPorRaw.rolNombre
              : null,
        }
      : null;

  const latitud =
    typeof candidato.latitud === 'number' && Number.isFinite(candidato.latitud)
      ? candidato.latitud
      : null;
  const longitud =
    typeof candidato.longitud === 'number' && Number.isFinite(candidato.longitud)
      ? candidato.longitud
      : null;
  const tieneCoordenadas =
    typeof candidato.tieneCoordenadas === 'boolean'
      ? candidato.tieneCoordenadas && latitud !== null && longitud !== null
      : latitud !== null && longitud !== null;

  const fechaLocal =
    typeof candidato.fechaLocal === 'string' ? candidato.fechaLocal : '';
  const horaLocal =
    typeof candidato.horaLocal === 'string' ? candidato.horaLocal : '';
  const fechaHoraChile =
    typeof candidato.fechaHoraChile === 'string'
      ? candidato.fechaHoraChile
      : [fechaLocal, horaLocal].filter(Boolean).join(' ');

  return {
    id: idHito,
    misionId: candidato.misionId,
    hito: candidato.hito,
    etiqueta:
      typeof candidato.etiqueta === 'string' && candidato.etiqueta.trim() !== ''
        ? candidato.etiqueta
        : formatearHitoBitacora(candidato.hito),
    descripcion:
      typeof candidato.descripcion === 'string' ? candidato.descripcion : '',
    registradoPorId:
      typeof candidato.registradoPorId === 'string' ? candidato.registradoPorId : null,
    registradoPor,
    latitud,
    longitud,
    tieneCoordenadas,
    metadatos:
      candidato.metadatos && typeof candidato.metadatos === 'object'
        ? (candidato.metadatos as Record<string, unknown>)
        : null,
    creadoEn,
    fechaLocal,
    horaLocal,
    fechaHoraChile,
    zonaHoraria: 'America/Santiago',
  };
}

/**
 * Determina si un hito posee coordenadas geográficas válidas para visualizar o centrar en mapa.
 */
export function tieneCoordenadasValidasHito(
  hito: Pick<MisionHitoTimelineItem, 'tieneCoordenadas' | 'latitud' | 'longitud'>
): hito is MisionHitoTimelineItem & { latitud: number; longitud: number } {
  return (
    hito.tieneCoordenadas === true &&
    typeof hito.latitud === 'number' &&
    Number.isFinite(hito.latitud) &&
    typeof hito.longitud === 'number' &&
    Number.isFinite(hito.longitud)
  );
}

/**
 * Resuelve la variante semántica de `<Chip />` según el código de hito operativo.
 */
export function obtenerVarianteChipHito(codigoHito?: string | null): ChipVariant {
  const norm = (codigoHito || '').trim().toUpperCase();

  switch (norm) {
    case 'RECHAZADA':
    case 'MISION_RECHAZADA':
    case 'CANCELADA':
    case 'MISION_CANCELADA':
    case 'ABORTADA':
    case 'INCIDENTE_NO_ABORDABLE':
    case 'APOYO_SOLICITADO':
      return 'danger';

    case 'VERIFICACION_COMPLETADA':
    case 'VERIFICACION_FINALIZADA':
    case 'MITIGACION_CONCLUIDA':
    case 'MISION_CERRADA':
    case 'CIERRE_MISION':
    case 'MISION_COMPLETADA':
    case 'EVALUACION_FINALIZADA':
    case 'PATRULLA_LIBERADA':
      return 'success';

    case 'LLEGADA_TERRENO':
    case 'LLEGADA_A_SITIO':
    case 'MISION_ACEPTADA':
    case 'PATRULLA_EN_TRANSITO':
    case 'DESPLIEGUE_INICIO':
    case 'EN_RUTA':
    case 'REPORTE_PARCIAL':
    case 'PRIORIDAD_RECTIFICADA':
    case 'EVALUACION_INICIADA':
      return 'warning';

    case 'TIPOLOGIA_RECLASIFICADA':
    case 'TIPOLOGIA_CONFIRMADA':
    case 'PRIORIDAD_ASIGNADA':
    case 'REPORTE_VERIFICACION_CIERRE':
    case 'REASIGNACION_PATRULLA':
      return 'teal';

    case 'DESPACHADA':
    case 'MISION_DESPACHADA':
    case 'CUADRILLA_DESPACHADA':
      return 'info';

    case 'MISION_PLANIFICADA':
    case 'PLANIFICACION':
    default:
      return 'neutral';
  }
}

/**
 * Retorna la etiqueta legible en español del hito, priorizando la entregada por el servidor.
 */
export function obtenerEtiquetaHitoLegible(
  hito: Pick<MisionHitoTimelineItem, 'hito' | 'etiqueta'>
): string {
  if (typeof hito.etiqueta === 'string' && hito.etiqueta.trim() !== '') {
    return hito.etiqueta.trim();
  }
  return formatearHitoBitacora(hito.hito);
}

/**
 * Resuelve la fecha y hora local chilena (`America/Santiago`) desde los campos del contrato
 * o formateando `creadoEn` como respaldo en la zona horaria oficial chilena.
 */
export function formatearFechaHoraChileHito(
  hito: Pick<
    MisionHitoTimelineItem,
    'fechaHoraChile' | 'fechaLocal' | 'horaLocal' | 'creadoEn'
  >
): { fecha: string; hora: string; completa: string } {
  const fechaLocal = hito.fechaLocal?.trim() || '';
  const horaLocal = hito.horaLocal?.trim() || '';
  const fechaHoraChile = hito.fechaHoraChile?.trim() || '';

  if (fechaLocal && horaLocal) {
    return {
      fecha: fechaLocal,
      hora: horaLocal,
      completa: fechaHoraChile || `${fechaLocal} ${horaLocal}`,
    };
  }

  if (fechaHoraChile) {
    const partes = fechaHoraChile.split(/\s+/);
    return {
      fecha: fechaLocal || partes[0] || fechaHoraChile,
      hora: horaLocal || partes[1] || '',
      completa: fechaHoraChile,
    };
  }

  const ms = Date.parse(hito.creadoEn);
  if (Number.isFinite(ms)) {
    const fecha = new Date(ms);
    const partes = new Intl.DateTimeFormat('es-CL', {
      timeZone: 'America/Santiago',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(fecha);

    const getPart = (type: Intl.DateTimeFormatPartTypes) =>
      partes.find((p) => p.type === type)?.value || '';
    const f = `${getPart('day')}-${getPart('month')}-${getPart('year')}`;
    const h = `${getPart('hour')}:${getPart('minute')}:${getPart('second')}`;
    return {
      fecha: f,
      hora: h,
      completa: `${f} ${h}`.trim(),
    };
  }

  return {
    fecha: hito.creadoEn,
    hora: '',
    completa: hito.creadoEn,
  };
}

/**
 * Resuelve el nombre y rol legible del responsable del hito, con fallback institucional
 * cuando `registradoPor` es `null` (proceso automático del sistema o usuario no disponible).
 */
export function formatearResponsableHito(
  registradoPor: RegistradoPorHito | null | undefined
): { nombre: string; rol: string | null; esAutomatico: boolean } {
  if (!registradoPor || !registradoPor.nombre || registradoPor.nombre.trim() === '') {
    return {
      nombre: 'Sistema / Registro automático',
      rol: null,
      esAutomatico: true,
    };
  }

  return {
    nombre: registradoPor.nombre.trim(),
    rol:
      typeof registradoPor.rolNombre === 'string' && registradoPor.rolNombre.trim() !== ''
        ? registradoPor.rolNombre.trim()
        : null,
    esAutomatico: false,
  };
}

/**
 * Adapta los ítems de `bitacoraTiempos` del detalle de misión al formato estándar
 * de `MisionHitoTimelineItem` para renderizar `MisionTimeline` en modo estático.
 */
export function adaptarBitacoraATimelineItems(
  bitacora: MisionBitacoraHito[],
  misionId: string,
  tipoMision?: string | null
): MisionHitoTimelineItem[] {
  if (!Array.isArray(bitacora) || bitacora.length === 0) return [];

  const items: MisionHitoTimelineItem[] = bitacora.map((hito, index) => {
    const sinCambiosTipologia = esHitoTipologiaSinCambios(hito);
    const claveHito = (hito.codigoHito || hito.hito || '').trim();
    const config = obtenerConfigHito(claveHito, tipoMision);
    const tieneEtiquetaPersonalizada =
      Boolean(config.etiqueta) &&
      config.codigo !== 'EVENTO' &&
      config.etiqueta !== claveHito;

    const etiqueta = sinCambiosTipologia
      ? 'Tipología constatada en terreno (sin cambios)'
      : tieneEtiquetaPersonalizada
        ? config.etiqueta
        : formatearHitoBitacora(hito.hito);

    const descripcionLimpia = limpiarDescripcionBitacora(hito.descripcion || '');
    const descripcion = sinCambiosTipologia
      ? descripcionLimpia.replace(
          /^Tipolog[íi]a reclasificada en terreno a:/i,
          'Tipología confirmada en terreno sin modificaciones:'
        )
      : descripcionLimpia;

    const latitud =
      typeof hito.latitud === 'number' && Number.isFinite(hito.latitud)
        ? hito.latitud
        : null;
    const longitud =
      typeof hito.longitud === 'number' && Number.isFinite(hito.longitud)
        ? hito.longitud
        : null;
    const tieneCoordenadas = latitud !== null && longitud !== null;

    const nombreResponsable =
      hito.registradoPor?.nombre?.trim() || hito.registradoPorNombre?.trim() || '';
    const registradoPor: RegistradoPorHito | null = nombreResponsable
      ? {
          id: hito.registradoPor?.id || hito.registradoPorId || '',
          nombre: nombreResponsable,
          email: hito.registradoPor?.email ?? null,
          rolNombre: null,
        }
      : null;

    const creadoEn =
      hito.timestamp ||
      (hito.fecha && hito.hora ? `${hito.fecha}T${hito.hora}` : '') ||
      '';

    const fechaLocal = hito.fecha || '';
    const horaLocal = hito.hora || '';
    const fechaHoraChile = hito.timestamp
      ? formatearFechaHoraChileHito({
          creadoEn: hito.timestamp,
          fechaLocal: '',
          horaLocal: '',
          fechaHoraChile: '',
        }).completa
      : [fechaLocal, horaLocal].filter(Boolean).join(' ');

    return {
      id: hito.id || `bitacora-${index}-${creadoEn}`,
      misionId,
      hito: claveHito || 'EVENTO',
      etiqueta,
      descripcion,
      registradoPorId: hito.registradoPorId ?? hito.registradoPor?.id ?? null,
      registradoPor,
      latitud,
      longitud,
      tieneCoordenadas,
      metadatos: hito.metadatos ?? null,
      creadoEn,
      fechaLocal,
      horaLocal,
      fechaHoraChile,
      zonaHoraria: 'America/Santiago',
    };
  });

  return ordenarYDeduplicarHitos(items);
}

