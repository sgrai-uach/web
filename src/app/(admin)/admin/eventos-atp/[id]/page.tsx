'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import CommonAccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import PageTitleCard from '@/components/common/PageTitleCard';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import { useToast } from '@/components/ui/Toast';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import EventoAtpEliminarModal from '@/components/admin/eventos-atp/EventoAtpEliminarModal';
import { useEstadoSesionEventoAtp } from '@/hooks/usePermisoEventoAtp';
import { usePuedeVincularEventoAtp } from '@/hooks/usePuedeVincularEventoAtp';
import { usePuedeLeerEventoAtp } from '@/hooks/usePuedeLeerEventoAtp';
import { usePuedeEditarEventoAtp } from '@/hooks/usePuedeEditarEventoAtp';
import { usePuedeEliminarEventoAtp } from '@/hooks/usePuedeEliminarEventoAtp';
import { useEventoAtpActualizadoSocket } from '@/hooks/useEventoAtpActualizadoSocket';
import { useEventoAtpEliminadoSocket } from '@/hooks/useEventoAtpEliminadoSocket';
import detailStyles from '@/components/admin/eventos-atp/EventoAtpDetalle.module.css';
import {
  desvincularEntidadesEventoAtp,
  obtenerEventoAtp,
  vincularEntidadesEventoAtp,
} from '@/services/eventosAtpService';
import { listarIncidentes } from '@/services/incidentesService';
import { listarEventosPrevencion } from '@/services/prevencionService';
import { listarOperativosRecuperacion } from '@/services/recuperacionService';
import { obtenerEventosAsistenciaSocial } from '@/services/asistenciaSocialService';
import {
  ESTADO_EVENTO_ATP_LABEL,
  obtenerEtiquetaNivelAlerta,
  obtenerEtiquetaTipoAmenaza,
  type EventoAtpDetalleCompleto,
  type TipoEntidadVinculable,
  type VincularEntidadesInputParcial,
} from '@/types/eventoAtp';

interface Candidato {
  id: string;
  codigo: string;
  nombre: string;
  eventoAtpId: string | null;
}

const GRUPOS: Array<{
  tipo: TipoEntidadVinculable;
  titulo: string;
  clave: keyof VincularEntidadesInputParcial;
  campoVinculos: keyof EventoAtpDetalleCompleto['vinculos'];
}> = [
  { tipo: 'INCIDENTE', titulo: 'Incidentes', clave: 'incidenteIds', campoVinculos: 'incidentes' },
  {
    tipo: 'EVENTO_PREVENCION',
    titulo: 'Eventos de prevención',
    clave: 'eventoPrevencionIds',
    campoVinculos: 'eventosPrevencion',
  },
  {
    tipo: 'RECUPERACION',
    titulo: 'Operativos de recuperación',
    clave: 'recuperacionIds',
    campoVinculos: 'recuperaciones',
  },
  {
    tipo: 'EVENTO_ASISTENCIA_SOCIAL',
    titulo: 'Casos de asistencia social',
    clave: 'eventoAsistenciaSocialIds',
    campoVinculos: 'eventosAsistenciaSocial',
  },
];

