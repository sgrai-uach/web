/**
 * Tipos para catálogos de referencia (roles, cuadrantes, etc.)
 */

export interface CatalogoItem {
  id: string;
  codigo: string;
  nombre: string;
  esGlobal?: boolean;
  esTerreno?: boolean;
  puedeAccederTerreno?: boolean;
  color?: string;
  textura?: string;
}

export interface CatalogosResponse {
  roles: CatalogoItem[];
  cuadrantes: CatalogoItem[];
  especialidades: string[];
  cargos: string[];
}
