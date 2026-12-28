'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import {
  HardHat,
  Wrench,
  AlertCircle,
} from 'lucide-react';
import type { CuadrillaItem, EstadoCuadrilla } from '@/types/cuadrilla';
import { cuadrillasService, CuadrillaServiceError } from '@/services/cuadrillasService';
import { obtenerVarianteChipEstadoCuadrilla } from '@/lib/utils/chipVariants';
import { formatearEtiquetaCuadrante } from '@/lib/utils/cuadranteUtils';
import Chip from '@/components/ui/Chip';
import {
  DetailDrawer,
  DetailAlertBanner,
  DetailAuditMeta,
} from '@/components/common/drawer';
import {
  UnidadMisionActivaBanner,
  UnidadResponsableCard,
  UnidadIntegrantesSection,
  UnidadRecursosSection,
  UnidadDrawerFooterActions,
} from '@/components/common/unidad-operativa';

export interface CuadrillaDetalleDrawerProps {
  cuadrilla?: CuadrillaItem | null;
  cuadrillaId?: string | null;
  isOpen: boolean;
  onCerrar: () => void;
  onEditar?: (cuadrilla: CuadrillaItem) => void;
  onDesactivar?: (cuadrilla: CuadrillaItem) => void;
  onSelectIncidente?: (incidenteId: string) => void;
  puedeEditar?: boolean;
  puedeEliminar?: boolean;
}

function obtenerEtiquetaEstadoCuadrilla(estado: EstadoCuadrilla): {
  etiqueta: string;
  testId: string;
} {
  const estadoUpper = (estado || '').toUpperCase();
  switch (estadoUpper) {
    case 'DISPONIBLE':
      return { etiqueta: 'Disponible', testId: 'cuadrilla-badge-disponible' };
    case 'EN_MISION':
      return { etiqueta: 'En misión', testId: 'cuadrilla-badge-en-mision' };
    case 'NO_DISPONIBLE':
    default:
      return { etiqueta: 'No disponible', testId: 'cuadrilla-badge-no-disponible' };
  }
}

function formatearTiempoTranscurrido(
  minutos?: number | null,
  fechaDespacho?: string | null
): string {
  let mins = minutos;

  if ((mins === undefined || mins === null) && fechaDespacho) {
    const diffMs = Date.now() - new Date(fechaDespacho).getTime();
    mins = Math.max(0, Math.floor(diffMs / (1000 * 60)));
  }

  if (mins === undefined || mins === null || isNaN(mins)) {
    return 'Reciente';
  }

  if (mins < 60) {
    return `${mins} min`;
  }

  const horas = Math.floor(mins / 60);
  const restMins = mins % 60;
  return `${horas} h ${restMins} min`;
}

interface CuadrillaDetalleContentProps {
  targetId: string;
  cuadrillaProp?: CuadrillaItem | null;
  onCerrar: () => void;
  onEditar?: (cuadrilla: CuadrillaItem) => void;
  onDesactivar?: (cuadrilla: CuadrillaItem) => void;
  onSelectIncidente?: (incidenteId: string) => void;
  puedeEditar?: boolean;
  puedeEliminar?: boolean;
}

