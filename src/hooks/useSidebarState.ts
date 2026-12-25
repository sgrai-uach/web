'use client';

import { useState, useSyncExternalStore, useCallback } from 'react';
import { usePathname } from 'next/navigation';

export const SIDEBAR_STATE_KEY = 'sgrai_sidebar_manual_preference';
export const MANUAL_PREF_KEY = SIDEBAR_STATE_KEY;
export const HOME_OVERRIDE_KEY = 'sgrai_sidebar_home_override';
export const MOBILE_BREAKPOINT = 768;
const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_BREAKPOINT}px)`;

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('sgrai_sidebar_change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('sgrai_sidebar_change', callback);
  };
}

function subscribeMedia(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('resize', callback);
  const mediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia(MOBILE_MEDIA_QUERY)
      : null;
  if (mediaQuery?.addEventListener) {
    mediaQuery.addEventListener('change', callback);
  }
  return () => {
    window.removeEventListener('resize', callback);
    if (mediaQuery?.removeEventListener) {
      mediaQuery.removeEventListener('change', callback);
    }
  };
}

function getIsMobileSnapshot(): boolean {
  return typeof window !== 'undefined' && window.innerWidth <= MOBILE_BREAKPOINT;
}

function getIsMobileServerSnapshot(): boolean {
  return false;
}

export function useSidebarState() {
  const pathname = usePathname();
  const isGestionHome = pathname === '/gestion' || pathname === '/gestion/';
  const isMobile = useSyncExternalStore(
    subscribeMedia,
    getIsMobileSnapshot,
    getIsMobileServerSnapshot
  );
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const getSnapshot = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;

    // 1. Si existe preferencia manual guardada en cualquier módulo, respetarla siempre
    const manualPref = localStorage.getItem(SIDEBAR_STATE_KEY);
    if (manualPref === 'collapsed') {
      return true;
    }
    if (manualPref === 'expanded') {
      return false;
    }

    // 2. Si aún no hay preferencia guardada:
    // En la página de inicio del portal de gestión (/gestion), la barra inicia colapsada
    // En submódulos operativos, inicia expandida por defecto
    return isGestionHome;
  }, [isGestionHome]);

  const getServerSnapshot = useCallback((): boolean => {
    return isGestionHome;
  }, [isGestionHome]);

  const desktopCollapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const collapsed = isMobile ? !mobileExpanded : desktopCollapsed;

  const toggleCollapse = useCallback(() => {
    if (typeof window === 'undefined') return;

    if (isMobile) {
      setMobileExpanded((prev) => !prev);
      return;
    }

    const next = !desktopCollapsed;
    // Guardar siempre el último estado en localStorage sin importar en qué módulo se haya modificado
    localStorage.setItem(SIDEBAR_STATE_KEY, next ? 'collapsed' : 'expanded');

    window.dispatchEvent(new Event('sgrai_sidebar_change'));
  }, [isMobile, desktopCollapsed]);

  const closeMobile = useCallback(() => {
    setMobileExpanded(false);
  }, []);

  return { collapsed, toggleCollapse, isMobile, closeMobile };
}