export default function DetalleEventoAtpPage() {
  const params = useParams<{ id: string }>();
  const eventoAtpId = params?.id;
  const pathname = usePathname() || '';
  const router = useRouter();
  const { cargandoSesion, userId, rolUsuario } = useEstadoSesionEventoAtp();
  const puedeVincular = usePuedeVincularEventoAtp();
  const puedeLeer = usePuedeLeerEventoAtp();
  const puedeEditar = usePuedeEditarEventoAtp();
  const puedeEliminar = usePuedeEliminarEventoAtp();
  const toast = useToast();
  const basePath = pathname.startsWith('/gestion')
    ? '/gestion/admin/eventos-atp'
    : '/admin/eventos-atp';

  const puedeVer = !cargandoSesion && puedeLeer;

  const [detalle, setDetalle] = useState<EventoAtpDetalleCompleto | null>(null);
  const [candidatos, setCandidatos] = useState<Record<string, Candidato[]>>({});
  const [seleccion, setSeleccion] = useState<Record<string, Set<string>>>({});
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [mostrarEliminar, setMostrarEliminar] = useState(false);
  const [esForbidden, setEsForbidden] = useState(false);

  const cargar = useCallback(
    async (silencioso = false) => {
      if (!eventoAtpId || !puedeVer) return;

      if (!silencioso) {
        setCargando(true);
      }
      setError(null);
      setEsForbidden(false);

      const resDetalle = await obtenerEventoAtp(eventoAtpId);

      if (!resDetalle.exito || !resDetalle.datos) {
        setEsForbidden(resDetalle.codigoError === 403);
        setError(resDetalle.mensaje);
        setDetalle(null);
        setCargando(false);
        return;
      }

      setDetalle(resDetalle.datos);

      if (!puedeVincular) {
        setCandidatos({});
        setSeleccion({});
        setCargando(false);
        return;
      }

      const [resInc, resPrev, resRec, resAsis] = await Promise.allSettled([
        listarIncidentes({ page: 1, limit: 100 }, userId),
        listarEventosPrevencion({ page: 1, limit: 100 }),
        listarOperativosRecuperacion({ page: 1, limit: 100 }),
        obtenerEventosAsistenciaSocial({ pagina: 1, limite: 100 }, userId),
      ]);

      setCandidatos({
        INCIDENTE:
          resInc.status === 'fulfilled'
            ? resInc.value.incidentes.map((item) => ({
                id: item.id,
                codigo: item.codigo,
                nombre: item.tipoAfectacion,
                eventoAtpId: item.eventoAtpId,
              }))
            : [],
        EVENTO_PREVENCION:
          resPrev.status === 'fulfilled'
            ? resPrev.value.data.map((item) => ({
                id: item.id,
                codigo: item.codigo,
                nombre: item.nombre,
                eventoAtpId: item.eventoAtpId ?? null,
              }))
            : [],
        RECUPERACION:
          resRec.status === 'fulfilled'
            ? resRec.value.data.map((item) => ({
                id: item.id,
                codigo: item.codigo,
                nombre: item.nombre,
                eventoAtpId: item.eventoAtpId ?? null,
              }))
            : [],
        EVENTO_ASISTENCIA_SOCIAL:
          resAsis.status === 'fulfilled'
            ? resAsis.value.data.map((item) => ({
                id: item.id,
                codigo: item.codigo,
                nombre: item.descripcion,
                eventoAtpId: item.eventoAtpId,
              }))
            : [],
      });

      setCargando(false);
    },
    [eventoAtpId, userId, puedeVer, puedeVincular]
  );

  useEffect(() => {
    if (cargandoSesion || !puedeVer) return;
    queueMicrotask(() => {
      void cargar();
    });
  }, [cargar, cargandoSesion, puedeVer]);

  useEffect(() => {
    if (!puedeVer || !eventoAtpId) return;

    try {
      const socket = getSocket();
      if (!socket || typeof socket.on !== 'function') return;

      if (!socket.connected && typeof socket.connect === 'function') {
        socket.connect();
      }

      const desuscribirSalas = suscribirSalasSocket(socket, [
        { sala: 'encargado', eventosJoin: ['join'], eventosLeave: ['leave'] },
        { sala: 'sala:encargados', eventosJoin: ['unirse'], eventosLeave: ['salir'] },
      ]);

      const handleEventoAtpVinculado = () => {
        void cargar(true);
      };

      socket.on('evento_atp:vinculado', handleEventoAtpVinculado);

      return () => {
        socket.off('evento_atp:vinculado', handleEventoAtpVinculado);
        desuscribirSalas();
      };
    } catch {
      // Ignorar si no hay socket disponible en pruebas unitarias aisladas
    }
  }, [puedeVer, eventoAtpId, cargar]);

  useEventoAtpActualizadoSocket({
    enabled: puedeVer && Boolean(eventoAtpId),
    onActualizado: (payload) => {
      if (payload.id !== eventoAtpId) return;

      const estadoAnterior = detalle?.estado;
      void cargar(true);

      if (estadoAnterior && payload.estado !== estadoAnterior) {
        toast.showWarning(
          `El Evento ATP ${payload.codigo} cambió a estado ${ESTADO_EVENTO_ATP_LABEL[payload.estado] || payload.estado}.`,
          'Evento ATP actualizado'
        );
      }
    },
  });

  const eliminacionProcesadaRef = useRef<string | null>(null);

  /**
   * Finaliza la baja lógica de un Evento ATP desde el detalle.
   *
   * La acción local y el eco del evento Socket.io `evento_atp:eliminado` se
   * atienden con un único manejador idempotente: se muestra un solo aviso y
   * se redirige una sola vez al catálogo, sin confundir una baja ejecutada
   * por el propio usuario con una baja remota.
   */
  const finalizarEliminacion = useCallback(
    (payload: { id: string; codigo: string }, propia: boolean) => {
      if (eliminacionProcesadaRef.current === payload.id) return;
      eliminacionProcesadaRef.current = payload.id;

      if (propia) {
        toast.showSuccess(
          `El Evento ATP ${payload.codigo} fue dado de baja. Sus vínculos históricos se conservan para auditoría.`,
          'Evento ATP eliminado'
        );
      } else {
        toast.showWarning(
          `El Evento ATP ${payload.codigo} fue dado de baja por otro usuario.`,
          'Evento ATP eliminado'
        );
      }

      router.push(basePath);
    },
    [basePath, router, toast]
  );

  useEventoAtpEliminadoSocket({
    enabled: puedeVer && Boolean(eventoAtpId),
    onEliminado: (payload) => {
      if (payload.id !== eventoAtpId) return;
      finalizarEliminacion(payload, payload.eliminadoPorId === userId);
    },
  });

  const handleEliminadoExitoso = (payload: {
    id: string;
    codigo: string;
  }) => {
    finalizarEliminacion(payload, true);
  };

  const toggleSeleccion = (clave: string, id: string) => {
    setSeleccion((prev) => {
      const actual = new Set(prev[clave] ?? []);
      if (actual.has(id)) actual.delete(id);
      else actual.add(id);
      return { ...prev, [clave]: actual };
    });
  };

  const seleccionadosPorGrupo = useMemo(() => {
    return GRUPOS.map((grupo) => ({
      ...grupo,
      ids: Array.from(seleccion[grupo.clave] ?? []),
    }));
  }, [seleccion]);

  const totalSeleccionados = seleccionadosPorGrupo.reduce(
    (total, grupo) => total + grupo.ids.length,
    0
  );

  const construirInput = (): VincularEntidadesInputParcial => {
    const input: VincularEntidadesInputParcial = {};
    for (const grupo of seleccionadosPorGrupo) {
      if (grupo.ids.length > 0) {
        input[grupo.clave] = grupo.ids;
      }
    }
    return input;
  };

  const handleVincular = async () => {
    if (!eventoAtpId || totalSeleccionados === 0) return;
    setProcesando(true);
    setError(null);
    setMensaje(null);

    try {
      const resultado = await vincularEntidadesEventoAtp(eventoAtpId, construirInput());
      const mensaje = `Se vincularon entidades correctamente. Reasignadas: ${resultado.reasignadas.length}. No encontradas: ${resultado.noEncontradas.length}.`;
      setMensaje(mensaje);
      toast.showSuccess(mensaje);
      setSeleccion({});
      await cargar();
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : 'No fue posible vincular las entidades.';
      setError(mensaje);
      toast.showError(mensaje);
    } finally {
      setProcesando(false);
    }
  };

  const handleDesvincular = async () => {
    if (!puedeVincular || !eventoAtpId || totalSeleccionados === 0) return;
    setProcesando(true);
    setError(null);
    setMensaje(null);

    try {
      const resultado = await desvincularEntidadesEventoAtp(eventoAtpId, construirInput());
      const mensaje = `Se desvincularon entidades correctamente. No desvinculadas: ${resultado.noDesvinculadas.length}.`;
      setMensaje(mensaje);
      toast.showSuccess(mensaje);
      setSeleccion({});
      await cargar();
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : 'No fue posible desvincular las entidades.';
      setError(mensaje);
      toast.showError(mensaje);
    } finally {
      setProcesando(false);
    }
  };

  if (cargandoSesion) {
    return null;
  }

  if (!puedeVer || esForbidden) {
    return (
      <div className={detailStyles.page}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/' },
            { label: 'Administración' },
            { label: 'Eventos ATP', href: basePath },
            { label: 'Detalle' },
          ]}
        />
        <CommonAccesoDenegadoState
          rolUsuario={rolUsuario}
          modulo="el Detalle de Evento ATP"
          mensajePersonalizado="Se requiere el permiso 'eventos_atp:leer' o el rol Administrador para consultar el detalle y las entidades de los Eventos ATP."
          botonVolverHref={basePath}
          botonVolverTexto="Volver al Catálogo de Eventos ATP"
        />
      </div>
    );
  }

  if (!eventoAtpId) return null;

  const esAtpActivo = detalle?.estado === 'ACTIVO';

  return (
    <div className={detailStyles.page}>
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Administración' },
          { label: 'Eventos ATP', href: basePath },
          { label: detalle?.codigo ?? 'Detalle' },
        ]}
      />

      {detalle && (
        <PageTitleCard
          title={`${detalle.codigo} · ${detalle.nombre}`}
          badge={ESTADO_EVENTO_ATP_LABEL[detalle.estado]}
          description={`${obtenerEtiquetaTipoAmenaza(detalle.tipoAmenaza)} · Alerta ${obtenerEtiquetaNivelAlerta(detalle.nivelAlerta)} · ${detalle.totalVinculados} entidades vinculadas`}
          actionSlot={
            <>
              {puedeEditar && detalle.estado === 'ACTIVO' ? (
                <Button
                  href={`${basePath}/${detalle.id}/editar`}
                  variant="primary"
                  size="md"
                  icon={<Pencil size={16} />}
                  data-testid="btn-editar-evento-atp-detalle"
                >
                  Editar Evento ATP
                </Button>
              ) : null}
              {puedeEliminar ? (
                <Button
                  variant="destructive"
                  size="md"
                  icon={<Trash2 size={16} />}
                  onClick={() => setMostrarEliminar(true)}
                  data-testid="btn-eliminar-evento-atp-detalle"
                >
                  Eliminar Evento ATP
                </Button>
              ) : null}
            </>
          }
        />
      )}

      {error && <InlineNotice variant="error">{error}</InlineNotice>}
      {mensaje && <InlineNotice variant="success">{mensaje}</InlineNotice>}
      {detalle && !esAtpActivo && (
        <InlineNotice variant="warning">
          El Evento ATP está {ESTADO_EVENTO_ATP_LABEL[detalle.estado] || detalle.estado} y no admite nuevas vinculaciones. Solo es
          posible desvincular entidades existentes.
        </InlineNotice>
      )}

      {cargando ? (
        <p className={detailStyles.loadingText}>Cargando detalle del Evento ATP...</p>
      ) : detalle ? (
        <>
          {puedeVincular ? (
            <div className={detailStyles.actions}>
              <Button
                variant="primary"
                onClick={handleVincular}
                disabled={
                  totalSeleccionados === 0 || procesando || !esAtpActivo
                }
              >
                Vincular seleccionados ({totalSeleccionados})
              </Button>
              <Button
                variant="secondary"
                onClick={handleDesvincular}
                disabled={totalSeleccionados === 0 || procesando}
              >
                Desvincular seleccionados
              </Button>
            </div>
          ) : null}

          {GRUPOS.map((grupo) => {
            const vinculadas = detalle.vinculos[grupo.campoVinculos] ?? [];
            const vinculadasIds = new Set(vinculadas.map((item) => item.id));
            const disponibles = puedeVincular
              ? (candidatos[grupo.tipo] ?? []).filter(
                  (item) => !vinculadasIds.has(item.id)
                )
              : [];

            return (
              <section key={grupo.tipo} className={detailStyles.section}>
                <Heading as="h2" variant="h4" color="teal" noMargin>
                  {grupo.titulo} ({vinculadas.length} vinculadas)
                </Heading>

                {puedeVincular ? (
                  vinculadas.length === 0 && disponibles.length === 0 ? (
                    <p className={detailStyles.emptyText}>
                      Sin entidades disponibles.
                    </p>
                  ) : (
                    <div className={detailStyles.groupGrid}>
                      {vinculadas.map((item) => (
                        <label key={`v-${item.id}`} className={detailStyles.item}>
                          <input
                            type="checkbox"
                            checked={(seleccion[grupo.clave] ?? new Set()).has(item.id)}
                            onChange={() => toggleSeleccion(grupo.clave, item.id)}
                            disabled={procesando}
                          />
                          <span>
                            <strong>{item.codigo}</strong> · {item.nombre ?? 'Sin nombre'}
                            <em className={detailStyles.linkVinculada}>(vinculada)</em>
                          </span>
                        </label>
                      ))}

                      {disponibles.map((item) => (
                        <label key={`d-${item.id}`} className={detailStyles.item}>
                          <input
                            type="checkbox"
                            checked={(seleccion[grupo.clave] ?? new Set()).has(item.id)}
                            onChange={() => toggleSeleccion(grupo.clave, item.id)}
                            disabled={procesando || !esAtpActivo}
                          />
                          <span>
                            <strong>{item.codigo}</strong> · {item.nombre ?? 'Sin nombre'}
                            {item.eventoAtpId && item.eventoAtpId !== eventoAtpId && (
                              <em className={detailStyles.linkOtroEvento}>(otro evento ATP)</em>
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                  )
                ) : vinculadas.length === 0 ? (
                  <p className={detailStyles.emptyText}>
                    Sin entidades vinculadas.
                  </p>
                ) : (
                  <div className={detailStyles.groupGrid}>
                    {vinculadas.map((item) => (
                      <div key={`v-${item.id}`} className={detailStyles.itemReadonly}>
                        <strong>{item.codigo}</strong> · {item.nombre ?? 'Sin nombre'}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </>
      ) : null}

      <EventoAtpEliminarModal
        isOpen={mostrarEliminar && detalle !== null}
        evento={detalle}
        onClose={() => setMostrarEliminar(false)}
        onEliminado={handleEliminadoExitoso}
      />

      <Button href={basePath} variant="ghost" size="sm">
        ← Volver al listado de Eventos ATP
      </Button>
    </div>
  );
}