function CuadrillaDetalleDrawerContent({
  targetId,
  cuadrillaProp,
  onCerrar,
  onEditar,
  onDesactivar,
  onSelectIncidente,
  puedeEditar = false,
  puedeEliminar = false,
}: CuadrillaDetalleContentProps) {
  const [cuadrillaData, setCuadrillaData] = useState<CuadrillaItem | null>(
    cuadrillaProp && cuadrillaProp.id === targetId ? cuadrillaProp : null
  );
  const [cargando, setCargando] = useState<boolean>(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);
  const recursosIdsRef = useRef<string[]>([]);

  useEffect(() => {
    recursosIdsRef.current = (cuadrillaData?.recursos || []).map((r) => r.recursoId);
  }, [cuadrillaData]);

  useEffect(() => {
    let isMounted = true;

    cuadrillasService
      .obtenerCuadrillaPorId(targetId)
      .then((data) => {
        if (!isMounted) return;
        setCuadrillaData(data);
        setCargando(false);
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        setCargando(false);
        setCuadrillaData(null);
        if (err instanceof CuadrillaServiceError && err.status === 403) {
          setEsForbidden(true);
          setErrorCarga(err.message);
        } else {
          setErrorCarga(
            err instanceof Error ? err.message : 'Error al consultar la composición de la cuadrilla.'
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, [targetId]);

  // Sincronización en tiempo real al liberar cuadrilla o consumir recursos (H68)
  useEffect(() => {
    let isMounted = true;
    try {
      const socket = getSocket();
      if (!socket || typeof socket.on !== 'function') return;

      if (!socket.connected && typeof socket.connect === 'function') {
        socket.connect();
      }
      const desuscribirSalas = suscribirSalasSocket(socket, [
        { sala: 'encargado' },
        { sala: 'sala:encargados' },
      ]);

      const recargarDetalle = () => {
        void cuadrillasService
          .obtenerCuadrillaPorId(targetId)
          .then((data) => {
            if (isMounted) setCuadrillaData(data);
          })
          .catch(() => {
            // Ignorar fallo silencioso en refresco reactivo
          });
      };

      const handleCuadrillaActualizada = (rawPayload: unknown) => {
        const p = rawPayload as Record<string, unknown> | null | undefined;
        const raw = (p?.datos || p?.data || rawPayload) as Record<string, unknown> | null | undefined;
        const id =
          typeof raw?.id === 'string'
            ? raw.id
            : typeof raw?.cuadrillaId === 'string'
              ? raw.cuadrillaId
              : typeof raw?.cuadrilla_id === 'string'
                ? raw.cuadrilla_id
                : '';
        if (id === targetId) {
          recargarDetalle();
        }
      };

      const handleRecursoActualizado = (rawPayload: unknown) => {
        const p = rawPayload as Record<string, unknown> | null | undefined;
        const raw = (p?.datos || p?.data || rawPayload) as Record<string, unknown> | null | undefined;
        const id =
          typeof raw?.id === 'string'
            ? raw.id
            : typeof raw?.recursoId === 'string'
              ? raw.recursoId
              : typeof raw?.recurso_id === 'string'
                ? raw.recurso_id
                : '';
        if (id && recursosIdsRef.current.includes(id)) {
          recargarDetalle();
        }
      };

      socket.on('cuadrilla:actualizada', handleCuadrillaActualizada);
      socket.on('recurso:actualizado', handleRecursoActualizado);

      return () => {
        isMounted = false;
        desuscribirSalas();
        socket.off('cuadrilla:actualizada', handleCuadrillaActualizada);
        socket.off('recurso:actualizado', handleRecursoActualizado);
      };
    } catch {
      return () => {
        isMounted = false;
      };
    }
  }, [targetId]);

  const cuadrilla = esForbidden ? null : cuadrillaData || (!errorCarga ? cuadrillaProp : null);
  const estadoNorm = (cuadrilla?.estado || '').toUpperCase();
  const estaInactiva = cuadrilla?.activo === false || estadoNorm === 'NO_DISPONIBLE';
  const bloqueadaPorMision =
    estadoNorm === 'EN_MISION' ||
    cuadrilla?.misionActiva?.estado === 'EN_CURSO' ||
    cuadrilla?.misionActiva?.estado === 'DESPACHADA';

  const misionActiva = useMemo(() => {
    if (!cuadrilla?.misionActiva) return null;
    return cuadrilla.misionActiva;
  }, [cuadrilla]);

  const integrantesMapped = useMemo(
    () =>
      (cuadrilla?.trabajadores || []).map((t) => ({
        id: t.id,
        rowTestId: `integrante-row-${t.personalId}`,
        telTestId: `tel-link-${t.personalId}`,
        nombre: t.nombre,
        rut: t.rut,
        cargo: t.cargo || 'Operario',
        especialidad: t.especialidad,
        telefono: t.telefono,
      })),
    [cuadrilla]
  );

  const recursosMapped = useMemo(
    () =>
      (cuadrilla?.recursos || []).map((r) => ({
        id: r.id,
        cardTestId: `recurso-card-${r.recursoId}`,
        nombre: r.nombre,
        tipoLabel: r.esIndividual
          ? 'Vehículo / Activo Individual'
          : 'Insumo / Herramienta a Granel',
        badgeLabel: `${r.cantidadAsignada} ${r.cantidadAsignada === 1 ? 'unidad' : 'unidades'}`,
        descripcion: r.descripcion,
        especificaciones: r.especificaciones,
      })),
    [cuadrilla]
  );

  const estadoInfo = cuadrilla ? obtenerEtiquetaEstadoCuadrilla(cuadrilla.estado) : null;

  const tieneAccionesFooter =
    !esForbidden &&
    !errorCarga &&
    Boolean(cuadrilla) &&
    !estaInactiva &&
    (Boolean(puedeEliminar && onDesactivar) || Boolean(puedeEditar && onEditar));

  return (
    <DetailDrawer
      isOpen
      onClose={onCerrar}
      size="md"
      entityLabel="Cuadrilla"
      entityIcon={<HardHat size={13} aria-hidden="true" />}
      title={cuadrilla?.nombre || 'Ficha Técnica de Cuadrilla'}
      subtitle={
        cuadrilla?.cuadrante?.nombre
          ? formatearEtiquetaCuadrante(cuadrilla.cuadrante.nombre)
          : 'Dotación operativa y recursos municipales'
      }
      headerBadges={
        !esForbidden && !errorCarga && cuadrilla && estadoInfo ? (
          <Chip
            dot
            size="sm"
            variant={obtenerVarianteChipEstadoCuadrilla(cuadrilla.estado)}
            data-testid={estadoInfo.testId}
          >
            {estadoInfo.etiqueta}
          </Chip>
        ) : undefined
      }
      loading={cargando && !cuadrilla && !errorCarga}
      loadingTestId="cuadrilla-loading-state"
      loadingText="Consultando composición y recursos en tiempo real..."
      forbidden={esForbidden}
      forbiddenTestId="cuadrilla-forbidden-notice"
      forbiddenMessage={
        errorCarga ||
        'No cuenta con los privilegios necesarios para consultar la composición de cuadrillas.'
      }
      error={!esForbidden && !cuadrilla ? errorCarga : null}
      errorTitle="Error de Consulta"
      titleId="cuadrilla-detalle-titulo"
      testId="cuadrilla-detalle-drawer"
      closeButtonLabel="Cerrar panel de detalle"
      footerActions={
        tieneAccionesFooter && cuadrilla ? (
          <UnidadDrawerFooterActions
            puedeDesactivar={Boolean(puedeEliminar && onDesactivar)}
            onDesactivar={() => onDesactivar?.(cuadrilla)}
            desactivarLabel="Desactivar"
            desactivarDisabled={bloqueadaPorMision}
            desactivarTitle={
              bloqueadaPorMision
                ? 'No se puede desactivar una cuadrilla asignada a una misión activa'
                : 'Desactivar esta cuadrilla'
            }
            desactivarAriaLabel="Desactivar Cuadrilla"
            puedeEditar={Boolean(puedeEditar && onEditar)}
            onEditar={() => {
              onCerrar();
              onEditar?.(cuadrilla);
            }}
            editarLabel="Editar Cuadrilla"
            editarDisabled={bloqueadaPorMision}
            editarTitle={
              bloqueadaPorMision
                ? 'No se puede editar una cuadrilla que se encuentra en misión activa'
                : 'Editar composición de la cuadrilla'
            }
            editarAriaLabel="Editar Cuadrilla"
          />
        ) : undefined
      }
    >
      {!esForbidden && !errorCarga && cuadrilla && (
        <>
          {estaInactiva && (
            <DetailAlertBanner
              variant="neutral"
              icon={<AlertCircle size={16} aria-hidden="true" />}
              title="Unidad Inactiva / No Disponible"
              testId="cuadrilla-inactiva-notice"
            >
              Esta cuadrilla ha sido dada de baja o no se encuentra disponible para asignaciones operativas en terreno.
            </DetailAlertBanner>
          )}

          {bloqueadaPorMision && (
            <UnidadMisionActivaBanner
              title="Cuadrilla en Misión Activa"
              codigo={misionActiva?.codigo}
              tituloMision={misionActiva?.titulo}
              tiempoTranscurridoTexto={formatearTiempoTranscurrido(
                misionActiva?.tiempoTranscurridoMinutos,
                misionActiva?.fechaDespacho
              )}
              incidente={misionActiva?.incidente}
              onSelectIncidente={onSelectIncidente}
              onNavigateAction={onCerrar}
              fallbackMensaje="La cuadrilla se encuentra despachada a una misión activa en terreno. Sus datos y recursos están protegidos contra modificaciones operativas."
              testId="cuadrilla-mision-activa-card"
            />
          )}

          <UnidadResponsableCard
            title="Delegado a Cargo en Terreno"
            nombre={cuadrilla.delegado?.nombre}
            emptyNombre="Sin delegado asignado"
            email={cuadrilla.delegado?.email}
            rut={cuadrilla.delegado?.rut}
            telefono={cuadrilla.delegado?.telefono}
          />

          <UnidadIntegrantesSection
            title="Nómina de Integrantes"
            integrantes={integrantesMapped}
            emptyText="No hay trabajadores operativos asignados a esta cuadrilla."
            listTestId="cuadrilla-trabajadores-lista"
            mostrarSinTelefono
          />

          <UnidadRecursosSection
            title="Equipamiento y Vehículos"
            icon={<Wrench size={16} />}
            recursos={recursosMapped}
            emptyText="No hay recursos logísticos ni vehículos asignados a esta cuadrilla."
            listTestId="cuadrilla-recursos-lista"
          />

          <DetailAuditMeta
            creadoEn={cuadrilla.creadoEn}
            actualizadoEn={cuadrilla.actualizadoEn}
            eliminadoEn={cuadrilla.eliminadoEn}
            eliminadoTestId="cuadrilla-audit-eliminado"
          />
        </>
      )}
    </DetailDrawer>
  );
}

export default function CuadrillaDetalleDrawer({
  cuadrilla,
  cuadrillaId,
  isOpen,
  ...restProps
}: CuadrillaDetalleDrawerProps) {
  if (!isOpen || (!cuadrilla && !cuadrillaId)) {
    return null;
  }

  const targetId = cuadrillaId || cuadrilla?.id || '';

  return (
    <CuadrillaDetalleDrawerContent
      key={targetId}
      targetId={targetId}
      cuadrillaProp={cuadrilla}
      {...restProps}
    />
  );
}
