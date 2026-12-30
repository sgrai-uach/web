'use client';

import { useCallback, useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { usePuedeVerMapaEncargado } from '@/hooks/usePermisosMando';
import { usePermisoMapaIntegral } from '@/hooks/usePermisoMapaIntegral';
import {
  construirUrlMapaInterno,
  ETIQUETA_MAPA_DESTINO,
  type TipoMapaDestino,
} from '@/lib/maps/mapaLinks';

export interface DestinoMapaInternoResult {
  destino: TipoMapaDestino | null;
  etiquetaDestino: string | null;
  tieneAccesoMapa: boolean;
  cargandoSesion: boolean;
  construirUrl: (opciones: {
    latitud: number;
    longitud: number;
    etiqueta?: string;
  }) => string | null;
}

export function useDestinoMapaInterno(
  preferido: TipoMapaDestino
): DestinoMapaInternoResult {
  const auth = useContext(AuthContext);
  const puedeVerOperativo = usePuedeVerMapaEncargado();
  const { tienePermiso: puedeVerIntegral, cargandoSesion } = usePermisoMapaIntegral();

  const tieneContextoSesion = Boolean(auth || puedeVerOperativo || puedeVerIntegral);

  let destino: TipoMapaDestino | null = null;

  if (!tieneContextoSesion && !cargandoSesion) {
    destino = preferido;
  } else if (cargandoSesion) {
    destino = null;
  } else if (preferido === 'integral') {
    destino = puedeVerIntegral ? 'integral' : puedeVerOperativo ? 'operativo' : null;
  } else {
    destino = puedeVerOperativo ? 'operativo' : puedeVerIntegral ? 'integral' : null;
  }

  const etiquetaDestino = destino ? ETIQUETA_MAPA_DESTINO[destino] : null;

  const construirUrl = useCallback(
    (opciones: { latitud: number; longitud: number; etiqueta?: string }) =>
      destino ? construirUrlMapaInterno(destino, opciones) : null,
    [destino]
  );

  return {
    destino,
    etiquetaDestino,
    tieneAccesoMapa: destino !== null,
    cargandoSesion,
    construirUrl,
  };
}
