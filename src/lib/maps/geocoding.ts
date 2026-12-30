export interface Coordenadas {
  latitud: number;
  longitud: number;
}

export type FuenteGeocodificacion = 'nominatim' | 'sector' | 'sin_coincidencia';

export interface ResultadoGeocodificacion {
  coordenadas: Coordenadas | null;
  fuente: FuenteGeocodificacion;
  esAproximada: boolean;
  direccionResuelta: string | null;
}

// Coordenadas de respaldo por sectores y avenidas representativas de Valdivia
// (solo se usan ante fallo de red o indisponibilidad del backend).
const REFERENCIAS_VALDIVIA: Record<string, Coordenadas> = {
  picarte: { latitud: -39.8256, longitud: -73.2321 },
  alemania: { latitud: -39.8175, longitud: -73.2412 },
  teja: { latitud: -39.8089, longitud: -73.2534 },
  niebla: { latitud: -39.8667, longitud: -73.3986 },
  collico: { latitud: -39.8055, longitud: -73.2189 },
  animas: { latitud: -39.7995, longitud: -73.2356 },
  corvi: { latitud: -39.8312, longitud: -73.2285 },
  angachilla: { latitud: -39.8456, longitud: -73.2398 },
  costanera: { latitud: -39.8122, longitud: -73.2485 },
  ercilla: { latitud: -39.8221, longitud: -73.2388 },
  arauco: { latitud: -39.8164, longitud: -73.2443 },
  bueras: { latitud: -39.8198, longitud: -73.2435 },
  francia: { latitud: -39.8335, longitud: -73.2302 },
  centro: { latitud: -39.81422, longitud: -73.24589 },
};

const NOMBRES_SECTORES_VALDIVIA: Record<string, string> = {
  centro: 'Sector Centro',
  picarte: 'Avenida Ramón Picarte',
  alemania: 'Avenida Alemania',
  teja: 'Sector Isla Teja',
  niebla: 'Sector Niebla',
  collico: 'Sector Collico',
  animas: 'Sector Las Ánimas',
  corvi: 'Sector Corvi',
  angachilla: 'Sector Angachilla',
  costanera: 'Avenida Costanera Arturo Prat',
  ercilla: 'Calle Alonso de Ercilla',
  arauco: 'Calle Arauco',
  bueras: 'Calle Coronel Bueras',
  francia: 'Avenida Francia',
};

function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function resolverSectorLocalFallback(direccionLimpia: string): ResultadoGeocodificacion {
  const entradas = Object.entries(REFERENCIAS_VALDIVIA);
  for (const [clave, coord] of entradas) {
    const regex = new RegExp(`\\b${clave}\\b`, 'i');
    if (regex.test(direccionLimpia)) {
      return {
        coordenadas: coord,
        fuente: 'sector',
        esAproximada: true,
        direccionResuelta: `${NOMBRES_SECTORES_VALDIVIA[clave] ?? 'Valdivia'}, Valdivia`,
      };
    }
  }
  for (const [clave, coord] of entradas) {
    if (direccionLimpia.includes(clave)) {
      return {
        coordenadas: coord,
        fuente: 'sector',
        esAproximada: true,
        direccionResuelta: `${NOMBRES_SECTORES_VALDIVIA[clave] ?? 'Valdivia'}, Valdivia`,
      };
    }
  }
  return {
    coordenadas: null,
    fuente: 'sin_coincidencia',
    esAproximada: true,
    direccionResuelta: null,
  };
}

/**
 * Resuelve una dirección escrita a coordenadas geográficas en Valdivia
 * a través del endpoint same-origin `/api/geolocalizacion/geocodificar` (sgrai-api).
 * Solo usa referencias de sectores locales como respaldo ante errores de red.
 */
export async function geocodificarDireccionDetalladaEnValdivia(
  direccion: string
): Promise<ResultadoGeocodificacion> {
  const direccionLimpia = normalizarTexto(direccion);
  if (direccionLimpia.length < 3) {
    return {
      coordenadas: null,
      fuente: 'sin_coincidencia',
      esAproximada: true,
      direccionResuelta: null,
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const url = `/api/geolocalizacion/geocodificar?direccion=${encodeURIComponent(
      direccion.trim()
    )}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          latitud?: number | null;
          longitud?: number | null;
          fuente?: FuenteGeocodificacion;
          esAproximada?: boolean;
          direccionResuelta?: string | null;
        };
      };
      const data = json?.data;
      if (data) {
        const tieneCoords =
          typeof data.latitud === 'number' &&
          Number.isFinite(data.latitud) &&
          typeof data.longitud === 'number' &&
          Number.isFinite(data.longitud);
        return {
          coordenadas: tieneCoords
            ? {
                latitud: data.latitud as number,
                longitud: data.longitud as number,
              }
            : null,
          fuente: data.fuente ?? (tieneCoords ? 'nominatim' : 'sin_coincidencia'),
          esAproximada: Boolean(data.esAproximada),
          direccionResuelta: data.direccionResuelta ?? null,
        };
      }
    }
  } catch {
    clearTimeout(timeoutId);
  }

  return resolverSectorLocalFallback(direccionLimpia);
}

/**
 * Resuelve una dirección escrita a coordenadas geográficas en Valdivia.
 */
export async function geocodificarDireccionEnValdivia(
  direccion: string
): Promise<Coordenadas | null> {
  const resultado = await geocodificarDireccionDetalladaEnValdivia(direccion);
  return resultado.coordenadas;
}

/**
 * Resuelve una posición en el mapa (latitud, longitud) a una dirección legible en Valdivia
 * mediante el endpoint same-origin `/api/geolocalizacion/geocodificar-inversa` (sgrai-api).
 */
export async function geocodificacionInversaEnValdivia(
  latitud: number,
  longitud: number
): Promise<string | null> {
  if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const url = `/api/geolocalizacion/geocodificar-inversa?latitud=${encodeURIComponent(
      latitud
    )}&longitud=${encodeURIComponent(longitud)}`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          direccion?: string | null;
        };
      };
      if (json?.data?.direccion) {
        return json.data.direccion;
      }
    }
  } catch {
    clearTimeout(timeoutId);
  }

  // Fallback local de sector más cercano ante error de red
  let menorDistancia = Infinity;
  let sectorCercano = 'centro';

  for (const [clave, coord] of Object.entries(REFERENCIAS_VALDIVIA)) {
    const dist = Math.hypot(coord.latitud - latitud, coord.longitud - longitud);
    if (dist < menorDistancia) {
      menorDistancia = dist;
      sectorCercano = clave;
    }
  }

  const nombreSector = NOMBRES_SECTORES_VALDIVIA[sectorCercano] || 'Valdivia';
  return `${nombreSector}, Valdivia`;
}
