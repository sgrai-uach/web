import React from 'react';
import { Lock } from 'lucide-react';

interface PermisoItemRowProps {
  permiso: {
    id: string;
    codigo: string;
    nombre: string;
    descripcion?: string | null;
  };
  esUltimo: boolean;
  modoEdicion?: boolean;
  seleccionado?: boolean;
  bloqueado?: boolean;
  implicadoPor?: string[];
  onToggle?: (id: string) => void;
}

export default function PermisoItemRow({
  permiso,
  esUltimo,
  modoEdicion = false,
  seleccionado = true,
  bloqueado = false,
  implicadoPor = [],
  onToggle,
}: PermisoItemRowProps) {
  const esImplicado = !bloqueado && implicadoPor.length > 0;
  return (
    <div
      style={{
        padding: '0.875rem 1rem',
        borderBottom: esUltimo ? 'none' : '1px solid #EDF1F5',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '1rem',
        backgroundColor: modoEdicion && seleccionado ? '#FAFCFA' : 'transparent',
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ marginBottom: '0.25rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-charcoal, #3B3F45)' }}>
            {permiso.nombre}
          </span>
        </div>
        {permiso.descripcion && (
          <p style={{ fontSize: '0.8125rem', color: '#555555', lineHeight: '1.4', margin: 0 }}>
            {permiso.descripcion}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
        {modoEdicion ? (
          bloqueado ? (
            <>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'not-allowed' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-warning, #E65100)' }}>
                  Protegido
                </span>
                <input
                  type="checkbox"
                  checked={true}
                  disabled
                  style={{ width: '16px', height: '16px', borderRadius: 0, cursor: 'not-allowed' }}
                  aria-label={`Permiso ${permiso.nombre} protegido`}
                />
              </label>
              <span style={{ fontSize: '0.6875rem', color: 'var(--color-warning, #E65100)', display: 'inline-flex', alignItems: 'flex-start', gap: '4px' }}>
                <Lock size={12} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>No revocable</span>
              </span>
            </>
          ) : esImplicado ? (
            <>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'not-allowed' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-primary-teal-dark, #1F4552)' }}>
                  Incluido
                </span>
                <input
                  type="checkbox"
                  checked={true}
                  disabled
                  style={{ width: '16px', height: '16px', borderRadius: 0, cursor: 'not-allowed' }}
                  aria-label={`Permiso ${permiso.nombre} incluido automáticamente`}
                />
              </label>
              <span style={{ fontSize: '0.6875rem', color: '#455A64', display: 'inline-flex', alignItems: 'flex-start', gap: '4px', textAlign: 'right' }}>
                <Lock size={12} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Incluido por: {implicadoPor.join(', ')}</span>
              </span>
            </>
          ) : (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: seleccionado ? '#2E7D32' : '#888888' }}>
                {seleccionado ? 'Asignado' : 'Inactivo'}
              </span>
              <input
                type="checkbox"
                checked={Boolean(seleccionado)}
                onChange={() => onToggle?.(permiso.id)}
                style={{
                  cursor: 'pointer',
                  width: '16px',
                  height: '16px',
                  borderRadius: 0,
                  accentColor: 'var(--color-accent-mint, #2E7D6B)',
                }}
                aria-label={`Permiso ${permiso.nombre}`}
              />
            </label>
          )
        ) : (
          <label
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'default', opacity: 0.9 }}
          >
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2E7D32' }}>Asignado</span>
            <input
              type="checkbox"
              checked={true}
              disabled
              readOnly
              style={{ cursor: 'default', width: '16px', height: '16px', accentColor: 'var(--color-accent-mint, #2E7D6B)' }}
              aria-label={`Permiso ${permiso.nombre} asignado`}
            />
          </label>
        )}
      </div>
    </div>
  );
}
