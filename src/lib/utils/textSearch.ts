/**
 * Normaliza un texto para búsquedas insensibles a tildes/diacríticos y mayúsculas.
 */
export function normalizarTextoBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Verifica si todos los términos (tokens separados por espacios) de la consulta
 * aparecen en el texto objetivo, sin distinguir tildes, mayúsculas ni orden.
 */
export function coincideBusquedaTexto(texto: string, consulta: string): boolean {
  const consultaNormalizada = normalizarTextoBusqueda(consulta);
  if (!consultaNormalizada) {
    return true;
  }
  const textoNormalizado = normalizarTextoBusqueda(texto);
  const tokens = consultaNormalizada.split(/\s+/).filter(Boolean);
  return tokens.every((token) => textoNormalizado.includes(token));
}
