import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { useSimulatedSession } from '@/context/SimulatedSessionContext';

/**
 * Fuente única de permisos de Asistencia Social para la bandeja.
 *
 * Política Fail-Closed:
 * - Si existe AuthContext, la sesión simulada se ignora por completo.
 * - Durante la carga o sin sesión autenticada no se concede ningún permiso.
 * - Los permisos se evalúan exclusivamente por código; el rol no habilita atajos.
 * - Sin AuthContext (modo simulado) se respeta el fallback y los permisos
 *   personalizados/revocados almacenados para el perfil activo.
 */
export function usePermisosAsistenciaSocial() {
  const auth = useContext(AuthContext);
  const simulated = useSimulatedSession();

  const usandoAuth = auth !== null;
  const cargando = usandoAuth ? auth.cargando : Boolean(simulated.cargandoPermisos);

  const sesionLista = usandoAuth
    ? !auth.cargando && auth.estaAutenticado
    : !simulated.cargandoPermisos;

  const tienePermiso = (codigo: string): boolean => {
    if (!sesionLista) return false;
    if (usandoAuth) return auth.tienePermiso(codigo);
    return Boolean(simulated.hasPermission(codigo));
  };

  const puedeCrear = tienePermiso('asistencia_social:crear');
  const puedeGestionarFibe = tienePermiso('asistencia_social:fibe:gestionar');
  const puedeLeer =
    tienePermiso('asistencia_social:leer') ||
    puedeCrear ||
    puedeGestionarFibe;

  const usuarioId = usandoAuth
    ? (auth.usuario?.id ?? null)
    : (simulated.usuarioActivo?.id ?? null);

  const esAdmin = sesionLista
    ? usandoAuth
      ? auth.usuario?.rolCodigo === 'ADMIN' ||
        auth.usuario?.rolCodigo === 'ADMINISTRADOR' ||
        auth.usuario?.rolNombre === 'Administrador'
      : Boolean(simulated.usuarioActivo?.esAdmin) ||
        simulated.usuarioActivo?.rol === 'Administrador'
    : false;

  return {
    cargando,
    sesionLista,
    usuarioId,
    esAdmin,
    puedeLeer,
    puedeCrear,
    puedeAsignar: puedeCrear,
    puedeGestionarFibe,
  };
}
