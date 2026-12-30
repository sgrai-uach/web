'use client';

import React from 'react';
import { Briefcase } from 'lucide-react';
import { ModalSectionCard } from '@/components/common/modal';
import Input from '@/components/ui/Input';

interface EmpleadoTerrenoSectionProps {
  especialidad: string;
  setEspecialidad: (val: string) => void;
  cargo: string;
  setCargo: (val: string) => void;
  especialidades: string[];
  cargos: string[];
  disabled?: boolean;
}

export default function EmpleadoTerrenoSection({
  especialidad,
  setEspecialidad,
  cargo,
  setCargo,
  especialidades,
  cargos,
  disabled = false,
}: EmpleadoTerrenoSectionProps) {
  return (
    <ModalSectionCard
      title="4. Especialización para Personal de Terreno"
      icon={<Briefcase size={16} aria-hidden="true" />}
      accent="teal"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 'var(--space-4, 16px)',
        }}
      >
        <div>
          <Input
            id="form-especialidad"
            label="Especialidad Operativa"
            type="text"
            list="datalist-especialidades"
            value={especialidad}
            onChange={(e) => setEspecialidad(e.target.value)}
            placeholder="Ej. Motosierrista, Conductor, Verificador..."
            disabled={disabled}
          />
          <datalist id="datalist-especialidades">
            {especialidades.map((esp) => (
              <option key={esp} value={esp} />
            ))}
          </datalist>
        </div>

        <div>
          <Input
            id="form-cargo"
            label="Cargo en Terreno"
            type="text"
            list="datalist-cargos"
            value={cargo}
            onChange={(e) => setCargo(e.target.value)}
            placeholder="Ej. Delegado de Cuadrilla, Brigadista..."
            disabled={disabled}
          />
          <datalist id="datalist-cargos">
            {cargos.map((cg) => (
              <option key={cg} value={cg} />
            ))}
          </datalist>
        </div>
      </div>
    </ModalSectionCard>
  );
}
