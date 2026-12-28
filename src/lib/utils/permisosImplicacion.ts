import type { PermisoCatalogoItem } from '@/types/seguridad';

export const CODIGO_PERMISO_TERRENO_ACCEDER = 'terreno:app:acceder';

/**
 * Calcula el cierre transitivo de los permisos seleccionados a partir de
 * `subpermisosIds` en el catálogo y construye el mapa `implicadoPor`
 * indicando qué permisos padres actualmente seleccionados implican cada subpermiso.
 */
export function calcularImplicacionesPermisos(
  seleccionadosIds: Iterable<string>,
  catalogo: PermisoCatalogoItem[]
): {
  todosActivos: Set<string>;
  implicadoPor: Map<string, string[]>;
} {
  const porId = new Map<string, PermisoCatalogoItem>();
  for (const item of catalogo) {
    porId.set(item.id, item);
  }

  const seleccionadosSet = new Set(seleccionadosIds);
  const todosActivos = new Set<string>(seleccionadosSet);
  const implicadoPor = new Map<string, string[]>();

  for (const padreId of seleccionadosSet) {
    const padre = porId.get(padreId);
    if (!padre) continue;

    // Recorrido BFS por subpermisos con protección contra ciclos
    const visitados = new Set<string>([padreId]);
    const cola = [...(padre.subpermisosIds ?? [])];

    while (cola.length > 0) {
      const hijoId = cola.shift()!;
      if (!hijoId || visitados.has(hijoId)) continue;
      visitados.add(hijoId);
      todosActivos.add(hijoId);

      const listaPadres = implicadoPor.get(hijoId) ?? [];
      if (!listaPadres.includes(padre.nombre)) {
        listaPadres.push(padre.nombre);
        implicadoPor.set(hijoId, listaPadres);
      }

      const hijo = porId.get(hijoId);
      if (hijo?.subpermisosIds) {
        for (const nietoId of hijo.subpermisosIds) {
          if (nietoId && !visitados.has(nietoId)) {
            cola.push(nietoId);
          }
        }
      }
    }
  }

  return { todosActivos, implicadoPor };
}

/**
 * Aplica el toggle de un permiso manteniendo el cierre transitivo:
 * - Al marcar un permiso padre, agrega todos sus subpermisos transitivos.
 * - Al desmarcar un permiso padre, remueve el permiso (y sus subpermisos que no
 *   queden implicados por ningún otro permiso padre aún seleccionado).
 * - Impide desmarcar un subpermiso que sigue implicado por un padre activo.
 */
export function aplicarToggleConImplicaciones(
  seleccionadosActuales: Set<string>,
  permisoId: string,
  catalogo: PermisoCatalogoItem[],
  bloqueados: Set<string> = new Set()
): Set<string> {
  if (bloqueados.has(permisoId)) return seleccionadosActuales;

  const { implicadoPor } = calcularImplicacionesPermisos(seleccionadosActuales, catalogo);

  if (seleccionadosActuales.has(permisoId)) {
    // No permitir desmarcar si sigue implicado por otro padre seleccionado
    if ((implicadoPor.get(permisoId)?.length ?? 0) > 0) {
      return seleccionadosActuales;
    }

    const sinPadre = new Set(seleccionadosActuales);
    sinPadre.delete(permisoId);

    // Remover hijos que formaban parte del cierre de este padre y recalcular implicaciones
    // desde los permisos restantes (así otro padre independiente conserva sus subpermisos)
    const porId = new Map(catalogo.map((p) => [p.id, p]));
    const cola = [...(porId.get(permisoId)?.subpermisosIds ?? [])];
    const visitados = new Set<string>([permisoId]);
    while (cola.length > 0) {
      const h = cola.shift()!;
      if (!h || visitados.has(h)) continue;
      visitados.add(h);
      if (!bloqueados.has(h)) {
        sinPadre.delete(h);
      }
      for (const nieto of porId.get(h)?.subpermisosIds ?? []) {
        if (nieto && !visitados.has(nieto)) cola.push(nieto);
      }
    }

    return calcularImplicacionesPermisos(sinPadre, catalogo).todosActivos;
  }

  const conPadre = new Set(seleccionadosActuales);
  conPadre.add(permisoId);
  return calcularImplicacionesPermisos(conPadre, catalogo).todosActivos;
}

/**
 * Determina si el conjunto de permisos seleccionados habilita acceso a la App de Terreno.
 */
export function tieneAccesoAppTerreno(
  permisos: Iterable<{ id?: string; codigo?: string } | string>,
  catalogo?: PermisoCatalogoItem[]
): boolean {
  const ids = new Set<string>();
  for (const item of permisos) {
    if (typeof item === 'string') {
      if (item === CODIGO_PERMISO_TERRENO_ACCEDER) return true;
      ids.add(item);
    } else {
      if (item.codigo === CODIGO_PERMISO_TERRENO_ACCEDER) return true;
      if (item.id) ids.add(item.id);
    }
  }

  if (catalogo && catalogo.length > 0) {
    const { todosActivos } = calcularImplicacionesPermisos(ids, catalogo);
    const permisoTerreno = catalogo.find((p) => p.codigo === CODIGO_PERMISO_TERRENO_ACCEDER);
    if (permisoTerreno && todosActivos.has(permisoTerreno.id)) {
      return true;
    }
  }

  return false;
}
