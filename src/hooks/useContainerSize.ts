'use client';

import { useEffect, useRef, useState } from 'react';

export interface ContainerSize {
  width: number;
  height: number;
}

/**
 * Observa las dimensiones reales de un contenedor mediante ResizeObserver
 * para renderizar gráficos SVG a escala 1:1 sin distorsión ni espacios muertos.
 */
export function useContainerSize(
  defaultWidth = 520,
  defaultHeight = 240
): {
  ref: React.RefObject<HTMLDivElement | null>;
  size: ContainerSize;
} {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<ContainerSize>({
    width: defaultWidth,
    height: defaultHeight,
  });

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || typeof ResizeObserver === 'undefined') {
      return;
    }

    const actualizar = (widthRaw: number, heightRaw: number) => {
      const nextWidth = Math.round(widthRaw);
      const nextHeight = Math.round(heightRaw);
      if (nextWidth <= 0 || nextHeight <= 0) {
        return;
      }

      setSize((prev) =>
        prev.width === nextWidth && prev.height === nextHeight
          ? prev
          : { width: nextWidth, height: nextHeight }
      );
    };

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      actualizar(entry.contentRect.width, entry.contentRect.height);
    });

    observer.observe(elemento);

    return () => {
      observer.disconnect();
    };
  }, []);

  return { ref, size };
}
