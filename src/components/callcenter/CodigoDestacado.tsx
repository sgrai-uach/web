'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import styles from './CodigoDestacado.module.css';

interface CodigoDestacadoProps {
  titulo: string;
  codigo: string;
  subtitulo: string;
  variant?: 'teal' | 'mint';
  copiable?: boolean;
}

export default function CodigoDestacado({
  titulo,
  codigo,
  subtitulo,
  variant = 'teal',
  copiable = false,
}: CodigoDestacadoProps) {
  const [copiado, setCopiado] = useState(false);

  const handleCopiar = async () => {
    if (!codigo || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Silencioso si el navegador bloquea el portapapeles
    }
  };

  return (
    <div className={`${styles.card} ${variant === 'mint' ? styles.cardMint : ''}`.trim()}>
      <div className={styles.titulo}>{titulo}</div>
      <div className={styles.codigoRow}>
        <div className={styles.codigo}>{codigo}</div>
        {copiable && (
          <button
            type="button"
            onClick={handleCopiar}
            className={styles.copyBtn}
            aria-label={`Copiar ${titulo}`}
            title={`Copiar ${titulo}`}
          >
            {copiado ? (
              <>
                <Check size={13} aria-hidden="true" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy size={13} aria-hidden="true" />
                <span>Copiar</span>
              </>
            )}
          </button>
        )}
      </div>
      <div className={styles.subtitulo}>{subtitulo}</div>
    </div>
  );
}
