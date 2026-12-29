'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const UI_SCALE_STORAGE_KEY = 'sgrai_ui_scale';
export const UI_SCALE_DEFAULT = 1 as const;

export type UiScalePreset = 0.9 | 1 | 1.1 | 1.25 | 1.4;

export interface UiScaleOption {
  value: UiScalePreset;
  label: string;
  percentage: string;
  description: string;
}

export const UI_SCALE_OPTIONS: readonly UiScaleOption[] = [
  {
    value: 0.9,
    label: 'Compacto',
    percentage: '90%',
    description: 'Mayor densidad de información en pantalla',
  },
  {
    value: 1,
    label: 'Estándar',
    percentage: '100%',
    description: 'Tamaño predeterminado del sistema',
  },
  {
    value: 1.1,
    label: 'Cómodo',
    percentage: '110%',
    description: 'Lectura ampliada para monitores de oficina',
  },
  {
    value: 1.25,
    label: 'Grande',
    percentage: '125%',
    description: 'Recomendado para pantallas Full HD / QHD grandes',
  },
  {
    value: 1.4,
    label: 'Pantalla amplia',
    percentage: '140%',
    description: 'Ideal para salas de mando o monitores 4K',
  },
] as const;

const VALID_SCALES = new Set<number>(UI_SCALE_OPTIONS.map((opt) => opt.value));

export function parseUiScale(raw: string | null): UiScalePreset {
  if (!raw) return UI_SCALE_DEFAULT;
  const parsed = Number(raw);
  if (Number.isFinite(parsed) && VALID_SCALES.has(parsed)) {
    return parsed as UiScalePreset;
  }
  return UI_SCALE_DEFAULT;
}

export function applyUiScaleToDocument(scale: UiScalePreset): void {
  if (typeof document === 'undefined') return;
  document.documentElement.style.setProperty('--ui-scale', String(scale));
  document.documentElement.dataset.uiScale = String(scale);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('resize'));
  }
}

export interface UiScaleContextValue {
  scale: UiScalePreset;
  setScale: (nextScale: UiScalePreset) => void;
  resetScale: () => void;
  isDefault: boolean;
  options: readonly UiScaleOption[];
}

const UiScaleContext = createContext<UiScaleContextValue | null>(null);

export function UiScaleProvider({ children }: { children: React.ReactNode }) {
  const [scale, setScaleState] = useState<UiScalePreset>(UI_SCALE_DEFAULT);

  // Sincroniza estado React con la preferencia guardada en localStorage tras montar (evita hydration mismatch)
  useEffect(() => {
    let saved: UiScalePreset = UI_SCALE_DEFAULT;
    try {
      saved = parseUiScale(window.localStorage.getItem(UI_SCALE_STORAGE_KEY));
    } catch {
      saved = UI_SCALE_DEFAULT;
    }

    applyUiScaleToDocument(saved);
    if (saved !== UI_SCALE_DEFAULT) {
      const raf = window.requestAnimationFrame(() => {
        setScaleState(saved);
      });
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, []);

  // Sincroniza cambios entre pestañas abiertas en el mismo navegador
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== UI_SCALE_STORAGE_KEY) return;
      const next = parseUiScale(event.newValue);
      setScaleState(next);
      applyUiScaleToDocument(next);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setScale = useCallback((nextScale: UiScalePreset) => {
    const validated = parseUiScale(String(nextScale));
    setScaleState(validated);
    applyUiScaleToDocument(validated);
    try {
      window.localStorage.setItem(UI_SCALE_STORAGE_KEY, String(validated));
    } catch {
      // Ignora restricciones de almacenamiento (modo privado estricto / cuota)
    }
  }, []);

  const resetScale = useCallback(() => {
    setScale(UI_SCALE_DEFAULT);
  }, [setScale]);

  const value = useMemo<UiScaleContextValue>(
    () => ({
      scale,
      setScale,
      resetScale,
      isDefault: scale === UI_SCALE_DEFAULT,
      options: UI_SCALE_OPTIONS,
    }),
    [scale, setScale, resetScale]
  );

  return <UiScaleContext.Provider value={value}>{children}</UiScaleContext.Provider>;
}

const FALLBACK_CONTEXT: UiScaleContextValue = {
  scale: UI_SCALE_DEFAULT,
  setScale: (nextScale: UiScalePreset) => {
    const validated = parseUiScale(String(nextScale));
    applyUiScaleToDocument(validated);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(UI_SCALE_STORAGE_KEY, String(validated));
      } catch {
        // Sin acción
      }
    }
  },
  resetScale: () => {
    applyUiScaleToDocument(UI_SCALE_DEFAULT);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(UI_SCALE_STORAGE_KEY, String(UI_SCALE_DEFAULT));
      } catch {
        // Sin acción
      }
    }
  },
  isDefault: true,
  options: UI_SCALE_OPTIONS,
};

export function useUiScale(): UiScaleContextValue {
  const ctx = useContext(UiScaleContext);
  return ctx ?? FALLBACK_CONTEXT;
}
