'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import InlineNotice from '@/components/ui/InlineNotice';
import { cuadrillasService } from '@/services/cuadrillasService';
import { misionesService } from '@/services/misionesService';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type { IncidenteDetalle } from '@/services/incidentesService';
import type { CuadrillaItem } from '@/types/cuadrilla';
import type { PrioridadMision, DespacharCuadrillaResponse } from '@/types/misiones';
import { formatearEstado, formatearPrioridad } from '@/lib/utils/estadoUtils';
import { HardHat, ShieldCheck, CheckCircle2, Truck } from 'lucide-react';
import styles from './ModalAsignarCuadrilla.module.css';

function calcularTotalIntegrantesCuadrilla(cuad: CuadrillaItem): number {
  const trabajadores = Array.isArray(cuad.trabajadores) ? cuad.trabajadores : [];
  const baseTrabajadores =
    trabajadores.length > 0 ? trabajadores.length : (cuad.totalTrabajadores ?? 0);
  const delegadoYaIncluido =
    Boolean(cuad.delegado?.id) &&
    trabajadores.some((t) => t.usuarioId === cuad.delegado?.id);
  const sumaDelegado = cuad.delegado && !delegadoYaIncluido ? 1 : 0;
  return baseTrabajadores + sumaDelegado;
}

export interface ModalAsignarCuadrillaProps {
  isOpen: boolean;
  onClose: () => void;
  incidente: IncidenteDetalle | null;
  userId?: string;
  onSuccess?: (resultado: DespacharCuadrillaResponse['data']) => void;
}

const OPCIONES_PRIORIDAD = [
  { value: 'BAJA', label: 'Baja - Atención rutinaria' },
  { value: 'MEDIA', label: 'Media - Atención estándar' },
  { value: 'ALTA', label: 'Alta - Respuesta prioritaria' },
  { value: 'CRITICA', label: 'Crítica - Despliegue inmediato' },
];

