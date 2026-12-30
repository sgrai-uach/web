'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { NOMBRES_CUADRANTES_ESTANDAR } from '@/services/catalogosService';
import {
  useAplicarCuadranteInicial,
  resolverNombreCuadranteEnOpciones,
} from '@/hooks/useCuadranteInicialUsuario';
import { patrullasService, DEFAULT_ENCARGADO_ID } from '@/services/patrullasService';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import type {
  FiltrosPatrullas,
  PatrullaVerificadoraDTO,
  PaginacionMeta,
  PatrullaActualizadaSocketPayload,
  MisionAsignadaSocketPayload,
  PatrullaCreadaSocketPayload,
  PatrullaDesactivadaSocketPayload,
  EstadoPatrullaEnum,
} from '@/types/patrullas';

export const FILTROS_PATRULLAS_DEFECTO: FiltrosPatrullas = {
  busqueda: '',
  estado: 'TODOS',
  cuadrante: 'TODAS',
  page: 1,
  limit: 20,
};

export const META_PATRULLAS_DEFECTO: PaginacionMeta = {
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 1,
  hasNext: false,
  hasPrev: false,
};

export interface UsePatrullasOptions {
  userId?: string;
  enabled?: boolean;
}

export function usePatrullas({
  userId = DEFAULT_ENCARGADO_ID,
  enabled = true,
}: UsePatrullasOptions = {}) {
  const [filtros, setFiltrosState] = useState<FiltrosPatrullas>(FILTROS_PATRULLAS_DEFECTO);
  useAplicarCuadranteInicial({
    onAplicar: ({ cuadranteId, cuadranteNombre }) => {
      const nombreEnSelect =
        resolverNombreCuadranteEnOpciones(cuadranteNombre, NOMBRES_CUADRANTES_ESTANDAR) || 'TODAS';
      setFiltrosState((prev) => {
        if (prev.cuadranteId || (prev.cuadrante && prev.cuadrante !== 'TODAS')) {
          return prev;
        }
        return {
          ...prev,
          cuadrante: nombreEnSelect,
          cuadranteId,
        };
      });
    },
  });
  const [patrullas, setPatrullas] = useState<PatrullaVerificadoraDTO[]>([]);
  const [meta, setMeta] = useState<PaginacionMeta>(META_PATRULLAS_DEFECTO);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);
  const [conectado, setConectado] = useState<boolean>(false);
  const [ultimoEvento, setUltimoEvento] = useState<string | null>(null);

  const consultar = useCallback(
    async (filtrosActuales: FiltrosPatrullas) => {
      if (!enabled) return;
      setCargando(true);
      setError(null);
      setEsForbidden(false);

      try {
        const res = await patrullasService.listar(filtrosActuales, userId);
        if (res.exito) {
          setPatrullas(res.data);
          setMeta(res.meta);
        } else {
          setError(res.mensaje);
          if (res.esForbidden) {
            setEsForbidden(true);
          }
        }
      } catch {
        setError('Error al consultar el listado de patrullas verificadoras.');
      } finally {
        setCargando(false);
      }
    },
    [userId, enabled]
  );

  // Recarga al cambiar filtros
  useEffect(() => {
    let activo = true;
    const timer = setTimeout(() => {
      if (activo) {
        consultar(filtros);
      }
    }, 0);

    return () => {
      activo = false;
      clearTimeout(timer);
    };
  }, [consultar, filtros]);

  // Manejo de eventos WebSocket en tiempo real
  const filtrosRef = useRef(filtros);
  useEffect(() => {
    filtrosRef.current = filtros;
  }, [filtros]);

  const consultarRef = useRef(consultar);
  const eventosProcesadosRef = useRef<Map<string, number>>(new Map());
  useEffect(() => {
    consultarRef.current = consultar;
  }, [consultar]);

  useEffect(() => {
    if (!enabled) return;

    const esEventoDuplicado = (clave: string, ventanaMs = 4000): boolean => {
      const ahora = Date.now();
      const ultimoProc = eventosProcesadosRef.current.get(clave);
      if (ultimoProc && ahora - ultimoProc < ventanaMs) {
        return true;
      }
      eventosProcesadosRef.current.set(clave, ahora);
      return false;
    };

    const socket = getSocket();

    if (!socket.connected) {
      socket.connect();
    }

    const desuscribirSalas = suscribirSalasSocket(socket, [
      { sala: 'encargado', eventosJoin: ['join'], eventosLeave: ['leave'] },
      { sala: 'sala:encargados', eventosJoin: ['unirse'], eventosLeave: ['salir'] },
      { sala: 'mapa', eventosJoin: ['join', 'unirse'], eventosLeave: ['leave', 'salir'] },
    ]);

    const onConnect = () => {
      setConectado(true);
    };

    const onDisconnect = () => {
      setConectado(false);
    };

    if (socket.connected) {
      queueMicrotask(() => {
        setConectado(true);
      });
    }

    const handlePatrullaActualizada = (payload: PatrullaActualizadaSocketPayload) => {
      if (!payload?.patrullaId) return;
      if (esEventoDuplicado(`patrulla-act:${payload.patrullaId}:${payload.estado}:${payload.misionActivaId || ''}`)) {
        return;
      }

      const nombre = payload.nombre || 'Patrulla';
      const nuevoEstado: EstadoPatrullaEnum = payload.estado;
      setUltimoEvento(`Patrulla ${nombre}: estado actualizado a ${formatearEstado(nuevoEstado)}`);

      setPatrullas((prev) => {
        const index = prev.findIndex((p) => p.id === payload.patrullaId);
        if (index === -1) {
          return prev;
        }

        const actualizada: PatrullaVerificadoraDTO = {
          ...prev[index],
          estado: nuevoEstado,
          actualizadoEn: payload.actualizadoEn || new Date().toISOString(),
          misionActiva:
            nuevoEstado === 'DISPONIBLE'
              ? null
              : payload.misionActivaId
              ? prev[index].misionActiva || {
                  id: payload.misionActivaId,
                  codigo: `MIS-${payload.misionActivaId.slice(0, 4)}`,
                  titulo: 'Misión operativa en curso',
                  tipoMision:
                    nuevoEstado === 'EN_VERIFICACION'
                      ? 'VERIFICACION'
                      : nuevoEstado === 'EN_RECUPERACION'
                      ? 'RECUPERACION'
                      : nuevoEstado === 'EN_PREVENCION'
                      ? 'PREVENCION'
                      : 'OPERATIVA',
                  estado: 'EN_CURSO',
                  prioridad: 'ALTA',
                  incidenteId: payload.incidenteId,
                }
              : prev[index].misionActiva,
        };

        const nuevaLista = [...prev];
        nuevaLista[index] = actualizada;
        return nuevaLista;
      });
    };

    const handleMisionAsignada = (payload: MisionAsignadaSocketPayload) => {
      if (!payload?.patrullaId) return;
      if (esEventoDuplicado(`mision-asig:${payload.patrullaId}:${payload.misionId}`)) {
        return;
      }

      setUltimoEvento(`Misión ${payload.codigo || ''} asignada a patrulla`);

      setPatrullas((prev) => {
        const index = prev.findIndex((p) => p.id === payload.patrullaId);
        if (index === -1) {
          return prev;
        }

        const nuevoEstado: EstadoPatrullaEnum =
          payload.tipoMision === 'VERIFICACION'
            ? 'EN_VERIFICACION'
            : payload.tipoMision === 'RECUPERACION'
            ? 'EN_RECUPERACION'
            : payload.tipoMision === 'PREVENCION'
            ? 'EN_PREVENCION'
            : 'EN_MISION';

        const actualizada: PatrullaVerificadoraDTO = {
          ...prev[index],
          estado: nuevoEstado,
          actualizadoEn: payload.asignadoEn || new Date().toISOString(),
          misionActiva: {
            id: payload.misionId,
            codigo: payload.codigo,
            titulo: `Misión ${payload.codigo}`,
            tipoMision: payload.tipoMision,
            estado: 'EN_CURSO',
            prioridad: 'ALTA',
            incidenteId: payload.incidenteId,
          },
        };

        const nuevaLista = [...prev];
        nuevaLista[index] = actualizada;
        return nuevaLista;
      });
    };

    const handlePatrullaCreada = (payload: PatrullaCreadaSocketPayload) => {
      if (!payload?.patrullaId) return;
      if (esEventoDuplicado(`patrulla-creada:${payload.patrullaId}`)) {
        return;
      }
      const nombre = payload.nombre || payload.codigo || 'Nueva Patrulla';
      setUltimoEvento(`Nueva patrulla incorporada: ${nombre} (${formatearEstado(payload.estado, 'Disponible')})`);
      consultarRef.current(filtrosRef.current);
    };

    const handlePatrullaDesactivada = (payload: PatrullaDesactivadaSocketPayload) => {
      if (!payload?.patrullaId) return;
      if (esEventoDuplicado(`patrulla-desact:${payload.patrullaId}`)) {
        return;
      }
      const nombre = payload.nombre || 'Patrulla';
      setUltimoEvento(`Patrulla dada de baja: ${nombre}`);
      setPatrullas((prev) => {
        const existe = prev.some((p) => p.id === payload.patrullaId);
        if (existe) {
          setMeta((prevMeta) => ({
            ...prevMeta,
            total: Math.max(0, prevMeta.total - 1),
          }));
          return prev.filter((p) => p.id !== payload.patrullaId);
        }
        return prev;
      });
    };

    const handleRecuperacionCreada = (rawPayload: unknown) => {
      const evento =
        rawPayload && typeof rawPayload === 'object' && 'data' in rawPayload
          ? (rawPayload as { data: { patrulla?: { id?: string; nombre?: string }; mision?: { id?: string; codigo?: string; titulo?: string; estado?: string }; prioridad?: string; sector?: string; actualizadoEn?: string } }).data
          : (rawPayload as { patrulla?: { id?: string; nombre?: string }; mision?: { id?: string; codigo?: string; titulo?: string; estado?: string }; prioridad?: string; sector?: string; actualizadoEn?: string });
      const patrullaId = evento?.patrulla?.id;
      if (!patrullaId) return;

      setUltimoEvento(
        `Patrulla ${evento.patrulla?.nombre || ''} asignada a recuperación en ${evento.sector || 'terreno'}`
      );

      setPatrullas((prev) => {
        const index = prev.findIndex((p) => p.id === patrullaId);
        if (index === -1) return prev;
        const actualizada: PatrullaVerificadoraDTO = {
          ...prev[index],
          estado: 'EN_RECUPERACION',
          actualizadoEn: evento.actualizadoEn || new Date().toISOString(),
          misionActiva: evento.mision?.id
            ? {
                id: evento.mision.id,
                codigo: evento.mision.codigo || 'MIS-REC',
                titulo: evento.mision.titulo || 'Operativo de recuperación',
                tipoMision: 'RECUPERACION',
                estado: evento.mision.estado || 'DESPACHADA',
                prioridad: evento.prioridad || 'MEDIA',
                incidenteId: null,
              }
            : prev[index].misionActiva,
        };
        const nuevaLista = [...prev];
        nuevaLista[index] = actualizada;
        return nuevaLista;
      });
    };

    const handleRecuperacionActualizada = (rawPayload: unknown) => {
      type RecuperacionActualizadaResumen = {
        accion?: string;
        estado?: string;
        patrulla?: { id?: string; nombre?: string; estado?: string };
      };
      const payloadObj =
        rawPayload && typeof rawPayload === 'object'
          ? (rawPayload as { data?: RecuperacionActualizadaResumen } & RecuperacionActualizadaResumen)
          : null;
      const evento: RecuperacionActualizadaResumen | undefined =
        payloadObj && 'data' in payloadObj && payloadObj.data
          ? payloadObj.data
          : payloadObj ?? undefined;
      if (!evento) return;

      if (evento.accion === 'CERRADA' || evento.estado === 'COMPLETADA') {
        const patrullaId = evento.patrulla?.id;
        if (patrullaId && evento.patrulla?.estado === 'DISPONIBLE') {
          setPatrullas((prev) =>
            prev.map((p) =>
              p.id === patrullaId
                ? { ...p, estado: 'DISPONIBLE', misionActiva: null }
                : p
            )
          );
          return;
        }
        consultarRef.current(filtrosRef.current);
        return;
      }

      consultarRef.current(filtrosRef.current);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('patrulla:actualizada', handlePatrullaActualizada);
    socket.on('patrulla:liberada', handlePatrullaActualizada);
    socket.on('mision:asignada', handleMisionAsignada);
    socket.on('patrulla:creada', handlePatrullaCreada);
    socket.on('patrulla:desactivada', handlePatrullaDesactivada);
    socket.on('recuperacion:creada', handleRecuperacionCreada);
    socket.on('recuperacion:actualizada', handleRecuperacionActualizada);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('patrulla:actualizada', handlePatrullaActualizada);
      socket.off('patrulla:liberada', handlePatrullaActualizada);
      socket.off('mision:asignada', handleMisionAsignada);
      socket.off('patrulla:creada', handlePatrullaCreada);
      socket.off('patrulla:desactivada', handlePatrullaDesactivada);
      socket.off('recuperacion:creada', handleRecuperacionCreada);
      socket.off('recuperacion:actualizada', handleRecuperacionActualizada);
      desuscribirSalas();
    };
  }, [enabled]);

  const setFiltros = useCallback((nuevosFiltros: Partial<FiltrosPatrullas>) => {
    setFiltrosState((prev) => ({
      ...prev,
      ...nuevosFiltros,
      page: 1, // Reset a página 1 al filtrar
    }));
  }, []);

  const cambiarPagina = useCallback((nuevaPagina: number) => {
    setFiltrosState((prev) => ({ ...prev, page: nuevaPagina }));
  }, []);

  const cambiarLimite = useCallback((nuevoLimite: number) => {
    setFiltrosState((prev) => ({ ...prev, limit: nuevoLimite, page: 1 }));
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltrosState(FILTROS_PATRULLAS_DEFECTO);
  }, []);

  const recargar = useCallback(() => {
    consultar(filtros);
  }, [consultar, filtros]);

  const hayFiltrosActivos = useMemo(() => {
    return Boolean(
      (filtros.busqueda && filtros.busqueda.trim() !== '') ||
        (filtros.estado && filtros.estado !== 'TODOS') ||
        (filtros.cuadrante && filtros.cuadrante !== 'TODAS') ||
        filtros.cuadranteId
    );
  }, [filtros]);

  const dotacionResumen = useMemo(() => {
    const total = patrullas.length;
    const disponibles = patrullas.filter((p) => p.estado === 'DISPONIBLE').length;
    const enMision = patrullas.filter(
      (p) =>
        p.estado === 'EN_VERIFICACION' ||
        p.estado === 'EN_MISION' ||
        p.estado === 'EN_PREVENCION' ||
        p.estado === 'EN_RECUPERACION'
    ).length;
    const noDisponibles = patrullas.filter((p) => p.estado === 'NO_DISPONIBLE').length;

    return { total, disponibles, enMision, noDisponibles };
  }, [patrullas]);

  return {
    patrullas,
    meta,
    cargando,
    error,
    esForbidden,
    conectado,
    ultimoEvento,
    filtros,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
    dotacionResumen,
  };
}
