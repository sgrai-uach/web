/**
 * Servicio para consulta de catálogos generales (roles, cuadrantes, cargos y especialidades).
 */

import apiClient from '@/lib/api/client';
import type { CatalogoItem, CatalogosResponse } from '@/types/catalogos';

export const CUADRANTES_FALLBACK: CatalogoItem[] = [
  {
    id: '30000000-0000-4000-8000-000000000001',
    codigo: 'CUA_NORTE',
    nombre: 'Cuadrante Norte',
    color: '#1B6F7D',
    textura: 'DIAGONAL_DER',
  },
  {
    id: '30000000-0000-4000-8000-000000000002',
    codigo: 'CUA_SUR',
    nombre: 'Cuadrante Sur',
    color: '#2E7D32',
    textura: 'CUADRICULA',
  },
  {
    id: '30000000-0000-4000-8000-000000000003',
    codigo: 'CUA_COSTA',
    nombre: 'Cuadrante Costa',
    color: '#0284C7',
    textura: 'PUNTOS',
  },
  {
    id: '30000000-0000-4000-8000-000000000004',
    codigo: 'CUA_CALLE_CALLE',
    nombre: 'Cuadrante Calle Calle',
    color: '#D97706',
    textura: 'DIAGONAL_IZQ',
  },
];

export const NOMBRES_CUADRANTES_ESTANDAR = [
  'Cuadrante Norte',
  'Cuadrante Sur',
  'Cuadrante Costa',
  'Cuadrante Calle Calle',
] as const;

export function normalizarNombreCuadrante(texto?: string | null): string {
  if (!texto) return '';
  return texto.trim();
}

let catalogosCache: CatalogosResponse | null = null;
let promiseEnCurso: Promise<CatalogosResponse> | null = null;
const listeners = new Set<() => void>();

export function suscribirActualizacionCatalogos(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function invalidarCacheCatalogos(): void {
  catalogosCache = null;
  promiseEnCurso = null;
  listeners.forEach((cb) => cb());
}

export const catalogosService = {
  async getCatalogos(forzarRecarga: boolean = false): Promise<CatalogosResponse> {
    if (catalogosCache && !forzarRecarga) {
      return catalogosCache;
    }

    if (promiseEnCurso && !forzarRecarga) {
      return promiseEnCurso;
    }

    promiseEnCurso = (async () => {
      try {
        const { data, error } = await apiClient.GET('/api/catalogos');

        if (error || !data?.data) {
          return {
            roles: [],
            cuadrantes: CUADRANTES_FALLBACK,
            especialidades: [],
            cargos: [],
          };
        }

        const raw = data.data as unknown as {
          roles?: CatalogoItem[];
          cuadrantes?: CatalogoItem[];
          especialidades?: string[];
          cargos?: string[];
        };

        const cuadrantesNormalizados: CatalogoItem[] = (raw.cuadrantes || []).map((d) => ({
          id: d.id,
          codigo: d.codigo,
          nombre: normalizarNombreCuadrante(d.nombre),
          color: d.color,
          textura: d.textura,
        }));

        const respuesta: CatalogosResponse = {
          roles: raw.roles || [],
          cuadrantes:
            cuadrantesNormalizados.length > 0
              ? cuadrantesNormalizados
              : CUADRANTES_FALLBACK,
          especialidades: raw.especialidades || [],
          cargos: raw.cargos || [],
        };

        catalogosCache = respuesta;
        return respuesta;
      } catch {
        return {
          roles: [],
          cuadrantes: CUADRANTES_FALLBACK,
          especialidades: [],
          cargos: [],
        };
      } finally {
        promiseEnCurso = null;
      }
    })();

    return promiseEnCurso;
  },

  obtenerCuadrantesEnMemoria(): CatalogoItem[] {
    return catalogosCache?.cuadrantes ?? CUADRANTES_FALLBACK;
  },

  resolverCuadranteId(nombre: string, listaCuadrantes?: CatalogoItem[]): string | undefined {
    if (!nombre || nombre === 'TODAS' || nombre === 'TODOS') return undefined;
    const items = listaCuadrantes || catalogosCache?.cuadrantes || CUADRANTES_FALLBACK;
    const nombreNorm = normalizarNombreCuadrante(nombre).toLowerCase();
    const sinPrefijo = nombreNorm.replace(/^cuadrante\s+/i, '');
    const encontrada = items.find(
      (d) =>
        normalizarNombreCuadrante(d.nombre).toLowerCase() === nombreNorm ||
        normalizarNombreCuadrante(d.nombre).toLowerCase().replace(/^cuadrante\s+/i, '') === sinPrefijo ||
        d.codigo.toLowerCase() === nombre.toLowerCase() ||
        d.id.toLowerCase() === nombreNorm
    );
    return encontrada?.id;
  },

  resolverCuadranteNombre(id: string, listaCuadrantes?: CatalogoItem[]): string | undefined {
    if (!id) return undefined;
    const items = listaCuadrantes || catalogosCache?.cuadrantes || CUADRANTES_FALLBACK;
    const encontrada = items.find((d) => d.id === id);
    return encontrada ? normalizarNombreCuadrante(encontrada.nombre) : undefined;
  },

  obtenerCuadrantePorId(id?: string, listaCuadrantes?: CatalogoItem[]): CatalogoItem | undefined {
    if (!id) return undefined;
    const items = listaCuadrantes || catalogosCache?.cuadrantes || CUADRANTES_FALLBACK;
    const idNorm = normalizarNombreCuadrante(id).toLowerCase();
    const sinPrefijo = idNorm.replace(/^cuadrante\s+/i, '');
    const encontrada = items.find(
      (d) =>
        d.id === id ||
        d.codigo.toLowerCase() === id.toLowerCase() ||
        normalizarNombreCuadrante(d.nombre).toLowerCase() === idNorm ||
        normalizarNombreCuadrante(d.nombre).toLowerCase().replace(/^cuadrante\s+/i, '') === sinPrefijo
    );
    if (encontrada) {
      return {
        ...encontrada,
        nombre: normalizarNombreCuadrante(encontrada.nombre),
      };
    }
    return undefined;
  },

  limpiarCacheParaPruebas(): void {
    catalogosCache = null;
    promiseEnCurso = null;
  },
};

export async function getCatalogos(forzarRecarga: boolean = false): Promise<CatalogosResponse> {
  return catalogosService.getCatalogos(forzarRecarga);
}

export function obtenerCuadrantePorId(
  id?: string,
  listaCuadrantes?: CatalogoItem[]
): CatalogoItem | undefined {
  return catalogosService.obtenerCuadrantePorId(id, listaCuadrantes);
}
