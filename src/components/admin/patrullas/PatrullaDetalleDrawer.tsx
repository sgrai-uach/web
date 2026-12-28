'use client';

import React, { useMemo } from 'react';
import {
  Car,
  CheckCircle2,
  Clock,
  Compass,
  Activity,
  ShieldAlert,
  XCircle,
  UserCheck,
  Shield,
} from 'lucide-react';
import Chip from '@/components/ui/Chip';
import {
  DetailDrawer,
  DetailAuditMeta,
} from '@/components/common/drawer';
import {
  UnidadMisionActivaBanner,
  UnidadResponsableCard,
  UnidadIntegrantesSection,
  UnidadRecursosSection,
  UnidadDrawerFooterActions,
} from '@/components/common/unidad-operativa';
import { formatearEtiquetaCuadrante } from '@/lib/utils/cuadranteUtils';
import { obtenerVarianteChipEstadoPatrulla } from '@/lib/utils/chipVariants';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import type { PatrullaVerificadoraDTO, EstadoPatrullaEnum } from '@/types/patrullas';

export interface PatrullaDetalleDrawerProps {
  patrulla: PatrullaVerificadoraDTO | null;
  onClose: () => void;
  onEditar?: (patrulla: PatrullaVerificadoraDTO) => void;
  puedeEditar?: boolean;
  onDesactivar?: (patrulla: PatrullaVerificadoraDTO) => void;
  puedeDesactivar?: boolean;
  onSelectIncidente?: (incidenteId: string) => void;
  onSelectMision?: (misionId: string) => void;
}

const CONFIG_ESTADOS: Record<
  EstadoPatrullaEnum,
  {
    etiqueta: string;
    icono: React.ComponentType<{ size?: number }>;
  }
> = {
  DISPONIBLE: {
    etiqueta: 'Disponible',
    icono: CheckCircle2,
  },
  EN_VERIFICACION: {
    etiqueta: 'En Verificación',
    icono: Compass,
  },
  EN_PREVENCION: {
    etiqueta: 'En Prevención',
    icono: ShieldAlert,
  },
  EN_RECUPERACION: {
    etiqueta: 'En Recuperación',
    icono: Activity,
  },
  EN_MISION: {
    etiqueta: 'En Misión',
    icono: Clock,
  },
  NO_DISPONIBLE: {
    etiqueta: 'No Disponible',
    icono: XCircle,
  },
};

