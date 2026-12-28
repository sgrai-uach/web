'use client';

import React, { useMemo } from 'react';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';
import {
  Car,
  CheckCircle2,
  MapPin,
  Users,
  Edit,
  Clock,
  Compass,
  Activity,
  ShieldAlert,
  XCircle,
  AlertTriangle,
  UserCheck,
  Shield,
  Trash2,
  Phone,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import {
  DetailDrawer,
  DetailSectionCard,
  DetailKeyValueGrid,
  DetailAlertBanner,
  DetailAuditMeta,
} from '@/components/common/drawer';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import { obtenerVarianteChipEstadoPatrulla } from '@/lib/utils/chipVariants';
import type { PatrullaVerificadoraDTO, EstadoPatrullaEnum } from '@/types/patrullas';
import styles from './PatrullaDetalleDrawer.module.css';

export interface PatrullaDetalleDrawerProps {
  patrulla: PatrullaVerificadoraDTO | null;
  onClose: () => void;
  onEditar?: (patrulla: PatrullaVerificadoraDTO) => void;
  puedeEditar?: boolean;
  onDesactivar?: (patrulla: PatrullaVerificadoraDTO) => void;
  puedeDesactivar?: boolean;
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
}) => {
  const integrantesOrdenados = useMemo(() => {
    if (!patrulla?.integrantes) return [];
    return [...patrulla.integrantes].sort((a, b) => {
      const aLider = patrulla.lider?.id === a.usuarioId || patrulla.lider?.id === a.id;
      const bLider = patrulla.lider?.id === b.usuarioId || patrulla.lider?.id === b.id;
      if (aLider && !bLider) return -1;
      if (!aLider && bLider) return 1;
      return 0;
    });
  }, [patrulla]);

  if (!patrulla) return null;

  const configEstado = CONFIG_ESTADOS[patrulla.estado] || CONFIG_ESTADOS.NO_DISPONIBLE;
  const IconoEstado = configEstado.icono;
  const estaBloqueada =
    patrulla.estado !== 'DISPONIBLE' || Boolean(patrulla.misionActiva);
  const misionActiva = patrulla.misionActiva;

  const vehiculoTexto = patrulla.vehiculo?.nombre
    ? `${patrulla.vehiculo.nombre}${
        patrulla.vehiculo?.detalles?.patente
          ? ` — Patente: ${String(patrulla.vehiculo.detalles.patente)}`
          : ''
      }`
    : 'Sin vehículo (Despliegue pedestre / a pie)';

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
          ? `Código: ${patrulla.codigo}`
          : 'Unidad municipal de verificación en terreno'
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
          <>
            {puedeEditar && (
              <span
                title={
                  estaBloqueada
                    ? 'No es posible editar la patrulla mientras se encuentre en verificación o en misión activa'
                    : 'Modificar cuadrante, vehículo o personal asignado'
                }
              >
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={estaBloqueada}
                  onClick={() => onEditar?.(patrulla)}
                  icon={<Edit size={15} aria-hidden="true" />}
                  data-testid="btn-drawer-editar-patrulla"
                  aria-label={
                    estaBloqueada
                      ? 'No es posible editar la patrulla mientras se encuentre en verificación o en misión activa'
                      : 'Editar Patrulla'
                  }
                >
                  Editar Patrulla
                </Button>
              </span>
            )}

            {puedeDesactivar && (
              <span
                title={
                  estaBloqueada
                    ? 'No es posible desactivar la patrulla mientras se encuentre en verificación o en misión activa'
                    : 'Dar de baja lógica la patrulla y liberar recursos asignados'
                }
              >
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={estaBloqueada}
                  onClick={() => onDesactivar?.(patrulla)}
                  icon={<Trash2 size={15} aria-hidden="true" />}
                  data-testid="btn-drawer-desactivar-patrulla"
                  aria-label={
                    estaBloqueada
                      ? 'No es posible desactivar la patrulla mientras se encuentre en verificación o en misión activa'
                      : 'Desactivar Patrulla'
                  }
                >
                  Desactivar Patrulla
                </Button>
              </span>
            )}
          </>
        ) : undefined
      }
    >
      {misionActiva && (
        <DetailAlertBanner
          variant="warning"
          icon={<AlertTriangle size={16} aria-hidden="true" />}
          title={`Misión Táctica en Curso: ${misionActiva.codigo}`}
        >
          <div className={styles.misionTitulo}>{misionActiva.titulo}</div>
          {misionActiva.incidenteDireccion && (
            <div className={styles.misionLugar}>
              Lugar: {misionActiva.incidenteDireccion}
            </div>
          )}
        </DetailAlertBanner>
      )}
      <DetailSectionCard
        title="Asignación Territorial y Móvil"
        icon={<MapPin size={16} />}
      >
        <DetailKeyValueGrid
          columns={1}
          items={[
            {
              label: 'Cuadrante Base',
              value: obtenerNombreCuadrante(
                patrulla.cuadrante?.nombre || patrulla.cuadrante?.codigo,
                'Sin cuadrante asignado'
              ),
            },
            {
              label: 'Vehículo Institucional',
              value: vehiculoTexto,
            },
          ]}
        />
      </DetailSectionCard>

      <DetailSectionCard
        title="Dotación Asignada"
        icon={<Users size={16} />}
        badge={integrantesOrdenados.length}
      >
        {integrantesOrdenados.length === 0 ? (
          <p className={styles.emptyText}>
            No se registran funcionarios asignados a esta unidad.
          </p>
        ) : (
          <div className={styles.dotacionList}>
            {integrantesOrdenados.map((m) => {
              const esLider =
                patrulla.lider?.id === m.usuarioId || patrulla.lider?.id === m.id;
              return (
                <div
                  key={m.id}
                  className={`${styles.integranteRow} ${esLider ? styles.integranteLider : ''}`.trim()}
                >
                  <div className={styles.integranteMain}>
                    <div className={styles.integranteNombre}>
                      {m.nombre} {m.rut ? `(${formatearRutVisual(m.rut)})` : ''}
                    </div>
                    <div className={styles.integranteMeta}>
                      <span>{m.cargo || 'Evaluador de Terreno'}</span>
                      {m.telefono && (
                        <a
                          href={`tel:${normalizarTelefonoParaEnvio(m.telefono)}`}
                          className={styles.telefonoLink}
                        >
                          <Phone size={12} aria-hidden="true" />
                          <span>{formatearTelefonoVisual(m.telefono)}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {esLider ? (
                    <Chip variant="teal" size="sm" icon={<Shield size={11} />}>
                      Líder
                    </Chip>
                  ) : (
                    <Chip variant="neutral" size="sm" icon={<UserCheck size={11} />}>
                      Integrante
                    </Chip>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </DetailSectionCard>

      <DetailAuditMeta
        creadoEn={patrulla.creadoEn}
        actualizadoEn={patrulla.actualizadoEn}
        actualizadoTestId="drawer-actualizado-en"
      />
    </DetailDrawer>
  );
};

export default PatrullaDetalleDrawer;
