'use client';

import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import type { RolItem } from '@/types/seguridad';

interface ConfirmarEliminarRolModalProps {
  rol: RolItem | null;
  eliminando: boolean;
  onCerrar: () => void;
  onConfirmar: (rolId: string) => Promise<void>;
}

export default function ConfirmarEliminarRolModal({
  rol,
  eliminando,
  onCerrar,
  onConfirmar,
}: ConfirmarEliminarRolModalProps) {
  if (!rol) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        backgroundColor: 'rgba(20, 80, 90, 0.45)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !eliminando) onCerrar();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="eliminar-rol-title"
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #DFE3E8',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--color-danger, #D32F2F)',
            color: '#FFFFFF',
            padding: '0.9rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={18} aria-hidden="true" />
            <Heading as="h2" variant="h3" color="white" id="eliminar-rol-title" noMargin>
              Confirmar Eliminación
            </Heading>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCerrar}
            disabled={eliminando}
            aria-label="Cerrar"
            style={{ color: '#FFFFFF' }}
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>

        <div style={{ padding: '1.25rem', fontSize: '0.875rem', color: '#2B2B2B' }}>
          <p style={{ marginBottom: '0.75rem', lineHeight: 1.5 }}>
            ¿Está seguro de que desea eliminar el rol <strong>{rol.nombre}</strong>?
          </p>
          <p style={{ color: '#5F676E', fontSize: '0.8125rem', lineHeight: 1.45 }}>
            Esta acción eliminará el perfil y sus asignaciones de permisos de forma permanente. Si el rol tiene usuarios asignados, deberá reasignarlos antes de eliminarlo.
          </p>
        </div>

        <div
          style={{
            padding: '0.9rem 1.25rem',
            borderTop: '1px solid #DFE3E8',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
          }}
        >
          <Button type="button" variant="outline" onClick={onCerrar} disabled={eliminando}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={eliminando}
            onClick={() => onConfirmar(rol.id)}
          >
            <Trash2 size={16} aria-hidden="true" />
            {eliminando ? 'Eliminando...' : 'Eliminar Rol'}
          </Button>
        </div>
      </div>
    </div>
  );
}
