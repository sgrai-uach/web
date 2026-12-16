import { useContext } from 'react';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';
import { AuthContext } from '@/context/AuthContext';

function useTieneAlgunPermiso(permisos: string[], permitirAdmin = false): boolean {
  const simulated = useContext(SimulatedSessionContext);
  const auth = useContext(AuthContext);

  if (auth) {
    if (auth.cargando) return false;
    if (auth.estaAutenticado) {
      if (permitirAdmin && auth.usuario?.rolCodigo === 'ADMIN') return true;
      return permisos.some((p) => auth.tienePermiso(p));
    }
  }

  if (simulated) {
    if (simulated.usuarioActivo?.esAdmin) return true;
    return permisos.some((p) => simulated.hasPermission(p));
  }

  return false;
}

/**
 * Evalúa si el usuario activo tiene acceso al tablero Kanban de incidentes.
 */
export function usePuedeVerKanban(): boolean {
  return useTieneAlgunPermiso(['incidentes:kanban', 'misiones:asignar']);
}

/**
 * Evalúa si el usuario activo tiene acceso al Mapa Interactivo del Encargado (H19).
 * Requiere estrictamente el permiso RBAC 'incidentes:kanban' (o rol ADMIN).
 */
export function usePuedeVerMapaEncargado(): boolean {
  return useTieneAlgunPermiso(['incidentes:kanban'], true);
}

/**
 * Evalúa si el usuario activo cuenta con permiso para consultar operativos de recuperación (HU-73).
 */
export function usePuedeLeerRecuperacion(): boolean {
  return useTieneAlgunPermiso(['recuperacion:leer']);
}

/**
/**
 * Evalúa si el usuario activo cuenta con permiso para consultar eventos de prevención (HU-76).
 */
export function usePuedeLeerPrevencion(): boolean {
  return useTieneAlgunPermiso(['prevencion:eventos:leer']);
}

/**
 * Evalúa si el usuario activo puede monitorear telemetría GPS en tiempo real en el mapa (HU-70 / HU-49).
 * Requiere permiso 'geolocalizacion:mapa:leer' o 'misiones:leer' (o rol 'ADMIN').
 */
export function usePuedeLeerTelemetria(): boolean {
  return useTieneAlgunPermiso(['geolocalizacion:mapa:leer', 'misiones:leer'], true);
}

/**
 * Evalúa si el usuario activo puede consultar el listado comunal de incidentes en solo lectura (H47).
 * Requiere permiso 'incidentes:leer' (Supervisor), 'incidentes:kanban' (Encargado) o rol 'ADMIN'.
 */
export function usePuedeLeerIncidentesSupervisor(): boolean {
  return useTieneAlgunPermiso(['incidentes:leer', 'incidentes:kanban'], true);
}
