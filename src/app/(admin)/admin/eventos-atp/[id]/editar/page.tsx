'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import CommonAccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import PageTitleCard from '@/components/common/PageTitleCard';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import EventoAtpEditarForm from '@/components/admin/eventos-atp/EventoAtpEditarForm';
import listadoStyles from '@/components/admin/eventos-atp/EventosAtpListado.module.css';
import { useEstadoSesionEventoAtp } from '@/hooks/usePermisoEventoAtp';
import { useEventoAtpActualizadoSocket } from '@/hooks/useEventoAtpActualizadoSocket';
import { usePuedeEditarEventoAtp } from '@/hooks/usePuedeEditarEventoAtp';
import { usePuedeLeerEventoAtp } from '@/hooks/usePuedeLeerEventoAtp';
import { obtenerEventoAtp } from '@/services/eventosAtpService';
import {
  ESTADO_EVENTO_ATP_LABEL,
  obtenerEtiquetaNivelAlerta,
  obtenerEtiquetaTipoAmenaza,
  type EventoAtpActualizadoPayload,
  type EventoAtpDetalle,
  type EventoAtpDetalleCompleto,
} from '@/types/eventoAtp';

export default function EditarEventoAtpPage() {
  const params = useParams<{ id: string }>();
  const eventoAtpId = params?.id;
  const pathname = usePathname() || '';
  const router = useRouter();
  const { cargandoSesion, rolUsuario } = useEstadoSesionEventoAtp();
  const puedeEditar = usePuedeEditarEventoAtp();
  const puedeLeer = usePuedeLeerEventoAtp();

  const basePath = pathname.startsWith('/gestion')
    ? '/gestion/admin/eventos-atp'
    : '/admin/eventos-atp';

  const [evento, setEvento] = useState<EventoAtpDetalleCompleto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | undefined>();
  const [avisoActualizacion, setAvisoActualizacion] = useState<string | null>(
    null
  );

  const cargar = useCallback(async () => {
    if (!eventoAtpId) return;

    setCargando(true);
    setError(null);
    setAvisoActualizacion(null);

    const respuesta = await obtenerEventoAtp(eventoAtpId);

    if (!respuesta.exito || !respuesta.datos) {
      setError(respuesta.mensaje);
      setCodigoError(respuesta.codigoError);
      setEvento(null);
      setCargando(false);
      return;
    }

    setEvento(respuesta.datos);
    setCargando(false);
  }, [eventoAtpId]);

  useEffect(() => {
    if (cargandoSesion || !puedeEditar || !puedeLeer) return;
    queueMicrotask(() => {
      void cargar();
    });
  }, [cargar, cargandoSesion, puedeEditar, puedeLeer]);

  const handleEventoActualizado = useCallback(
    (payload: EventoAtpActualizadoPayload) => {
      if (!eventoAtpId || payload.id !== eventoAtpId) return;

      setEvento((prev) =>
        prev && prev.id === payload.id ? { ...prev, ...payload } : prev
      );

      const cerrado =
        payload.estado === 'FINALIZADO' || payload.estado === 'CANCELADO';
      setAvisoActualizacion(
        cerrado
          ? `El Evento ATP ${payload.codigo} fue finalizado por otro usuario durante tu edición. El formulario quedó en modo solo lectura.`
          : `El Evento ATP ${payload.codigo} fue actualizado por otro usuario. Se muestran los datos vigentes.`
      );
    },
    [eventoAtpId]
  );

  useEventoAtpActualizadoSocket({
    enabled:
      !cargandoSesion && puedeEditar && puedeLeer && Boolean(eventoAtpId),
    onActualizado: handleEventoActualizado,
  });

  const handleUpdated = useCallback(
    (actualizado: EventoAtpDetalle) => {
      router.push(`${basePath}/${actualizado.id}`);
    },
    [basePath, router]
  );

  if (cargandoSesion) {
    return null;
  }

  if (!puedeEditar || !puedeLeer) {
    return (
      <div className={listadoStyles.page}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/' },
            { label: 'Administración' },
            { label: 'Eventos ATP', href: basePath },
            { label: 'Editar' },
          ]}
        />
        <CommonAccesoDenegadoState
          rolUsuario={rolUsuario}
          modulo="la Edición de Evento ATP"
          mensajePersonalizado="Se requiere el permiso 'eventos_atp:editar', el permiso 'eventos_atp:leer' o el rol Administrador para editar un Evento ATP."
          botonVolverHref={basePath}
          botonVolverTexto="Volver al Catálogo de Eventos ATP"
        />
      </div>
    );
  }

  if (!eventoAtpId) return null;

  return (
    <div className={listadoStyles.page}>
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Administración' },
          { label: 'Eventos ATP', href: basePath },
          { label: evento?.codigo ?? 'Editar', href: evento ? `${basePath}/${evento.id}` : undefined },
          { label: 'Editar' },
        ]}
      />

      {evento ? (
        <PageTitleCard
          title={`Editar ${evento.codigo}`}
          badge="Evento ATP"
          description={`${obtenerEtiquetaTipoAmenaza(evento.tipoAmenaza)} · Alerta ${obtenerEtiquetaNivelAlerta(evento.nivelAlerta)} · ${ESTADO_EVENTO_ATP_LABEL[evento.estado]}`}
          actionSlot={
            <Button
              href={`${basePath}/${evento.id}`}
              variant="outline"
              size="md"
            >
              Ver detalle
            </Button>
          }
        />
      ) : null}

      {error ? (
        <InlineNotice variant="error" title="No fue posible cargar el Evento ATP">
          <div>{error}</div>
          {codigoError !== 403 && codigoError !== 404 ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void cargar()}
              className={listadoStyles.retryButton}
            >
              Reintentar
            </Button>
          ) : null}
        </InlineNotice>
      ) : null}

      {avisoActualizacion ? (
        <InlineNotice
          variant="warning"
          title="Evento ATP actualizado por otro usuario"
        >
          {avisoActualizacion}
        </InlineNotice>
      ) : null}

      {cargando ? (
        <p>Cargando Evento ATP...</p>
      ) : evento ? (
        <EventoAtpEditarForm
          key={`${evento.id}-${evento.actualizadoEn}-${evento.estado}`}
          evento={evento}
          basePath={basePath}
          onUpdated={handleUpdated}
        />
      ) : null}

      <Button href={basePath} variant="ghost" size="sm">
        ← Volver al listado de Eventos ATP
      </Button>
    </div>
  );
}
