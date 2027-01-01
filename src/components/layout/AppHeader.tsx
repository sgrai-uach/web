'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import HeaderUserWidget from './HeaderUserWidget';
import NotificacionesBellWidget from './NotificacionesBellWidget';
import UiScaleWidget from './UiScaleWidget';
import styles from './AppHeader.module.css';

export default function AppHeader() {
  const pathname = usePathname();

  const getSectionTitle = () => {
    if (pathname.includes('/admin/patrullas/nuevo')) return 'Registro de Patrulla Verificadora';
    if (pathname.includes('/admin/patrullas')) return 'Patrullas Verificadoras';
    if (pathname.includes('/admin/cuadrillas/nuevo')) return 'Registro de Cuadrilla';
    if (pathname.includes('/admin/cuadrillas')) return 'Cuadrillas Operativas';
    if (pathname.includes('/admin/recursos/nuevo')) return 'Registro de Nuevo Recurso';
    if (pathname.includes('/admin/recursos')) return 'Inventario Logístico';
    if (pathname.includes('/admin/puntos-criticos/nuevo')) return 'Nuevo Punto Crítico';
    if (pathname.includes('/admin/puntos-criticos')) return 'Puntos Críticos';
    if (pathname.includes('/admin/eventos-atp/nuevo')) return 'Nuevo Evento ATP';
    if (pathname.includes('/admin/eventos-atp')) return 'Eventos ATP';
    if (pathname.includes('/admin/roles-permisos') || pathname.includes('/roles-permisos')) return 'Roles y Permisos';
    if (pathname.includes('/admin/configuracion')) return 'Configuración del Sistema';
    if (pathname.includes('/admin/empleados') || pathname.includes('/empleados')) return 'Gestión de Personal';
    if (pathname.includes('/callcenter/manual')) return 'Ingreso Manual';
    if (pathname.includes('/callcenter')) return 'Bandeja de Avisos';
    if (pathname.includes('/centro-incidentes') || pathname.startsWith('/mando')) return 'Centro de Mando';
    if (pathname.includes('/eventos-atp/prevencion')) return 'Operativo de Prevención';
    if (pathname.includes('/eventos-atp/recuperacion')) return 'Operativo de Recuperación';
    if (pathname.includes('/asistente-social/personal')) return 'Equipo de Asistencia Social';
    if (pathname.includes('/asistente-social/nuevo')) return 'Nuevo Caso de Asistencia Social';
    if (pathname.includes('/asistente-social')) return 'Asistencia Social';
    if (pathname.includes('/supervisor/mapa')) return 'Mapa Integral Comunal';
    if (pathname.includes('/supervisor/incidentes')) return 'Incidentes Comunales';
    if (pathname.includes('/supervisor/misiones')) return 'Supervisión de Misiones';
    if (pathname.includes('/gestion/reportes')) return 'Reportes SENAPRED';
    if (pathname.includes('/gestion/dashboard') || pathname.startsWith('/dashboard')) return 'Dashboard y Reportes';
    if (pathname === '/gestion' || pathname.startsWith('/gestion/')) return 'Portal de Gestión';
    if (
      pathname.startsWith('/login') ||
      pathname.startsWith('/recuperar-contrasena') ||
      pathname.startsWith('/restablecer-contrasena')
    ) {
      return 'Autenticación Institucional';
    }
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
            <div
              className={styles.headerUtilities}
              role="group"
              aria-label="Controles de cabecera"
            >
              <NotificacionesBellWidget />
              <UiScaleWidget />
            </div>
            <HeaderUserWidget />
          </div>
        </div>
      </div>
    </header>
  );
}
