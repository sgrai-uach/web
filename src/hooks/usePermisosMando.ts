import { useContext } from 'react';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';
import { AuthContext } from '@/context/AuthContext';

function useTieneAlgunPermiso(permisos: string[], permitirAdmin = false): boolean {
  const simulated = useContext(SimulatedSessionContext);
  const auth = useContext(AuthContext);

  // Política Fail-Closed: nunca otorgar permisos durante la carga de sesión.
  if (auth?.cargando) {
    return false;
  }

  if (auth) {
    // Si existe AuthContext, la autorización depende exclusivamente de la sesión
    // real autenticada; sin sesión no se cae al perfil simulado por defecto.
    if (!auth.usuario || !auth.estaAutenticado) {
      return false;
    }
    const rolCodigo = auth.usuario.rolCodigo;
    if (permitirAdmin && (rolCodigo === 'ADMIN' || rolCodigo === 'ADMINISTRADOR')) {
      return true;
    }
    return permisos.some((p) => auth.tienePermiso(p));
  }

  // Fallback de sesión simulada únicamente cuando no hay AuthProvider y la
  // hidratación/permisos simulados ya finalizaron.
  if (!simulated || simulated.cargandoPermisos || !simulated.isMounted) {
    return false;
  }
  if (!simulated.usuarioActivo) {
    return false;
  }

  const esAdminSimulado =
    Boolean(simulated.usuarioActivo.esAdmin) ||
    simulated.usuarioActivo.rol === 'Administrador' ||
    simulated.usuarioActivo.rol === 'ADMIN' ||
    simulated.usuarioActivo.rol === 'ADMINISTRADOR';
  if (permitirAdmin && esAdminSimulado) {
    return true;
  }

  return permisos.some((p) => simulated.hasPermission(p));
}

/**
 * Evalúa si el usuario activo tiene acceso al tablero Kanban de incidentes.
 */
export function usePuedeVerKanban(): boolean {
  return useTieneAlgunPermiso(['incidentes:kanban', 'misiones:asignar']);
}

/**
 * Evalúa si el usuario activo cuenta con permiso para consultar el historial
 * de misiones finalizadas y sus informes técnicos (H24).
 */
export function usePuedeLeerMisiones(): boolean {
  return useTieneAlgunPermiso(['misiones:leer'], true);
}

/**
 * Evalúa si el usuario activo puede declarar formalmente un incidente como RESUELTO (HU-86).
 * Requiere el permiso específico `incidentes:kanban`; no basta con `misiones:asignar`.
 */
export function usePuedeResolverIncidente(): boolean {
  return useTieneAlgunPermiso(['incidentes:kanban'], true);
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

/**
 * Evalúa si el usuario activo puede derivar un incidente REPORTADO a su cuadrante territorial.
 */
export function usePuedeDerivarCuadrante(): boolean {
  return useTieneAlgunPermiso(['incidentes:derivar_cuadrante'], true);
}

/**
 * Evalúa si el usuario activo puede consultar solicitudes de apoyo de recursos.
 */
export function usePuedeLeerSolicitudesApoyo(): boolean {
  return useTieneAlgunPermiso(
    ['solicitudes_apoyo:leer', 'solicitudes_apoyo:crear', 'solicitudes_apoyo:gestionar'],
    true
  );
}

/**
 * Evalúa si el usuario activo puede enviar solicitudes de apoyo de recursos desde su cuadrante.
 */
export function usePuedeCrearSolicitudApoyo(): boolean {
  return useTieneAlgunPermiso(['solicitudes_apoyo:crear'], true);
}

/**
 * Evalúa si el usuario activo recibe y gestiona la bandeja centralizada de solicitudes de apoyo.
 */
export function usePuedeGestionarSolicitudesApoyo(): boolean {
  return useTieneAlgunPermiso(['solicitudes_apoyo:gestionar'], true);
}
