'use client';

import { useContext, useEffect, useMemo, useRef } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import { NOMBRES_CUADRANTES_ESTANDAR } from '@/services/catalogosService';

export interface CuadranteInicialAplicarPayload {
  cuadranteId: string;
  cuadranteNombre: string;
}

export interface UseAplicarCuadranteInicialOptions {
  tieneFiltroEnUrl?: boolean;
  onAplicar: (payload: CuadranteInicialAplicarPayload) => void;
}

/**
 * Resuelve el nombre del cuadrante del usuario de forma compatible con listas de opciones
 * que pueden usar nombres completos ("Cuadrante Norte") o cortos ("Norte").
 */
export function resolverNombreCuadranteEnOpciones(
  nombre: string | null | undefined,
  opciones: readonly string[] = NOMBRES_CUADRANTES_ESTANDAR
): string {
  if (!nombre) return '';
  if (opciones.includes(nombre)) return nombre;

  const sinPrefijo = nombre.replace(/^Cuadrante\s+/i, '').trim();
  const encontradaSinPrefijo = opciones.find(
    (opt) => opt.toLowerCase() === sinPrefijo.toLowerCase()
  );
  if (encontradaSinPrefijo) return encontradaSinPrefijo;

  const conPrefijo = `Cuadrante ${sinPrefijo}`;
  const encontradaConPrefijo = opciones.find(
    (opt) => opt.toLowerCase() === conPrefijo.toLowerCase()
  );
  if (encontradaConPrefijo) return encontradaConPrefijo;

  return nombre;
}

/**
 * Expone el cuadrante inicial asignado al usuario autenticado (cuando su rol no es global).
 * Opera de forma síncrona sobre AuthContext sin disparar peticiones HTTP adicionales.
 */
export function useCuadranteInicialUsuario() {
  const auth = useContext(AuthContext);

  const usuario = auth?.usuario ?? null;
  const sesionCargada = auth ? !auth.cargando : true;
  const usuarioId = usuario?.id ?? null;
  const esRolGlobal = Boolean(usuario?.rolEsGlobal);
  const esAdmin =
    usuario?.rolCodigo === 'ADMIN' || usuario?.rolCodigo === 'ADMINISTRADOR';
  const esRestringidoACuadrante = Boolean(
    usuario && !esRolGlobal && !esAdmin && !usuario.soloTerreno
  );

  const cuadranteIdUsuario = useMemo(() => {
    if (!usuario || esRolGlobal) return null;
    return usuario.cuadranteId ?? null;
  }, [usuario, esRolGlobal]);

  const cuadranteNombreUsuario = useMemo(() => {
    if (!cuadranteIdUsuario) return null;
    const nombreBase =
      usuario?.cuadranteNombre ?? obtenerNombreCuadrante(cuadranteIdUsuario);
    return nombreBase
      ? resolverNombreCuadranteEnOpciones(nombreBase, NOMBRES_CUADRANTES_ESTANDAR)
      : null;
  }, [cuadranteIdUsuario, usuario?.cuadranteNombre]);

  return {
    usuarioId,
    sesionCargada,
    esRolGlobal,
    esRestringidoACuadrante,
    cuadranteIdUsuario,
    cuadranteNombreUsuario,
  };
}

/**
 * Aplica el cuadrante inicial del usuario exactamente una vez por sesión autenticada,
 * evitando sobrescribir filtros explícitos en URL o volver a aplicarlo tras limpiar filtros.
 */
export function useAplicarCuadranteInicial({
  tieneFiltroEnUrl = false,
  onAplicar,
}: UseAplicarCuadranteInicialOptions) {
  const {
    usuarioId,
    sesionCargada,
    cuadranteIdUsuario,
    cuadranteNombreUsuario,
  } = useCuadranteInicialUsuario();

  const inicializadoUsuarioRef = useRef<string | null>(null);
  const onAplicarRef = useRef(onAplicar);

  useEffect(() => {
    onAplicarRef.current = onAplicar;
  }, [onAplicar]);

  useEffect(() => {
    if (!sesionCargada || !usuarioId) return;
    if (inicializadoUsuarioRef.current === usuarioId) return;

    inicializadoUsuarioRef.current = usuarioId;

    if (tieneFiltroEnUrl || !cuadranteIdUsuario) return;

    onAplicarRef.current({
      cuadranteId: cuadranteIdUsuario,
      cuadranteNombre: cuadranteNombreUsuario ?? '',
    });
  }, [
    sesionCargada,
    usuarioId,
    tieneFiltroEnUrl,
    cuadranteIdUsuario,
    cuadranteNombreUsuario,
  ]);

  return {
    usuarioId,
    sesionCargada,
    cuadranteIdUsuario,
    cuadranteNombreUsuario,
  };
}