export const PatrullaDetalleDrawer: React.FC<PatrullaDetalleDrawerProps> = ({
  patrulla,
  onClose,
  onEditar,
  puedeEditar = true,
  onDesactivar,
  puedeDesactivar = false,
  onSelectIncidente,
  onSelectMision,
}) => {
  const integrantesMapped = useMemo(() => {
    if (!patrulla?.integrantes) return [];
    const ordenados = [...patrulla.integrantes].sort((a, b) => {
      const aLider = patrulla.lider?.id === a.usuarioId || patrulla.lider?.id === a.id;
      const bLider = patrulla.lider?.id === b.usuarioId || patrulla.lider?.id === b.id;
      if (aLider && !bLider) return -1;
      if (!aLider && bLider) return 1;
      return 0;
    });

    return ordenados.map((m) => {
      const esLider =
        patrulla.lider?.id === m.usuarioId || patrulla.lider?.id === m.id;
      return {
        id: m.id,
        nombre: m.nombre,
        rut: m.rut,
        cargo: m.cargo || 'Evaluador de Terreno',
        especialidad: m.especialidad,
        telefono: m.telefono,
        destacado: esLider,
        rolBadge: esLider
          ? {
              label: 'Líder',
              variant: 'teal' as const,
              icon: <Shield size={11} />,
            }
          : {
              label: 'Integrante',
              variant: 'neutral' as const,
              icon: <UserCheck size={11} />,
            },
      };
    });
  }, [patrulla]);

  const vehiculoRecursos = useMemo(() => {
    if (!patrulla?.vehiculo?.nombre) return [];
    const patente = patrulla.vehiculo.detalles?.patente
      ? String(patrulla.vehiculo.detalles.patente)
      : null;
    return [
      {
        id: patrulla.vehiculo.id || 'vehiculo-patrulla',
        nombre: `${patrulla.vehiculo.nombre}${patente ? ` — Patente: ${patente}` : ''}`,
        tipoLabel: 'Vehículo Institucional',
        badgeLabel: patrulla.vehiculo.estado
          ? formatearEstado(patrulla.vehiculo.estado)
          : undefined,
        especificaciones: patrulla.vehiculo.detalles || null,
      },
    ];
  }, [patrulla]);

  if (!patrulla) return null;

  const configEstado = CONFIG_ESTADOS[patrulla.estado] || CONFIG_ESTADOS.NO_DISPONIBLE;
  const IconoEstado = configEstado.icono;
  const estaBloqueada =
    patrulla.estado !== 'DISPONIBLE' || Boolean(patrulla.misionActiva);
  const misionActiva = patrulla.misionActiva;

  const msgBloqueoEditar =
    'No es posible editar la patrulla mientras se encuentre en verificación o en misión activa';
  const msgBloqueoDesactivar =
    'No es posible desactivar la patrulla mientras se encuentre en verificación o en misión activa';
  const cuadranteLabel = formatearEtiquetaCuadrante(
    patrulla.cuadrante?.nombre || patrulla.cuadrante?.codigo,
    'Sin cuadrante asignado'
  );

  return (
    <DetailDrawer
      isOpen
      onClose={onClose}
      size="md"
      entityLabel="Patrulla Verificadora"
      entityIcon={<Car size={13} aria-hidden="true" />}
      title={patrulla.nombre}
      subtitle={
        patrulla.codigo
          ? `${cuadranteLabel} · Código: ${patrulla.codigo}`
          : cuadranteLabel
      }
      titleId="patrulla-drawer-title"
      testId="patrulla-detalle-drawer"
      closeButtonLabel="Cerrar ficha de patrulla"
      headerBadges={
        <Chip
          size="sm"
          variant={obtenerVarianteChipEstadoPatrulla(patrulla.estado)}
          icon={<IconoEstado size={12} />}
          data-testid="drawer-estado-badge"
        >
          {configEstado.etiqueta}
        </Chip>
      }
      footerActions={
        puedeEditar || puedeDesactivar ? (
          <UnidadDrawerFooterActions
            puedeDesactivar={Boolean(puedeDesactivar && onDesactivar)}
            onDesactivar={() => onDesactivar?.(patrulla)}
            desactivarLabel="Desactivar Patrulla"
            desactivarDisabled={estaBloqueada}
            desactivarTitle={
              estaBloqueada
                ? msgBloqueoDesactivar
                : 'Dar de baja lógica la patrulla y liberar recursos asignados'
            }
            desactivarAriaLabel={
              estaBloqueada ? msgBloqueoDesactivar : 'Desactivar Patrulla'
            }
            desactivarTestId="btn-drawer-desactivar-patrulla"
            puedeEditar={Boolean(puedeEditar && onEditar)}
            onEditar={() => onEditar?.(patrulla)}
            editarLabel="Editar Patrulla"
            editarDisabled={estaBloqueada}
            editarTitle={
              estaBloqueada
                ? msgBloqueoEditar
                : 'Modificar cuadrante, vehículo o personal asignado'
            }
            editarAriaLabel={estaBloqueada ? msgBloqueoEditar : 'Editar Patrulla'}
            editarTestId="btn-drawer-editar-patrulla"
          />
        ) : undefined
      }
    >
      {misionActiva && (
        <UnidadMisionActivaBanner
          title={`Misión Táctica en Curso: ${misionActiva.codigo}`}
          codigo={misionActiva.codigo}
          tituloMision={misionActiva.titulo}
          misionId={misionActiva.id}
          incidente={
            misionActiva.incidenteId ||
            misionActiva.incidenteCodigo ||
            misionActiva.incidenteDireccion
              ? {
                  id: misionActiva.incidenteId,
                  codigo: misionActiva.incidenteCodigo,
                  tipo: misionActiva.incidenteTipoAfectacion,
                  direccion: misionActiva.incidenteDireccion,
                }
              : null
          }
          onSelectIncidente={onSelectIncidente}
          onSelectMision={onSelectMision}
          onNavigateAction={onClose}
          testId="patrulla-mision-activa-card"
        />
      )}

      <UnidadRecursosSection
        title="Vehículo Institucional"
        icon={<Car size={16} />}
        recursos={vehiculoRecursos}
        emptyText="Sin vehículo (Despliegue pedestre / a pie)"
        mostrarBadgeCantidad={false}
      />

      {patrulla.lider && (
        <UnidadResponsableCard
          title="Líder de Patrulla"
          nombre={patrulla.lider.nombre}
          email={patrulla.lider.email}
          rut={patrulla.lider.rut}
          telefono={patrulla.lider.telefono}
        />
      )}

      <UnidadIntegrantesSection
        title="Dotación Asignada"
        integrantes={integrantesMapped}
        emptyText="No se registran funcionarios asignados a esta unidad."
      />

      <DetailAuditMeta
        creadoEn={patrulla.creadoEn}
        actualizadoEn={patrulla.actualizadoEn}
        actualizadoTestId="drawer-actualizado-en"
      />
    </DetailDrawer>
  );
};

export default PatrullaDetalleDrawer;
