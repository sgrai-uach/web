'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Compass, Eye } from 'lucide-react';
import { DetailDrawer } from '@/components/common/drawer';
import Chip from '@/components/ui/Chip';
import {
  DEFAULT_ENCARGADO_ID,
  obtenerDetalleMision,
} from '@/services/misionesService';
import type { MisionDetalleCompleto } from '@/types/misiones';
import { MisionSkeletonLoader } from '@/components/mando/mision/MisionSkeletonLoader';
import {
  MisionDetalleHeaderBadges,
  MisionDetalleHeaderMeta,
  obtenerTituloMisionSincronizado,
} from '@/components/mando/mision/MisionDetalleHeader';
import { MisionDetalleErrorState } from '@/components/mando/mision/MisionDetalleErrorState';
import { MisionDetalleContenido } from '@/components/mando/mision/MisionDetalleContenido';

interface SupervisorMisionDetalleDrawerProps {
  misionId: string | null;
  userId?: string;
  onCerrar: () => void;
}

export const SupervisorMisionDetalleDrawer: React.FC<
  SupervisorMisionDetalleDrawerProps
> = ({ misionId, userId = DEFAULT_ENCARGADO_ID, onCerrar }) => {
  const [mision, setMision] = useState<MisionDetalleCompleto | null>(null);
  const [cargando, setCargando] = useState<boolean>(Boolean(misionId));
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!misionId) {
      queueMicrotask(() => {
        setMision(null);
        setCargando(false);
        setError(null);
        setCodigoError(undefined);
      });
      return;
    }
    let activo = true;

    queueMicrotask(() => {
      if (!activo) return;
      setMision(null);
      setCargando(true);
      setError(null);
      setCodigoError(undefined);
    });

    void (async () => {
      const res = await obtenerDetalleMision(misionId, userId);
      if (!activo) return;
      if (res.exito && res.datos) {
        setMision(res.datos);
      } else {
        setMision(null);
        setError(res.mensaje);
        setCodigoError(res.codigoError);
      }
      setCargando(false);
    })();

    return () => {
      activo = false;
    };
  }, [misionId, userId]);

  if (!misionId) return null;

  const tituloCabecera = mision
    ? obtenerTituloMisionSincronizado(mision)
    : 'Inspección de Misión Táctica';

  return (
    <DetailDrawer
      isOpen={Boolean(misionId)}
      onClose={onCerrar}
      size="lg"
      entityLabel="Misión Táctica"
      entityIcon={<Compass size={12} aria-hidden="true" />}
      title={tituloCabecera}
      titleId="supervisor-mision-drawer-titulo"
      backdropTestId="supervisor-mision-drawer"
      closeButtonLabel="Cerrar detalle"
      loading={cargando}
      loadingContent={<MisionSkeletonLoader />}
      headerActions={
        <Chip variant="solid-teal" size="sm" icon={<Eye size={12} />}>
          Solo lectura
        </Chip>
      }
      headerBadges={
        mision ? (
          <MisionDetalleHeaderBadges mision={mision} mostrarCodigo />
        ) : undefined
      }
      headerMeta={
        mision ? (
          <MisionDetalleHeaderMeta mision={mision} mostrarInicioSinIniciar />
        ) : undefined
      }
      footerNote={
        !error && mision ? (
          <>
            <Clock size={14} aria-hidden="true" />
            <span>Vista informativa de solo lectura — sin acciones operativas</span>
          </>
        ) : undefined
      }
    >
      {error ? (
        <MisionDetalleErrorState error={error} codigoError={codigoError} />
      ) : mision ? (
        <MisionDetalleContenido
          mision={mision}
          userId={userId}
          soloLectura
          tiempoRealHitos={false}
        />
      ) : null}
    </DetailDrawer>
  );
};

export default SupervisorMisionDetalleDrawer;
