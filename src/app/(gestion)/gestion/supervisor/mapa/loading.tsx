import React from 'react';

export default function SupervisorMapaLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        maxWidth: '1400px',
        margin: '0 auto',
        backgroundColor: 'var(--color-white, #FFFFFF)',
        border: '1px solid var(--border-color-neutral, #DFE3E8)',
        borderTop: '4px solid var(--color-primary-teal, #1B6F7D)',
        padding: '32px 24px',
        textAlign: 'center',
        color: 'var(--color-text-muted, #5F676E)',
        fontSize: '0.875rem',
      }}
    >
      Cargando vista cartográfica integral...
    </div>
  );
}

