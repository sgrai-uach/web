'use client';

import React, { useState } from 'react';
import { Image as ImageIcon, FileText, Film } from 'lucide-react';
import type { AdjuntoEvidencia } from '@/types/misiones';
import { resolverUrlEvidencia } from '@/lib/utils/mediaUrl';
import { MisionEvidenciaLightbox } from './MisionEvidenciaLightbox';
import styles from '@/styles/mision-detalle.module.css';

interface MisionEvidenciasGalleryProps {
  adjuntos: AdjuntoEvidencia[];
  preparadaParaH43?: boolean;
  ocultarTitulo?: boolean;
  ocultarSiVacio?: boolean;
}

export const MisionEvidenciasGallery: React.FC<MisionEvidenciasGalleryProps> = ({
  adjuntos,
  preparadaParaH43 = false,
  ocultarTitulo = false,
  ocultarSiVacio = false,
}) => {
  const [adjuntoSeleccionado, setAdjuntoSeleccionado] = useState<AdjuntoEvidencia | null>(null);

  const formatTamano = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (!adjuntos || adjuntos.length === 0) {
    if (ocultarSiVacio) return null;
    return (
      <div className={styles.galeriaContenedor} data-testid="seccion-evidencias-h43">
        {!ocultarTitulo && (
          <span className={styles.galeriaTitulo}>
            <ImageIcon size={14} aria-hidden="true" />
            <span>Evidencia Adjunta:</span>
          </span>
        )}
        <p className={styles.textoVacioItalico}>
          Sin evidencias multimedia adjuntas
        </p>
        {preparadaParaH43 && (
          <p className={styles.textoVacioNota}>
            Sección de galería preparada para adjuntos fotográficos en terreno (HU-43).
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={styles.galeriaContenedor} data-testid="seccion-evidencias-h43">
      {!ocultarTitulo && (
        <span className={styles.galeriaTitulo}>
          <ImageIcon size={14} aria-hidden="true" />
          <span>Evidencias y Documentación en Terreno ({adjuntos.length}):</span>
        </span>
      )}

      <div className={styles.galeriaGrid}>
        {adjuntos.map((adj) => {
          const mediaUrl = resolverUrlEvidencia(adj.url);
          const esImagen = Boolean(mediaUrl) && adj.tipoMime.startsWith('image/');
          const esVideo = Boolean(mediaUrl) && adj.tipoMime.startsWith('video/');
          const esPdf = Boolean(mediaUrl) && adj.tipoMime === 'application/pdf';

          return (
            <div
              key={adj.id}
              className={styles.miniaturaCard}
              onClick={() => setAdjuntoSeleccionado(adj)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setAdjuntoSeleccionado(adj);
                }
              }}
              title={`Ver archivo ${adj.nombreArchivo} (${formatTamano(adj.tamanoBytes)})`}
            >
              <div className={styles.miniaturaImgBox}>
                {esImagen ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl}
                    alt={adj.nombreArchivo}
                    className={styles.miniaturaImg}
                    loading="lazy"
                  />
                ) : esVideo ? (
                  <>
                    <Film size={32} color="var(--color-charcoal, #3B3F45)" />
                    <span className={styles.miniaturaTipoBadge}>VIDEO</span>
                  </>
                ) : (
                  <>
                    <FileText size={32} color="var(--color-charcoal, #3B3F45)" />
                    {esPdf && <span className={styles.miniaturaTipoBadge}>PDF</span>}
                  </>
                )}
              </div>

              <div className={styles.miniaturaInfo}>
                <span className={styles.miniaturaNombre}>{adj.nombreArchivo}</span>
                <span className={styles.miniaturaPeso}>{formatTamano(adj.tamanoBytes)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <MisionEvidenciaLightbox
        adjunto={adjuntoSeleccionado}
        onCerrar={() => setAdjuntoSeleccionado(null)}
      />
    </div>
  );
};
