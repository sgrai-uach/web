'use client';

import React from 'react';
import { Activity } from 'lucide-react';
import { ModalSectionCard } from '@/components/common/modal';
import Select from '@/components/ui/Select';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import type { EstadoOperativo } from '@/types/empleados';
import { ESTADOS_OPERATIVOS } from './BadgeEstadoOperativo';

interface EmpleadoDisponibilidadSectionProps {
  estadoOperativo: EstadoOperativo;
  setEstadoOperativo: (valor: EstadoOperativo) => void;
  esRolTerreno: boolean;
  disponibleTerreno: boolean;
  setDisponibleTerreno: (valor: boolean) => void;
  disabled?: boolean;
}

const ESTADOS_COMUNES: EstadoOperativo[] = ['disponible', 'descanso', 'licencia', 'inactivo'];
const ESTADOS_TERRENO: EstadoOperativo[] = ['en_mision', 'en_patrulla'];

/**
 * Sección de disponibilidad del funcionario (H11).
 *
 * - El "Estado Operativo" se muestra para todos los usuarios y se persiste en
 *   `usuario.estado_operativo`.
 * - "Disponible para terreno" sólo aplica a perfiles de terreno y corresponde a la
 *   capacidad (`personal.disponible_terreno`), no al estado.
 */
export default function EmpleadoDisponibilidadSection({
  estadoOperativo,
  setEstadoOperativo,
  esRolTerreno,
  disponibleTerreno,
  setDisponibleTerreno,
  disabled = false,
}: EmpleadoDisponibilidadSectionProps) {
  const opciones: EstadoOperativo[] = esRolTerreno
    ? [...ESTADOS_COMUNES.slice(0, 3), ...ESTADOS_TERRENO, 'inactivo']
    : ESTADOS_COMUNES;

  return (
    <ModalSectionCard
      title="3. Disponibilidad Operacional"
      icon={<Activity size={16} aria-hidden="true" />}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 'var(--space-4, 16px)',
        }}
      >
        <Select
          id="form-estado-operativo"
          label="Estado Operativo"
          requiredIndicator
          value={estadoOperativo}
          onChange={(e) => setEstadoOperativo(e.target.value as EstadoOperativo)}
          disabled={disabled}
        >
          {opciones.map((estado) => (
            <option key={estado} value={estado}>
              {ESTADOS_OPERATIVOS[estado]?.etiqueta ?? formatearEstado(estado)}
            </option>
          ))}
        </Select>

        {esRolTerreno && (
          <div style={{ display: 'flex', alignItems: 'center', paddingTop: 'var(--space-4, 16px)' }}>
            <label
              htmlFor="form-disponible-terreno"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: disabled ? 'not-allowed' : 'pointer',
              }}
            >
              <input
                id="form-disponible-terreno"
                type="checkbox"
                checked={disponibleTerreno}
                onChange={(e) => setDisponibleTerreno(e.target.checked)}
                disabled={disabled}
                style={{
                  width: '18px',
                  height: '18px',
                  accentColor: 'var(--color-accent-mint, #2E7D6B)',
                  borderRadius: 0,
                }}
              />
              <span
                style={{
                  fontSize: 'var(--font-size-base, 0.875rem)',
                  fontWeight: 700,
                  color: 'var(--color-charcoal, #3B3C43)',
                }}
              >
                Disponible para terreno
              </span>
            </label>
          </div>
        )}
      </div>
    </ModalSectionCard>
  );
}
