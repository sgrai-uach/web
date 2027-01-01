'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { LogIn, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import styles from './HeaderUserWidget.module.css';

const emptySubscribe = () => () => {};

export default function HeaderUserWidget() {
  const pathname = usePathname();
  const { usuario, estaAutenticado, logout, cargando } = useAuth();

  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (pathname === '/login' || pathname?.startsWith('/login')) {
    return null;
  }

  if (!isClient || cargando) {
    return (
      <div className={styles.userWidget} aria-busy="true">
        <span className={styles.userName} style={{ opacity: 0.7 }}>
          Cargando sesión...
        </span>
      </div>
    );
  }

  if (!estaAutenticado || !usuario) {
    return (
      <Button
        href="/login"
        variant="primary"
        size="sm"
        icon={<LogIn size={15} />}
        className={styles.loginBtn}
        title="Iniciar sesión en SGRAI"
      >
        Iniciar Sesión
      </Button>
    );
  }

  const nombreCuadrante =
    usuario.cuadranteNombre || usuario.cuadranteId
      ? usuario.cuadranteNombre || obtenerNombreCuadrante(usuario.cuadranteId)
      : null;

  return (
    <div
      className={styles.userWidget}
      role="region"
      aria-label="Información de sesión del usuario autenticado"
    >
      <div className={styles.userInfo}>
        <div className={styles.userNameRow}>
          <span className={styles.userName} title={usuario.nombre}>
            {usuario.nombre}
          </span>
        </div>
        <div className={styles.userRoleRow}>
          <Chip variant="sage" size="sm" className={styles.userRoleChip}>
            {usuario.rolNombre}
          </Chip>
          {nombreCuadrante && (
            <span className={styles.userDelegation} title={nombreCuadrante}>
              &bull; {nombreCuadrante}
            </span>
          )}
        </div>
      </div>

      <Button
        type="button"
        onClick={logout}
        variant="ghost"
        size="sm"
        icon={<LogOut size={15} />}
        className={styles.logoutBtn}
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
      >
        Salir
      </Button>
    </div>
  );
}
