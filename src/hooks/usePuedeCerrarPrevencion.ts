import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';

/**
 * Hook para evaluar si el usuario activo cuenta con el permiso institucional
 * 'prevencion:eventos:cerrar' o privilegios de Administrador (H78).
 * Política estrictamente Fail-Closed: ante ausencia de sesión o carga en curso, retorna false.
 */
export function usePuedeCerrarPrevencion(): boolean {
  const auth = useContext(AuthContext);
  const simulated = useContext(SimulatedSessionContext);

  if (auth) {
    if (auth.cargando) return false;
    if (auth.estaAutenticado && auth.usuario) {
      return (
        auth.tienePermiso('prevencion:eventos:cerrar') ||
        auth.usuario.rolCodigo === 'ADMIN' ||
        auth.usuario.rolCodigo === 'ADMINISTRADOR'
      );
    }
  }

  if (simulated?.usuarioActivo) {
    return (
      simulated.hasPermission('prevencion:eventos:cerrar') ||
      simulated.usuarioActivo.rol === 'Administrador' ||
      Boolean(simulated.usuarioActivo.esAdmin)
    );
  }

  return false;
}
