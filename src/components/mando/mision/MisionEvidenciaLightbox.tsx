'use client';

import React, { useEffect, useState } from 'react';
import { X, Download, FileText } from 'lucide-react';
import Button from '@/components/ui/Button';
import { resolverUrlEvidencia } from '@/lib/utils/mediaUrl';
import type { AdjuntoEvidencia } from '@/types/misiones';
import styles from '@/styles/mision-detalle.module.css';

interface MisionEvidenciaLightboxProps {
  adjunto: AdjuntoEvidencia | null;
  onCerrar: () => void;
}

export const MisionEvidenciaLightbox: React.FC<MisionEvidenciaLightboxProps> = ({
  adjunto,
  onCerrar,
}) => {
  const [pdfBlobState, setPdfBlobState] = useState<{ mediaUrl: string; blobUrl: string } | null>(null);

  useEffect(() => {
    if (!adjunto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onCerrar();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [adjunto, onCerrar]);

  const mediaUrl = adjunto ? resolverUrlEvidencia(adjunto.url) : '';
  const esPdf = Boolean(mediaUrl) && adjunto?.tipoMime === 'application/pdf';

  useEffect(() => {
    if (!esPdf || !mediaUrl) {
      return;
    }

    let activo = true;
    let objectUrl: string | null = null;
    const controller = new AbortController();

    const esUrlSeguraMismoOrigen = (() => {
      if (mediaUrl.startsWith('/') && !mediaUrl.startsWith('//')) return true;
      try {
        const parsed = new URL(mediaUrl, window.location.origin);
        return parsed.origin === window.location.origin;
      } catch {
        return false;
      }
    })();

    if (!esUrlSeguraMismoOrigen) {
      return;
    }

    fetch(mediaUrl, {
      credentials: 'include',
      headers: { 'X-Auth-Client': 'web' },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct && !ct.includes('application/pdf')) {
          return null;
        }
        const buf = await res.arrayBuffer();
        return new Blob([buf], { type: 'application/pdf' });
      })
      .then((blob) => {
        if (!activo || !blob || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setPdfBlobState({ mediaUrl, blobUrl: objectUrl });
      })
      .catch(() => {
        // Fallback a mediaUrl directo si fetch falla
      });

    return () => {
      activo = false;
      controller.abort();
      if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [esPdf, mediaUrl]);

  if (!adjunto) return null;

  const pdfSrc = pdfBlobState?.mediaUrl === mediaUrl ? pdfBlobState.blobUrl : mediaUrl;

  const formatTamano = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const esImagen = Boolean(mediaUrl) && adjunto.tipoMime.startsWith('image/');
  const esVideo = Boolean(mediaUrl) && adjunto.tipoMime.startsWith('video/');

  return (
    <div
      className={styles.lightboxOverlay}
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-label={`Visor de evidencia: ${adjunto.nombreArchivo}`}
    >
      <div className={styles.lightboxHeader} onClick={(e) => e.stopPropagation()}>
        <span className={styles.lightboxTitle}>
          {adjunto.nombreArchivo} ({formatTamano(adjunto.tamanoBytes)})
        </span>

        <button
          type="button"
          className={styles.lightboxCloseBtn}
          onClick={onCerrar}
          aria-label="Cerrar visor de evidencia"
          title="Cerrar visor (Esc)"
        >
          <X size={26} />
        </button>
      </div>

      <div className={styles.lightboxImgContainer} onClick={(e) => e.stopPropagation()}>
        {esImagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaUrl}
            alt={adjunto.nombreArchivo}
            className={styles.lightboxImg}
          />
        ) : esVideo ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <video
              controls
              preload="metadata"
              src={mediaUrl}
              className={styles.lightboxVideo}
              aria-label={adjunto.nombreArchivo}
            />
            <Button
              variant="primary"
              size="md"
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={adjunto.nombreArchivo}
              icon={<Download size={16} />}
            >
              <span>Descargar Video</span>
            </Button>
          </div>
        ) : esPdf ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <iframe
              src={pdfSrc}
              title={adjunto.nombreArchivo}
              className={styles.lightboxPdf}
            />
            <Button
              variant="primary"
              size="md"
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={adjunto.nombreArchivo}
              icon={<Download size={16} />}
            >
              <span>Descargar PDF</span>
            </Button>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: '#1E293B',
              padding: '2rem',
              color: '#FFFFFF',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <FileText size={48} />
            <p style={{ margin: 0, fontSize: '1rem' }}>{adjunto.nombreArchivo}</p>
            {mediaUrl ? (
              <Button
                variant="primary"
                size="md"
                href={mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={adjunto.nombreArchivo}
                icon={<Download size={16} />}
              >
                <span>Descargar Archivo</span>
              </Button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
