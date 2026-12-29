'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import MunicipalBrand from '@/components/common/MunicipalBrand';
import { useAuth } from '@/context/AuthContext';
import {
  construirUrlSupervisorConFiltros,
  esRutaModuloSupervision,
} from '@/types/supervisorFiltros';
import { NAV_GROUPS, type NavItem } from './navItems';
import styles from './AppSidebar.module.css';

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

export default function AppSidebar({
  collapsed,
  onToggleCollapse,
  isMobile = false,
  onCloseMobile,
}: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { usuario, tieneAlgunPermiso } = useAuth();

  const handleCloseMobile = React.useCallback(() => {
    if (onCloseMobile) {
      onCloseMobile();
    } else {
      onToggleCollapse();
    }
  }, [onCloseMobile, onToggleCollapse]);

  React.useEffect(() => {
    if (!isMobile || collapsed) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobile, collapsed, handleCloseMobile]);

  const visibleGroups = React.useMemo(() => {
    return NAV_GROUPS.map((group) => {
      const filteredItems = group.items.filter((item) => {
        // 1. Módulos públicos o sin permisos requeridos: visibles para todos
        if (item.publico || !item.requiredPermissions || item.requiredPermissions.length === 0) {
          return true;
        }
        // 2. Administrador total: acceso irrestricto
        if (usuario?.rolCodigo === 'ADMIN' || usuario?.rolCodigo === 'ADMINISTRADOR') {
          return true;
        }
        // 3. Ocultar enlaces exclusivamente comunales a roles restringidos por cuadrante
        if (item.soloGlobal && usuario?.rolEsGlobal === false) {
          return false;
        }
        // 4. Comprobar si el usuario posee al menos uno de los permisos requeridos
        return tieneAlgunPermiso(item.requiredPermissions);
      });

      return {
        ...group,
        items: filteredItems,
      };
    }).filter((group) => group.items.length > 0);
  }, [usuario, tieneAlgunPermiso]);

  const allVisibleItems = React.useMemo(
    () => visibleGroups.flatMap((g) => g.items),
    [visibleGroups]
  );

  const activeItemId = React.useMemo(() => {
    const matching = allVisibleItems.filter(
      (item) => pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`))
    );
    if (matching.length === 0) return null;
    return matching.sort((a, b) => b.href.length - a.href.length)[0].id;
  }, [allVisibleItems, pathname]);

  const isItemActive = (item: NavItem) => item.id === activeItemId;

  return (
    <>
      {!collapsed && (
        <>
          <div className={styles.mobileSpacer} aria-hidden="true" />
          <div
            className={styles.mobileBackdrop}
            data-testid="sidebar-mobile-backdrop"
            aria-hidden="true"
            onClick={handleCloseMobile}
          />
        </>
      )}
      <aside
        className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''}`}
        aria-label="Navegación principal de módulos"
      >
      <div className={styles.header}>
        {!collapsed && (
          <Link
            href="/gestion"
            className={styles.logoArea}
            title="Ir al Inicio de Gestión"
            onClick={() => {
              if (isMobile && !collapsed) handleCloseMobile();
            }}
          >
            <MunicipalBrand variant="vertical-white" size="xs" />
            <span className={styles.logoMeta}>
              <span className={styles.logoText}>SGRAI</span>
              <span className={styles.logoSubtitle}>DGRD Valdivia</span>
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          className={styles.toggleBtn}
          title={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
          aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
          aria-expanded={!collapsed}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className={styles.nav}>
        {visibleGroups.map((group, idx) => (
          <div key={group.id} className={styles.group}>
            {collapsed && idx > 0 && (
              <div
                className={styles.collapsedDivider}
                role="separator"
                aria-hidden="true"
              />
            )}
            {!collapsed && (
              <div className={styles.groupTitle}>{group.title}</div>
            )}
            <div>
              {group.items.map((item) => {
                const active = isItemActive(item);
                const IconComponent = item.icon;

                if (item.disabled) {
                  return (
                    <div
                      key={item.id}
                      className={`${styles.itemLink} ${styles.itemDisabled}`}
                      title={`${item.label} (Próximamente disponible)`}
                    >
                      <span className={styles.iconWrapper}>
                        <IconComponent size={18} />
                      </span>
                      {!collapsed && (
                        <>
                          <span className={styles.label}>{item.label}</span>
                          {item.badge && <span className={styles.badge}>{item.badge}</span>}
                        </>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(e) => {
                      if (isMobile && !collapsed) {
                        handleCloseMobile();
                      }
                      if (
                        typeof window !== 'undefined' &&
                        pathname !== item.href &&
                        esRutaModuloSupervision(pathname) &&
                        esRutaModuloSupervision(item.href) &&
                        window.location.search
                      ) {
                        const hrefPreservado = construirUrlSupervisorConFiltros(
                          item.href,
                          window.location.search
                        );
                        if (hrefPreservado !== item.href) {
                          e.preventDefault();
                          router.push(hrefPreservado);
                        }
                      }
                    }}
                    className={`${styles.itemLink} ${active ? styles.itemActive : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className={styles.iconWrapper}>
                      <IconComponent size={18} />
                    </span>
                    {!collapsed && (
                      <>
                        <span className={styles.label}>{item.label}</span>
                        {item.badge && <span className={styles.badge}>{item.badge}</span>}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <Link
          href="/"
          className={styles.portalLink}
          title="Cambiar de Portal — Selector Institucional"
          onClick={() => {
            if (isMobile && !collapsed) handleCloseMobile();
          }}
        >
          <Home size={17} className={styles.portalIcon} />
          {!collapsed && <span>Cambiar de Portal</span>}
        </Link>
      </div>
      </aside>
    </>
  );
}
