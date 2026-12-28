'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { FileText, Pencil, Trash2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import CommonAccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import PageTitleCard from '@/components/common/PageTitleCard';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import { useToast } from '@/components/ui/Toast';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import EventoAtpEliminarModal from '@/components/admin/eventos-atp/EventoAtpEliminarModal';
import EventoAtpEstadoChip from '@/components/admin/eventos-atp/EventoAtpEstadoChip';
import EventoAtpNivelBadge from '@/components/admin/eventos-atp/EventoAtpNivelBadge';
import EventoAtpMetaInfo from '@/components/admin/eventos-atp/EventoAtpMetaInfo';
import EventoAtpKpiStrip from '@/components/admin/eventos-atp/EventoAtpKpiStrip';
import EventoAtpEntidadesManager, {
  type CandidatoEntidadAtp,
} from '@/components/admin/eventos-atp/EventoAtpEntidadesManager';
import { useEstadoSesionEventoAtp } from '@/hooks/usePermisoEventoAtp';
import { usePuedeVincularEventoAtp } from '@/hooks/usePuedeVincularEventoAtp';
import { usePuedeLeerEventoAtp } from '@/hooks/usePuedeLeerEventoAtp';
import { usePuedeEditarEventoAtp } from '@/hooks/usePuedeEditarEventoAtp';
import { usePuedeEliminarEventoAtp } from '@/hooks/usePuedeEliminarEventoAtp';
import { usePuedeExportarSenapred } from '@/hooks/usePuedeExportarSenapred';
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
  type ContadoresEntidadesEventoAtp,
  type EventoAtpDetalleCompleto,
  type TipoEntidadVinculable,
  type VincularEntidadesInputParcial,
} from '@/types/eventoAtp';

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
  const puedeExportarSenapred = usePuedeExportarSenapred();
  const toast = useToast();
  const basePath = pathname.startsWith('/gestion')
    ? '/gestion/admin/eventos-atp'
    : '/admin/eventos-atp';

  const puedeVer = !cargandoSesion && puedeLeer;

  const [detalle, setDetalle] = useState<EventoAtpDetalleCompleto | null>(null);
  const [candidatos, setCandidatos] = useState<Record<string, CandidatoEntidadAtp[]>>({});
  const [categoriaActiva, setCategoriaActiva] = useState<TipoEntidadVinculable>('INCIDENTE');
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
                estado: item.estado,
                eventoAtpId: item.eventoAtpId,
              }))
            : [],
        EVENTO_PREVENCION:
          resPrev.status === 'fulfilled'
            ? resPrev.value.data.map((item) => ({
                id: item.id,
                codigo: item.codigo,
                nombre: item.nombre,
                estado: item.estado,
                eventoAtpId: item.eventoAtpId ?? null,
              }))
            : [],
        RECUPERACION:
          resRec.status === 'fulfilled'
            ? resRec.value.data.map((item) => ({
                id: item.id,
                codigo: item.codigo,
                nombre: item.nombre,
                estado: item.estado,
                eventoAtpId: item.eventoAtpId ?? null,
              }))
            : [],
        EVENTO_ASISTENCIA_SOCIAL:
          resAsis.status === 'fulfilled'
            ? resAsis.value.data.map((item) => ({
                id: item.id,
                codigo: item.codigo,
                nombre: item.descripcion,
                estado: item.estado,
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

  const handleVincularLote = useCallback(
    async (input: VincularEntidadesInputParcial): Promise<boolean> => {
      if (!eventoAtpId) return false;
      setProcesando(true);
      setError(null);
      setMensaje(null);

      try {
        const resultado = await vincularEntidadesEventoAtp(eventoAtpId, input);
        const msg = `Se vincularon entidades correctamente. Reasignadas: ${resultado.reasignadas.length}. No encontradas: ${resultado.noEncontradas.length}.`;
        setMensaje(msg);
        toast.showSuccess(msg);
        await cargar();
        return true;
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'No fue posible vincular las entidades.';
        setError(msg);
        toast.showError(msg);
        return false;
      } finally {
        setProcesando(false);
      }
    },
    [eventoAtpId, cargar, toast]
  );

  const handleDesvincularLote = useCallback(
    async (input: VincularEntidadesInputParcial): Promise<boolean> => {
      if (!puedeVincular || !eventoAtpId) return false;
      setProcesando(true);
      setError(null);
      setMensaje(null);

      try {
        const resultado = await desvincularEntidadesEventoAtp(eventoAtpId, input);
        const msg = `Se desvincularon entidades correctamente. No desvinculadas: ${resultado.noDesvinculadas.length}.`;
        setMensaje(msg);
        toast.showSuccess(msg);
        await cargar();
        return true;
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'No fue posible desvincular las entidades.';
        setError(msg);
        toast.showError(msg);
        return false;
      } finally {
        setProcesando(false);
      }
    },
    [puedeVincular, eventoAtpId, cargar, toast]
  );

  const contadoresDetalle = useMemo<ContadoresEntidadesEventoAtp>(() => {
    const incidentes = detalle?.vinculos?.incidentes?.length ?? 0;
    const eventosPrevencion = detalle?.vinculos?.eventosPrevencion?.length ?? 0;
    const recuperaciones = detalle?.vinculos?.recuperaciones?.length ?? 0;
    const eventosAsistenciaSocial = detalle?.vinculos?.eventosAsistenciaSocial?.length ?? 0;
    const total =
      detalle?.totalVinculados ??
      incidentes + eventosPrevencion + recuperaciones + eventosAsistenciaSocial;
    return {
      incidentes,
      eventosPrevencion,
      recuperaciones,
      eventosAsistenciaSocial,
      total,
    };
  }, [detalle]);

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
          badge={
            <div className={detailStyles.headerBadgesRow}>
              <EventoAtpEstadoChip estado={detalle.estado} size="sm" />
              <EventoAtpNivelBadge nivel={detalle.nivelAlerta} />
            </div>
          }
          description={`${obtenerEtiquetaTipoAmenaza(detalle.tipoAmenaza)} · Alerta ${obtenerEtiquetaNivelAlerta(detalle.nivelAlerta)} · ${detalle.totalVinculados} entidades vinculadas`}
          actionSlot={
            <>
              {puedeExportarSenapred ? (
                <Button
                  href={`/gestion/reportes?eventoAtpId=${detalle.id}`}
                  variant="outline"
                  size="md"
                  icon={<FileText size={16} />}
                  data-testid="btn-generar-alfa-evento-atp-detalle"
                >
                  Generar Informe ALFA
                </Button>
              ) : null}
              {puedeEditar && esAtpActivo ? (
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
          <EventoAtpKpiStrip
            contadores={contadoresDetalle}
            variant="page"
            activeCategoria={categoriaActiva}
            onSelectCategoria={setCategoriaActiva}
          />

          <EventoAtpMetaInfo evento={detalle} mostrarAuditoria />

          <EventoAtpEntidadesManager
            eventoAtpId={eventoAtpId}
            esAtpActivo={esAtpActivo}
            puedeVincular={puedeVincular}
            procesando={procesando}
            vinculos={detalle.vinculos}
            candidatos={candidatos}
            categoriaActiva={categoriaActiva}
            onCategoriaChange={setCategoriaActiva}
            onVincularLote={handleVincularLote}
            onDesvincularLote={handleDesvincularLote}
          />
        </>
      ) : null}

      <EventoAtpEliminarModal
        isOpen={mostrarEliminar && detalle !== null}
        evento={detalle}
        onClose={() => setMostrarEliminar(false)}
        onEliminado={handleEliminadoExitoso}
      />

      <div>
        <Button href={basePath} variant="ghost" size="sm">
          ← Volver al listado de Eventos ATP
        </Button>
      </div>
    </div>
  );
}
