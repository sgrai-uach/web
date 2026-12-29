import { coincideBusquedaTexto, normalizarTextoBusqueda } from './textSearch';

export interface RecursoDetallesBuscables {
  patente?: string | null;
  numeroSerie?: string | null;
  marca?: string | null;
  modelo?: string | null;
  tipoCombustible?: string | null;
  numeroChasis?: string | null;
  [key: string]: unknown;
}

export interface RecursoBuscable {
  nombre: string;
  tipo?: string | null;
  clase?: string | null;
  tipoRecurso?: string | null;
  descripcion?: string | null;
  estado?: string | null;
  cuadranteNombre?: string | null;
  cuadrante?: { nombre?: string | null } | null;
  detalles?: RecursoDetallesBuscables | null;
}

function textoNoVacio(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

/**
 * Retorna un identificador técnico legible (`Patente: ...` o `Serie: ...`)
 * solo cuando existe en `detalles` y no está ya contenido en `nombre`.
 */
export function obtenerIdentificadorTecnicoRecurso(recurso: RecursoBuscable): string | null {
  const nombreNorm = normalizarTextoBusqueda(recurso.nombre);
  const patente = textoNoVacio(recurso.detalles?.patente);
  if (patente && !nombreNorm.includes(normalizarTextoBusqueda(patente))) {
    return `Patente: ${patente}`;
  }

  const numeroSerie = textoNoVacio(recurso.detalles?.numeroSerie);
  if (numeroSerie && !nombreNorm.includes(normalizarTextoBusqueda(numeroSerie))) {
    return `Serie: ${numeroSerie}`;
  }

  return null;
}

/**
 * Construye el texto indexable combinando el nombre y los metadatos técnicos
 * del recurso (patente, serie, marca, modelo, chasis, tipo, descripción, cuadrante).
 */
export function construirTextoBusquedaRecurso(recurso: RecursoBuscable): string {
  const detalles = recurso.detalles;
  const partes = [
    recurso.nombre,
    detalles?.patente,
    detalles?.numeroSerie,
    detalles?.marca,
    detalles?.modelo,
    detalles?.numeroChasis,
    detalles?.tipoCombustible,
    recurso.tipo,
    recurso.clase,
    recurso.tipoRecurso,
    recurso.descripcion,
    recurso.cuadranteNombre,
    recurso.cuadrante?.nombre,
    recurso.estado,
  ];

  return partes
    .map(textoNoVacio)
    .filter((item): item is string => item !== null)
    .join(' ');
}

/**
 * Verifica si un recurso coincide con la consulta del usuario evaluando
 * nombre y metadatos técnicos sin distinguir tildes, mayúsculas ni orden.
 */
export function coincideBusquedaRecurso(recurso: RecursoBuscable, consulta: string): boolean {
  return coincideBusquedaTexto(construirTextoBusquedaRecurso(recurso), consulta);
}