export const ModalAsignarCuadrilla: React.FC<ModalAsignarCuadrillaProps> = ({
  isOpen,
  onClose,
  incidente,
  userId,
  onSuccess,
}) => {
  const [cuadrillasDisponibles, setCuadrillasDisponibles] = useState<CuadrillaItem[]>([]);
  const [cargandoCuadrillas, setCargandoCuadrillas] = useState<boolean>(false);
  const [errorCargaCuadrillas, setErrorCargaCuadrillas] = useState<string | null>(null);

  // Campos del formulario inicializados de forma reactiva a partir del incidente
  const [cuadrillaId, setCuadrillaId] = useState<string>('');
  const [prioridad, setPrioridad] = useState<PrioridadMision>(
    (incidente?.prioridad as PrioridadMision) || 'MEDIA'
  );
  const [titulo, setTitulo] = useState<string>(
    incidente ? `Atención táctica - ${incidente.codigo}` : ''
  );
  const [descripcion, setDescripcion] = useState<string>('');

  // Estados de envío y feedback
  const [enviando, setEnviando] = useState<boolean>(false);
  const [errorApi, setErrorApi] = useState<string | null>(null);

  // 1. Detección de misión de verificación previa
  const misionVerificacion = useMemo(() => {
    if (!incidente?.misiones) return null;
    return (
      incidente.misiones.find(
        (m) =>
          m.tipoMision === 'VERIFICACION' &&
          m.estado !== 'CANCELADA' &&
          m.estado !== 'RECHAZADA'
      ) || null
    );
  }, [incidente]);

  const patrullaAsignada = misionVerificacion?.patrulla;

  // Cargar cuadrillas disponibles y reiniciar campos únicamente al abrir o cambiar de incidente.id
  const incidenteRef = useRef(incidente);

  useEffect(() => {
    incidenteRef.current = incidente;
  }, [incidente]);

  const incidenteIdActual = incidente?.id ?? null;

  useEffect(() => {
    if (!isOpen || !incidenteIdActual) return;

    const incActual = incidenteRef.current;
    if (!incActual) return;

    let cancelado = false;

    // Diferir el reinicio de campos y la consulta mediante queueMicrotask evita
    // renders síncronos en cascada dentro del efecto y, al prescindir de refs
    // de bloqueo por ID, garantiza que el segundo montaje de React StrictMode
    // ejecute normalmente la carga de cuadrillas disponibles.
    queueMicrotask(() => {
      if (cancelado) return;

      setPrioridad((incActual.prioridad as PrioridadMision) || 'MEDIA');
      setTitulo(`Atención táctica - ${incActual.codigo}`);
      setDescripcion('');
      setCuadrillaId('');
      setErrorApi(null);
      setErrorCargaCuadrillas(null);
      setCuadrillasDisponibles([]);
      setCargandoCuadrillas(true);

      cuadrillasService
        .obtenerCuadrillas({
          pagina: 1,
          limite: 100,
          estado: 'DISPONIBLE',
        })
        .then((res) => {
          if (cancelado) return;
          setCuadrillasDisponibles(res.cuadrillas || []);
          setCargandoCuadrillas(false);
        })
        .catch(() => {
          if (cancelado) return;
          setErrorCargaCuadrillas('No se pudo cargar la dotación de cuadrillas disponibles.');
          setCargandoCuadrillas(false);
        });
    });

    return () => {
      cancelado = true;
    };
  }, [isOpen, incidenteIdActual]);

  // Refrescar lista de cuadrillas disponibles en vivo cuando alguna pasa a DISPONIBLE (H68)
  useEffect(() => {
    if (!isOpen || !incidente) return;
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

      const handleCuadrillaActualizada = (rawPayload: unknown) => {
        const p = rawPayload as Record<string, unknown> | null | undefined;
        const raw = (p?.datos || p?.data || rawPayload) as Record<string, unknown> | null | undefined;
        const estado = typeof raw?.estado === 'string' ? raw.estado.toUpperCase() : '';
        const id =
          typeof raw?.id === 'string'
            ? raw.id
            : typeof raw?.cuadrillaId === 'string'
              ? raw.cuadrillaId
              : '';
        if (estado === 'DISPONIBLE' || id) {
          void cuadrillasService
            .obtenerCuadrillas({ pagina: 1, limite: 100, estado: 'DISPONIBLE' })
            .then((res) => {
              if (isMounted && res?.cuadrillas) {
                setCuadrillasDisponibles(res.cuadrillas);
              }
            })
            .catch(() => {
              // Ignorar error silencioso en refresco en vivo
            });
        }
      };

      socket.on('cuadrilla:actualizada', handleCuadrillaActualizada);

      return () => {
        isMounted = false;
        desuscribirSalas();
        socket.off('cuadrilla:actualizada', handleCuadrillaActualizada);
      };
    } catch {
      return () => {
        isMounted = false;
      };
    }
  }, [isOpen, incidente]);

  if (!isOpen || !incidente) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cuadrillaId) {
      setErrorApi('Debe seleccionar una cuadrilla operativa para realizar el despacho.');
      return;
    }

    try {
      setEnviando(true);
      setErrorApi(null);

      const res = await misionesService.despacharCuadrilla(
        {
          tipoMision: 'ATENCION_CUADRILLA',
          incidenteId: incidente.id,
          cuadrillaId,
          titulo: titulo.trim() || undefined,
          descripcion: descripcion.trim() || undefined,
          prioridad,
        },
        userId
      );

      if (!res.exito || !res.datos) {
        setErrorApi(res.mensaje || 'Error al procesar el despacho de la cuadrilla operativa.');
        setEnviando(false);
        return;
      }

      // Éxito: notificar al padre y cerrar modal
      onSuccess?.(res.datos);
      onClose();
    } catch {
      setErrorApi('Ocurrió un error inesperado al comunicarse con el servidor.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Despachar Cuadrilla Operativa"
      onClose={onClose}
      maxWidth="620px"
    >
      <form onSubmit={handleSubmit} className={styles.container}>
        {/* Resumen del incidente */}
        <div className={styles.incidenteInfoBox}>
          <div className={styles.incidenteInfoTitulo}>
            <Truck size={16} aria-hidden="true" />
            <span>Incidente: {incidente.codigo} - {incidente.tipoAfectacion}</span>
          </div>
          <div className={styles.incidenteInfoDetalle}>
            <strong>Ubicación:</strong> {incidente.direccion}
          </div>
          <div className={styles.incidenteInfoDetalle}>
            <strong>Estado actual:</strong> {formatearEstado(incidente.estado)} |{' '}
            <strong>Prioridad:</strong> {formatearPrioridad(incidente.prioridad)}
          </div>
        </div>

        {/* Tarjeta informativa de relevo táctico cuando la patrulla continúa activa */}
        {patrullaAsignada && misionVerificacion?.estado !== 'COMPLETADA' && (
          <div className={styles.patrullaRelevoCard} role="status">
            <ShieldCheck size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            <div>
              <strong>Relevo de Patrulla en Terreno</strong>
              <div>
                Al confirmar el despacho de la cuadrilla, la patrulla verificadora{' '}
                <strong>{patrullaAsignada.nombre}</strong> será automáticamente relevada a estado{' '}
                <strong>Disponible</strong> y su misión previa se marcará como <strong>Completada</strong>.
              </div>
            </div>
          </div>
        )}

        {/* Tarjeta de antecedentes técnicos: cuando la patrulla ya concluyó la evaluación */}
        {patrullaAsignada && misionVerificacion?.estado === 'COMPLETADA' && (
          <div className={styles.patrullaConcluidaCard} role="status">
            <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            <div>
              <strong>Diagnóstico Técnico en Terreno Completado</strong>
              <div>
                Evaluación técnica en terreno finalizada por la patrulla{' '}
                <strong>{patrullaAsignada.nombre}</strong>. La unidad ya se encuentra liberada y en estado{' '}
                <strong>Disponible</strong>.
              </div>
            </div>
          </div>
        )}

        {/* Alerta de error API (incluyendo 409 Conflict VERIFICACION_EN_CURSO) */}
        {errorApi && (
          <InlineNotice variant="error">
            {errorApi}
          </InlineNotice>
        )}

        {errorCargaCuadrillas && (
          <InlineNotice variant="warning">
            {errorCargaCuadrillas}
          </InlineNotice>
        )}

        {/* Formulario */}
        <div className={styles.formGrid}>
          {/* Selector de cuadrilla */}
          <div className={styles.formGroup}>
            <label htmlFor="selector-cuadrilla-despacho" className={styles.formLabel}>
              <HardHat size={14} aria-hidden="true" />
              <span>Cuadrilla Operativa</span>
              <span className={styles.requiredMark}>*</span>
            </label>

            {cargandoCuadrillas ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted, #5F676E)' }}>
                Consultando cuadrillas disponibles...
              </div>
            ) : cuadrillasDisponibles.length === 0 ? (
              <InlineNotice variant="warning">
                No hay cuadrillas operativas disponibles en este momento.
              </InlineNotice>
            ) : (
              <Select
                id="selector-cuadrilla-despacho"
                aria-label="Cuadrilla Operativa"
                value={cuadrillaId}
                onChange={(e) => setCuadrillaId(e.target.value)}
                disabled={enviando}
                required
              >
                <option value="">-- Seleccionar cuadrilla operativa disponible --</option>
                {cuadrillasDisponibles.map((cuad) => {
                  const totalIntegrantes = calcularTotalIntegrantesCuadrilla(cuad);
                  return (
                    <option key={cuad.id} value={cuad.id}>
                      {cuad.nombre} ({cuad.delegacion?.nombre || 'Valdivia'} -{' '}
                      {totalIntegrantes} {totalIntegrantes === 1 ? 'integrante' : 'integrantes'})
                    </option>
                  );
                })}
              </Select>
            )}
            {cuadrillaId && (() => {
              const seleccionada = cuadrillasDisponibles.find((c) => c.id === cuadrillaId);
              if (!seleccionada) return null;
              const totalIntegrantes = calcularTotalIntegrantesCuadrilla(seleccionada);
              return (
                <span className={styles.helperText}>
                  Dotación: {totalIntegrantes} {totalIntegrantes === 1 ? 'integrante' : 'integrantes'}
                  {seleccionada.delegado?.nombre ? ` • Delegado: ${seleccionada.delegado.nombre}` : ''}
                </span>
              );
            })()}
          </div>

          {/* Selector de Prioridad */}
          <div className={styles.formGroup}>
            <label htmlFor="selector-prioridad-mision" className={styles.formLabel}>
              Prioridad de Despacho
            </label>
            <Select
              id="selector-prioridad-mision"
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value as PrioridadMision)}
              options={OPCIONES_PRIORIDAD}
              disabled={enviando}
            />
            <span className={styles.helperText}>
              Heredada inicialmente de la prioridad asignada al incidente.
            </span>
          </div>

          {/* Título de la misión */}
          <div className={styles.formGroup}>
            <label htmlFor="input-titulo-mision" className={styles.formLabel}>
              Título de la Misión Táctica
            </label>
            <Input
              id="input-titulo-mision"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Atención táctica - INC-2026-0001"
              disabled={enviando}
            />
          </div>

          {/* Descripción / Instrucciones */}
          <div className={styles.formGroup}>
            <label htmlFor="textarea-descripcion-mision" className={styles.formLabel}>
              Instrucciones Específicas para la Cuadrilla (Opcional)
            </label>
            <Textarea
              id="textarea-descripcion-mision"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describa el trabajo a efectuar: despeje de calzada, uso de motobomba, corte de ramas caídas, etc."
              rows={3}
              disabled={enviando}
            />
          </div>
        </div>

        {/* Acciones */}
        <div className={styles.modalActions}>
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={enviando}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="primary"
            disabled={
              !cuadrillaId ||
              cuadrillasDisponibles.length === 0 ||
              enviando
            }
          >
            {enviando ? 'Despachando...' : 'Confirmar y Despachar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
