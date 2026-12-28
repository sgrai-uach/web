'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';
import {
  HardHat,
  Users,
  Wrench,
  Pencil,
  AlertCircle,
  AlertTriangle,
  Trash2,
  Phone,
  Clock,
  ExternalLink,
  MapPin,
  Mail,
} from 'lucide-react';
import type { CuadrillaItem, EstadoCuadrilla } from '@/types/cuadrilla';
import { cuadrillasService, CuadrillaServiceError } from '@/services/cuadrillasService';
import { obtenerVarianteChipEstadoCuadrilla } from '@/lib/utils/chipVariants';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import {
  DetailDrawer,
  DetailSectionCard,
  DetailAlertBanner,
  DetailAuditMeta,
} from '@/components/common/drawer';
import styles from './CuadrillaDetalleDrawer.module.css';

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
          ? `Cuadrante ${cuadrilla.cuadrante.nombre}`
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
          <>
            {puedeEliminar && onDesactivar && (
              <Button
                variant="destructive"
                size="sm"
                disabled={bloqueadaPorMision}
                icon={<Trash2 size={15} aria-hidden="true" />}
                onClick={() => {
                  onDesactivar(cuadrilla);
                }}
                title={
                  bloqueadaPorMision
                    ? 'No se puede desactivar una cuadrilla asignada a una misión activa'
                    : 'Desactivar esta cuadrilla'
                }
                aria-label="Desactivar Cuadrilla"
              >
                Desactivar
              </Button>
            )}

            {puedeEditar && onEditar && (
              <Button
                variant="primary"
                size="sm"
                disabled={bloqueadaPorMision}
                icon={<Pencil size={15} aria-hidden="true" />}
                onClick={() => {
                  onCerrar();
                  onEditar(cuadrilla);
                }}
                title={
                  bloqueadaPorMision
                    ? 'No se puede editar una cuadrilla que se encuentra en misión activa'
                    : 'Editar composición de la cuadrilla'
                }
                aria-label="Editar Cuadrilla"
              >
                Editar Cuadrilla
              </Button>
            )}
          </>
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
            <DetailAlertBanner
              variant="warning"
              icon={<AlertTriangle size={16} aria-hidden="true" />}
              title="Cuadrilla en Misión Activa"
              meta={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} aria-hidden="true" />
                  <span>
                    Despachada hace:{' '}
                    {formatearTiempoTranscurrido(
                      misionActiva?.tiempoTranscurridoMinutos,
                      misionActiva?.fechaDespacho
                    )}
                  </span>
                </span>
              }
              testId="cuadrilla-mision-activa-card"
              action={
                misionActiva?.incidente ? (
                  onSelectIncidente ? (
                    <Button
                      type="button"
                      variant="teal"
                      size="sm"
                      icon={<ExternalLink size={13} />}
                      onClick={() => {
                        if (misionActiva.incidente?.id) {
                          onCerrar();
                          onSelectIncidente(misionActiva.incidente.id);
                        }
                      }}
                      data-testid="btn-ver-incidente-mision"
                    >
                      Ver Incidente
                    </Button>
                  ) : (
                    <Button
                      href={`/gestion/centro-incidentes?incidenteId=${misionActiva.incidente.id}`}
                      variant="teal"
                      size="sm"
                      icon={<ExternalLink size={13} />}
                      onClick={onCerrar}
                      data-testid="link-ver-incidente-mision"
                    >
                      Ver Incidente
                    </Button>
                  )
                ) : undefined
              }
            >
              {misionActiva ? (
                <div>
                  <div className={styles.misionTitulo}>
                    {misionActiva.codigo}: {misionActiva.titulo}
                  </div>
                  {misionActiva.incidente && (
                    <div className={styles.misionIncidenteInfo}>
                      <strong>Incidente:</strong> {misionActiva.incidente.codigo}
                      {misionActiva.incidente.tipo && ` — ${misionActiva.incidente.tipo}`}
                      {misionActiva.incidente.direccion && (
                        <div className={styles.misionIncidenteDireccion}>
                          <MapPin size={11} aria-hidden="true" />
                          <span>{misionActiva.incidente.direccion}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <span>
                  La cuadrilla se encuentra despachada a una misión activa en terreno. Sus datos y recursos están protegidos contra modificaciones operativas.
                </span>
              )}
            </DetailAlertBanner>
          )}
          <DetailSectionCard
            title="Delegado a Cargo en Terreno"
            icon={<Users size={16} />}
          >
            <div className={styles.delegadoContainer}>
              <div className={styles.delegadoAvatar} aria-hidden="true">
                {cuadrilla.delegado?.nombre
                  ? cuadrilla.delegado.nombre.charAt(0).toUpperCase()
                  : 'D'}
              </div>
              <div className={styles.delegadoDetails}>
                <span className={styles.delegadoNombre}>
                  {cuadrilla.delegado?.nombre || 'Sin delegado asignado'}
                </span>
                <div className={styles.delegadoMeta}>
                  {cuadrilla.delegado?.email && (
                    <span className={styles.delegadoEmail}>
                      <Mail size={12} aria-hidden="true" />
                      <span>{cuadrilla.delegado.email}</span>
                    </span>
                  )}
                  {cuadrilla.delegado?.rut && (
                    <Chip variant="neutral" size="sm">
                      RUT: {formatearRutVisual(cuadrilla.delegado.rut)}
                    </Chip>
                  )}
                  {cuadrilla.delegado?.telefono && (
                    <a
                      href={`tel:${normalizarTelefonoParaEnvio(cuadrilla.delegado.telefono)}`}
                      className={styles.telefonoLink}
                      title={`Llamar a ${cuadrilla.delegado.nombre}`}
                    >
                      <Phone size={12} aria-hidden="true" />
                      <span>{formatearTelefonoVisual(cuadrilla.delegado.telefono)}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </DetailSectionCard>

          <DetailSectionCard
            title="Nómina de Integrantes"
            icon={<Users size={16} />}
            badge={cuadrilla.trabajadores?.length || 0}
          >
            {cuadrilla.trabajadores && cuadrilla.trabajadores.length > 0 ? (
              <div className={styles.trabajadoresList} data-testid="cuadrilla-trabajadores-lista">
                {cuadrilla.trabajadores.map((t) => (
                  <div
                    key={t.id}
                    className={styles.trabajadorRow}
                    data-testid={`integrante-row-${t.personalId}`}
                  >
                    <div className={styles.trabajadorMain}>
                      <span className={styles.trabajadorNombre}>{t.nombre}</span>
                      <div className={styles.trabajadorCargoGroup}>
                        <Chip variant="teal" size="sm">
                          {t.cargo || 'Operario'}
                        </Chip>
                        {t.especialidad && (
                          <span className={styles.especialidadText}>• {t.especialidad}</span>
                        )}
                      </div>
                    </div>

                    <div className={styles.trabajadorContact}>
                      {t.rut && (
                        <Chip variant="neutral" size="sm">
                          {formatearRutVisual(t.rut)}
                        </Chip>
                      )}
                      {t.telefono ? (
                        <a
                          href={`tel:${normalizarTelefonoParaEnvio(t.telefono)}`}
                          className={styles.telefonoLink}
                          title={`Llamar a ${t.nombre}`}
                          data-testid={`tel-link-${t.personalId}`}
                        >
                          <Phone size={12} aria-hidden="true" />
                          <span>{formatearTelefonoVisual(t.telefono)}</span>
                        </a>
                      ) : (
                        <span className={styles.sinTelefono}>Sin teléfono</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.emptyText}>
                No hay trabajadores operativos asignados a esta cuadrilla.
              </p>
            )}
          </DetailSectionCard>

          <DetailSectionCard
            title="Equipamiento y Vehículos"
            icon={<Wrench size={16} />}
            badge={cuadrilla.recursos?.length || 0}
          >
            {cuadrilla.recursos && cuadrilla.recursos.length > 0 ? (
              <div className={styles.recursosList} data-testid="cuadrilla-recursos-lista">
                {cuadrilla.recursos.map((r) => {
                  const especificaciones = r.especificaciones || null;
                  const tieneSpecs =
                    especificaciones && Object.keys(especificaciones).length > 0;

                  return (
                    <div
                      key={r.id}
                      className={styles.recursoCard}
                      data-testid={`recurso-card-${r.recursoId}`}
                    >
                      <div className={styles.recursoHeaderRow}>
                        <div>
                          <div className={styles.recursoNombre}>{r.nombre}</div>
                          <div className={styles.recursoTipo}>
                            {r.esIndividual
                              ? 'Vehículo / Activo Individual'
                              : 'Insumo / Herramienta a Granel'}
                          </div>
                        </div>
                        <Chip variant="neutral" size="sm">
                          {r.cantidadAsignada}{' '}
                          {r.cantidadAsignada === 1 ? 'unidad' : 'unidades'}
                        </Chip>
                      </div>

                      {r.descripcion && (
                        <p className={styles.recursoDescripcion}>{r.descripcion}</p>
                      )}

                      {tieneSpecs && (
                        <div
                          className={styles.especificacionesContainer}
                          data-testid="especificaciones-container"
                        >
                          {Object.entries(especificaciones).map(([clave, valor]) => (
                            <div key={clave} className={styles.especificacionItem}>
                              <span className={styles.especificacionClave}>{clave}:</span>{' '}
                              <span>{String(valor)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className={styles.emptyText}>
                No hay recursos logísticos ni vehículos asignados a esta cuadrilla.
              </p>
            )}
          </DetailSectionCard>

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
