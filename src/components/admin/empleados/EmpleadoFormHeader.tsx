'use client';

import React from 'react';
import Chip from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import type { EmpleadoUsuario } from '@/types/empleados';
import { formatearRutVisual } from '@/lib/validations/rut';

interface EmpleadoFormHeaderProps {
  usuario: EmpleadoUsuario;
  esRolTerreno: boolean;
  mostrarTitulo?: boolean;
}

export default function EmpleadoFormHeader({
  usuario,
  esRolTerreno,
  mostrarTitulo = true,
}: EmpleadoFormHeaderProps) {
  return (
    <div
      style={{
        borderBottom: '2px solid var(--color-bg-light, #ECEFF3)',
        paddingBottom: '1rem',
        marginBottom: '1.25rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
      }}
    >
      <div>
        {mostrarTitulo && (
          <Heading as="h2" variant="h3" color="teal-dark" noMargin>
            Ficha de Modificación: {usuario.nombres} {usuario.apellidos}
          </Heading>
        )}
        <div
          style={{
            fontSize: '0.8125rem',
            color: 'var(--color-text-muted, #5F676E)',
            marginTop: mostrarTitulo ? '0.25rem' : 0,
          }}
        >
          RUT: {formatearRutVisual(usuario.rut)}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Chip size="sm" variant={usuario.usuario_activo ? 'success' : 'danger'}>
          {usuario.usuario_activo ? 'Cuenta Activa' : 'Cuenta Inactiva'}
        </Chip>
        {esRolTerreno && (
          <Chip size="sm" variant="info">
            Personal Operativo Terreno
          </Chip>
        )}
      </div>
    </div>
  );
}
