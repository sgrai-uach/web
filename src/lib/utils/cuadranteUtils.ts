import { catalogosService } from '@/services/catalogosService';

export const NOMBRES_CUADRANTES_MAP: Record<string, string> = {
  '30000000-0000-4000-8000-000000000001': 'Cuadrante Norte',
  '30000000-0000-4000-8000-000000000002': 'Cuadrante Sur',
  '30000000-0000-4000-8000-000000000003': 'Cuadrante Costa',
  '30000000-0000-4000-8000-000000000004': 'Cuadrante Calle Calle',
  CUA_NORTE: 'Cuadrante Norte',
  CUA_SUR: 'Cuadrante Sur',
  CUA_COSTA: 'Cuadrante Costa',
  CUA_CALLE_CALLE: 'Cuadrante Calle Calle',
  cua_norte: 'Cuadrante Norte',
  cua_sur: 'Cuadrante Sur',
  cua_costa: 'Cuadrante Costa',
  cua_calle_calle: 'Cuadrante Calle Calle',
};

/**
 * Retorna el nombre legible de un cuadrante resolviendo dinámicamente contra
 * el catálogo cargado desde la API cuando recibe un UUID o código.
 */
export function obtenerNombreCuadrante(
  idOCodigoONombre?: string | null,
  fallback = ''
): string {
  if (!idOCodigoONombre || typeof idOCodigoONombre !== 'string') {
    return fallback;
  }

  const limpio = idOCodigoONombre.trim();
  if (!limpio) return fallback;

  const minuscula = limpio.toLowerCase();
  const catalogo = catalogosService.obtenerCuadrantesEnMemoria();
  const match = catalogo.find(
    (d) =>
      d.id.toLowerCase() === minuscula ||
      d.codigo.toLowerCase() === minuscula ||
      d.nombre.toLowerCase() === minuscula ||
      d.nombre.replace(/^cuadrante\s+/i, '').toLowerCase() === minuscula
  );

  if (match) {
    return match.nombre;
  }

  if (NOMBRES_CUADRANTES_MAP[limpio]) {
    return NOMBRES_CUADRANTES_MAP[limpio];
  }

  if (NOMBRES_CUADRANTES_MAP[minuscula]) {
    return NOMBRES_CUADRANTES_MAP[minuscula];
  }

  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(limpio)) {
    return fallback || 'Cuadrante';
  }

  return limpio;
}

/**
 * Formatea un cuadrante para subtítulos o cabeceras garantizando el prefijo
 * "Cuadrante " una única vez (evita "Cuadrante Cuadrante ...").
 */
export function formatearEtiquetaCuadrante(
  idOCodigoONombre?: string | null,
  fallback = 'Sin cuadrante asignado'
): string {
  const resuelto = obtenerNombreCuadrante(idOCodigoONombre, '');
  if (!resuelto) return fallback;
  return /^cuadrante\s+/i.test(resuelto) ? resuelto : `Cuadrante ${resuelto}`;
}
