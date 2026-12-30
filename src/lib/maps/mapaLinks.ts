import { RUTA_MAPA_OPERATIVO, RUTA_MAPA_SUPERVISOR } from '@/lib/constants/routes';

export type TipoMapaDestino = 'integral' | 'operativo';

export interface PuntoEnfocadoUrl {
  latitud: number;
  longitud: number;
  etiqueta?: string;
}

export const ETIQUETA_MAPA_DESTINO: Record<TipoMapaDestino, string> = {
  integral: 'Mapa Integral',
  operativo: 'Mapa Operativo',
};

export function sonCoordenadasGeograficasValidas(latitud: number, longitud: number): boolean {
  return (
    Number.isFinite(latitud) &&
    Number.isFinite(longitud) &&
    latitud >= -90 &&
    latitud <= 90 &&
    longitud >= -180 &&
    longitud <= 180
  );
}

export function construirUrlMapaInterno(
  destino: TipoMapaDestino,
  opciones: { latitud: number; longitud: number; etiqueta?: string }
): string | null {
  const { latitud, longitud, etiqueta } = opciones;
  if (!sonCoordenadasGeograficasValidas(latitud, longitud)) {
    return null;
  }

  const rutaBaseCompleta = destino === 'operativo' ? RUTA_MAPA_OPERATIVO : RUTA_MAPA_SUPERVISOR;
  const [rutaBase, queryBase = ''] = rutaBaseCompleta.split('?');
  const params = new URLSearchParams(queryBase);

  params.set('lat', String(latitud));
  params.set('lng', String(longitud));

  const etiquetaLimpia = etiqueta?.trim().slice(0, 140);
  if (etiquetaLimpia) {
    params.set('etiqueta', etiquetaLimpia);
  }

  const qs = params.toString();
  return qs ? `${rutaBase}?${qs}` : rutaBase;
}

export function parsearPuntoEnfocadoDesdeSearchParams(
  searchParams: Pick<URLSearchParams, 'get'> | null | undefined
): PuntoEnfocadoUrl | null {
  if (!searchParams) return null;

  const latRaw = searchParams.get('lat')?.trim();
  const lngRaw = searchParams.get('lng')?.trim();
  if (!latRaw || !lngRaw) return null;

  const latitud = Number(latRaw);
  const longitud = Number(lngRaw);
  if (!sonCoordenadasGeograficasValidas(latitud, longitud)) {
    return null;
  }

  const etiquetaRaw = searchParams.get('etiqueta')?.trim().slice(0, 140);
  return {
    latitud,
    longitud,
    ...(etiquetaRaw ? { etiqueta: etiquetaRaw } : {}),
  };
}
