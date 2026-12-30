'use client';

import React from 'react';
import { User } from 'lucide-react';
import { ModalSectionCard } from '@/components/common/modal';
import Input from '@/components/ui/Input';
import { formatearRutEnVivo } from '@/lib/validations/rut';

interface EmpleadoDatosBasicosSectionProps {
  rut: string;
  setRut: (val: string) => void;
  nombres: string;
  setNombres: (val: string) => void;
  apellidos: string;
  setApellidos: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  telefono: string;
  setTelefono: (val: string) => void;
  disabled?: boolean;
}

export default function EmpleadoDatosBasicosSection({
  rut,
  setRut,
  nombres,
  setNombres,
  apellidos,
  setApellidos,
  email,
  setEmail,
  telefono,
  setTelefono,
  disabled = false,
}: EmpleadoDatosBasicosSectionProps) {
  return (
    <ModalSectionCard
      title="1. Información Personal y Contacto"
      icon={<User size={16} aria-hidden="true" />}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 'var(--space-4, 16px)',
        }}
      >
        <Input
          id="form-rut"
          label="RUT Funcionario"
          requiredIndicator
          type="text"
          required
          value={rut}
          onChange={(e) => setRut(formatearRutEnVivo(e.target.value))}
          placeholder="Ej. 12.345.678-5"
          disabled={disabled}
        />

        <Input
          id="form-nombres"
          label="Nombres"
          requiredIndicator
          type="text"
          required
          value={nombres}
          onChange={(e) => setNombres(e.target.value)}
          disabled={disabled}
        />

        <Input
          id="form-apellidos"
          label="Apellidos"
          requiredIndicator
          type="text"
          required
          value={apellidos}
          onChange={(e) => setApellidos(e.target.value)}
          disabled={disabled}
        />

        <Input
          id="form-email"
          label="Correo Institucional"
          requiredIndicator
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={disabled}
        />

        <Input
          id="form-telefono"
          label="Teléfono de Contacto"
          requiredIndicator
          type="tel"
          required
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="Ej. +56 9 1234 5678"
          disabled={disabled}
        />
      </div>
    </ModalSectionCard>
  );
}
