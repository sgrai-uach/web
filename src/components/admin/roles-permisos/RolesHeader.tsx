'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import RolesKpiCards from './header/RolesKpiCards';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import Button from '@/components/ui/Button';
import type { MetricasRoles } from '@/types/seguridad';
import {
  USUARIOS_SIMULADOS_SISTEMA as USUARIOS_SIMULADOS,
  type UsuarioSimulado,
} from '@/config/usuariosSimulados';
import styles from './RolesHeader.module.css';

export type { UsuarioSimulado, MetricasRoles };
export { USUARIOS_SIMULADOS };

interface RolesHeaderProps {
  usuarioActivo?: UsuarioSimulado;
  onCambiarUsuario?: (usuario: UsuarioSimulado) => void;
  metricas: MetricasRoles;
  tieneAcceso?: boolean;
  puedeCrear?: boolean;
  onCrearRol?: () => void;
}

export default function RolesHeader({
  metricas,
  tieneAcceso = true,
  puedeCrear = false,
  onCrearRol,
}: RolesHeaderProps) {
  return (
    <div className={styles.rolesHeaderWrapper}>
      {/* Breadcrumbs Institucionales */}
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/gestion' },
          { label: 'Roles y Permisos' },
        ]}
      />

      {/* Tarjeta de Título Institucional */}
      <PageTitleCard
        title="Roles y Permisos"
        badge={tieneAcceso ? `${metricas.totalPerfiles} perfiles` : undefined}
        description="Gestión y auditoría de matriz de privilegios y niveles de acceso para el personal municipal."
        actionSlot={
          tieneAcceso && puedeCrear && onCrearRol ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              icon={<Plus size={16} aria-hidden="true" />}
              onClick={onCrearRol}
            >
              Nuevo Rol
            </Button>
          ) : undefined
        }
      />

      {tieneAcceso && <RolesKpiCards metricas={metricas} />}
    </div>
  );
}
