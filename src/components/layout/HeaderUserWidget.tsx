'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Check, LogIn, LogOut, Monitor, RotateCcw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUiScale } from '@/context/UiScaleContext';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import styles from './HeaderUserWidget.module.css';

const emptySubscribe = () => () => {};

export default function HeaderUserWidget() {
  const pathname = usePathname();
  const { usuario, estaAutenticado, logout, cargando } = useAuth();
  const { scale, setScale, resetScale, isDefault, options } = useUiScale();
  const [scaleMenuOpen, setScaleMenuOpen] = useState(false);
  const scaleMenuRef = useRef<HTMLDivElement>(null);

  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!scaleMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (scaleMenuRef.current && !scaleMenuRef.current.contains(event.target as Node)) {
        setScaleMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setScaleMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [scaleMenuOpen]);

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
        icon={<LogIn size={14} />}
        className={styles.loginBtn}
        title="Iniciar sesión en SGRAI"
      >
        Iniciar Sesión
      </Button>
    );
  }

  const porcentajeActual = `${Math.round(scale * 100)}%`;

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
          <Chip variant="sage" size="sm">
            {usuario.rolNombre}
          </Chip>
          {(usuario.cuadranteNombre || usuario.cuadranteId) && (
            <span className={styles.userDelegation}>
              &bull; {usuario.cuadranteNombre || obtenerNombreCuadrante(usuario.cuadranteId)}
            </span>
          )}
        </div>
      </div>

      <div className={styles.scaleControl} ref={scaleMenuRef}>
        <button
          type="button"
          className={styles.scaleTrigger}
          onClick={() => setScaleMenuOpen((prev) => !prev)}
          aria-label="Ajustar escala de pantalla"
          aria-expanded={scaleMenuOpen}
          aria-haspopup="menu"
          title={`Escala actual: ${porcentajeActual} (guardada en este navegador)`}
        >
          <Monitor size={13} aria-hidden="true" />
          <span>{porcentajeActual}</span>
        </button>

        {scaleMenuOpen && (
          <div className={styles.scalePopover} role="menu" aria-label="Opciones de escala">
            <div className={styles.scalePopoverHeader}>
              <span>Escala de pantalla</span>
            </div>
            {options.map((opt) => {
              const isActive = scale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  className={`${styles.scaleOption} ${isActive ? styles.scaleOptionActive : ''}`.trim()}
                  onClick={() => {
                    setScale(opt.value);
                    setScaleMenuOpen(false);
                  }}
                >
                  <span className={styles.scaleOptionText}>
                    <strong>{opt.percentage}</strong> {opt.label}
                  </span>
                  {isActive && <Check size={13} aria-hidden="true" />}
                </button>
              );
            })}
            <div className={styles.scalePopoverFooter}>
              <span className={styles.scaleHint}>Guardado solo en este navegador</span>
              {!isDefault && (
                <button
                  type="button"
                  className={styles.scaleResetBtn}
                  onClick={() => {
                    resetScale();
                    setScaleMenuOpen(false);
                  }}
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>Restablecer (100%)</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <Button
        type="button"
        onClick={logout}
        variant="ghost"
        size="sm"
        icon={<LogOut size={13} />}
        className={styles.logoutBtn}
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
      >
        Salir
      </Button>
    </div>
  );
}
