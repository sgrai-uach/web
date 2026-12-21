'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import HeaderUserWidget from './HeaderUserWidget';
import styles from './AppHeader.module.css';

export default function AppHeader() {
  const pathname = usePathname();

  const getSectionTitle = () => {
    if (pathname.includes('/admin/patrullas/nuevo')) return 'Registro de Patrulla Verificadora';
    if (pathname.includes('/admin/patrullas')) return 'Patrullas Verificadoras';
    if (pathname.startsWith('/admin/recursos/nuevo')) return 'Registro de Nuevo Recurso';
    if (pathname.startsWith('/admin/recursos')) return 'Inventario Logístico';
    if (pathname.includes('/admin/roles-permisos')) return 'Roles y Permisos';
    if (pathname.includes('/admin/configuracion')) return 'Configuración del Sistema';
    if (pathname.includes('/admin/empleados')) return 'Gestión de Personal';
    if (pathname.startsWith('/callcenter/manual')) return 'Ingreso Manual';
    if (pathname.startsWith('/callcenter')) return 'Bandeja de Avisos';
    if (pathname.includes('/centro-incidentes')) return 'Centro de Mando';
    if (pathname.includes('/supervisor/mapa')) return 'Mapa Integral Comunal';
    if (pathname.includes('/gestion/dashboard') || pathname.startsWith('/dashboard')) return 'Dashboard y Reportes';
    if (pathname === '/gestion' || pathname.startsWith('/gestion/')) return 'Portal de Gestión';
    if (pathname.startsWith('/login')) return 'Autenticación Institucional';
    return 'Plataforma Operativa SGRAI';
  };

  return (
    <header className={styles.headerWrapper} role="banner">
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <div className={styles.sectionInfo}>
            <span className={styles.sectionTitle}>{getSectionTitle()}</span>
          </div>

          <div className={styles.headerRight}>
            <HeaderUserWidget />
          </div>
        </div>
      </div>
    </header>
  );
}
