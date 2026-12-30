'use client';

import React from 'react';
import { Calendar, Shield } from 'lucide-react';
import { ModalAlertBox, ModalSectionCard } from '@/components/common/modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import type { CatalogoItem } from '@/types/empleados';

interface EmpleadoCuentaRolSectionProps {
  rolId: string;
  setRolId: (val: string) => void;
  cuadranteId: string;
  setCuadranteId: (val: string) => void;
  esRolGlobal?: boolean;
  teniaCuadrante?: boolean;
  fechaIngreso: string;
  setFechaIngreso: (val: string) => void;
  activo: boolean;
  setActivo: (val: boolean) => void;
  fechaSalida: string;
  setFechaSalida: (val: string) => void;
  roles: CatalogoItem[];
  cuadrantes: CatalogoItem[];
  disabled?: boolean;
}

export default function EmpleadoCuentaRolSection({
  rolId,
  setRolId,
  cuadranteId,
  setCuadranteId,
  esRolGlobal = false,
  teniaCuadrante = false,
  fechaIngreso,
  setFechaIngreso,
  activo,
  setActivo,
  fechaSalida,
  setFechaSalida,
  roles,
  cuadrantes,
  disabled = false,
}: EmpleadoCuentaRolSectionProps) {
  const handleActivoChange = (checked: boolean) => {
    setActivo(checked);
    if (!checked && !fechaSalida) {
      setFechaSalida(new Date().toISOString().slice(0, 10));
    } else if (checked) {
      setFechaSalida('');
    }
  };

  return (
    <ModalSectionCard
      title="2. Cuenta de Usuario y Asignación Institucional"
      icon={<Shield size={16} aria-hidden="true" />}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 'var(--space-4, 16px)',
        }}
      >
        <Select
          id="form-rol"
          label="Rol y Privilegios"
          requiredIndicator
          searchable
          searchPlaceholder="Buscar rol..."
          value={rolId}
          onChange={(e) => setRolId(e.target.value)}
          required
          disabled={disabled}
          options={roles.map((r) => ({
            value: r.id,
            label: r.nombre,
          }))}
        />

        <Select
          id="form-cuadrante"
          label="Cuadrante Asignado"
          requiredIndicator={!esRolGlobal}
          searchable
          searchPlaceholder="Buscar cuadrante..."
          value={esRolGlobal ? '' : cuadranteId}
          onChange={(e) => setCuadranteId(e.target.value)}
          disabled={disabled || esRolGlobal}
          required={!esRolGlobal}
          error={
            !esRolGlobal && !cuadranteId
              ? 'Debe seleccionar un cuadrante antes de terminar la edición para este rol.'
              : undefined
          }
          helperText={
            esRolGlobal
              ? teniaCuadrante
                ? 'Este rol es global: al guardar se desvinculará el cuadrante actual.'
                : 'Este rol es global y no se asocia a un cuadrante específico.'
              : undefined
          }
          options={[
            {
              value: '',
              label: esRolGlobal
                ? 'No aplica (Rol Global)'
                : 'Seleccione un cuadrante municipal...',
            },
            ...cuadrantes.map((d) => ({
              value: d.id,
              label: d.nombre,
            })),
          ]}
        />

        <Input
          id="form-fecha-ingreso"
          label="Fecha de Ingreso Municipal"
          type="date"
          value={fechaIngreso}
          onChange={(e) => setFechaIngreso(e.target.value)}
          disabled={disabled}
        />

        <div style={{ display: 'flex', alignItems: 'center', paddingTop: 'var(--space-4, 16px)' }}>
          <label
            htmlFor="form-cuenta-activa"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: disabled ? 'not-allowed' : 'pointer' }}
          >
            <input
              id="form-cuenta-activa"
              type="checkbox"
              checked={activo}
              onChange={(e) => handleActivoChange(e.target.checked)}
              disabled={disabled}
              style={{
                width: '18px',
                height: '18px',
                accentColor: 'var(--color-primary-teal, #2D5E6E)',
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
              Cuenta de Usuario Activa
            </span>
          </label>
        </div>

        {!activo && (
          <div style={{ gridColumn: '1 / -1' }}>
            <ModalAlertBox
              variant="danger"
              icon={<Calendar size={16} aria-hidden="true" />}
              title="Fecha de Salida / Desvinculación"
            >
              Fecha de salida registrada:{' '}
              <strong>{fechaSalida || new Date().toISOString().slice(0, 10)}</strong>
            </ModalAlertBox>
          </div>
        )}
      </div>
    </ModalSectionCard>
  );
}
