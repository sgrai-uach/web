'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import InlineNotice from '@/components/ui/InlineNotice';
import { LifeBuoy } from 'lucide-react';
import {
  crearSolicitudApoyo,
  obtenerCatalogoRecursosApoyo,
} from '@/services/solicitudesApoyoService';
import type {
  CatalogoClaseTipoItem,
  SolicitudApoyoDTO,
  UrgenciaSolicitudApoyo,
} from '@/types/solicitudApoyo';
import type { IncidenteResumen } from '@/services/incidentesService';
import { useOptionalToast } from '@/components/ui/Toast';

export interface ModalSolicitarApoyoRecursoProps {
  isOpen: boolean;
  onClose: () => void;
  incidentesActivos: IncidenteResumen[];
  incidentePreseleccionadoId?: string | null;
  onSuccess?: (solicitud: SolicitudApoyoDTO) => void;
}

const OPCIONES_URGENCIA: Array<{ value: UrgenciaSolicitudApoyo; label: string }> = [
  { value: 'BAJA', label: 'Baja — Sin riesgo inmediato' },
  { value: 'MEDIA', label: 'Media — Atención operativa estándar' },
  { value: 'ALTA', label: 'Alta — Respuesta prioritaria' },
  { value: 'CRITICA', label: 'Crítica — Emergencia inmediata' },
];

export const ModalSolicitarApoyoRecurso: React.FC<ModalSolicitarApoyoRecursoProps> = ({
  isOpen,
  onClose,
  incidentesActivos,
  incidentePreseleccionadoId,
  onSuccess,
}) => {
  const toast = useOptionalToast();
  const [catalogo, setCatalogo] = useState<CatalogoClaseTipoItem[]>([]);
  const [incidenteId, setIncidenteId] = useState('');
  const [claseRecurso, setClaseRecurso] = useState('');
  const [tipoRecurso, setTipoRecurso] = useState('');
  const [cantidadSolicitada, setCantidadSolicitada] = useState('1');
  const [urgencia, setUrgencia] = useState<UrgenciaSolicitudApoyo>('ALTA');
  const [duracionEstimadaHoras, setDuracionEstimadaHoras] = useState('6');
  const [justificacion, setJustificacion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let activo = true;
    queueMicrotask(() => {
      if (!activo) return;
      setIncidenteId(incidentePreseleccionadoId ?? '');
      setClaseRecurso('');
      setTipoRecurso('');
      setCantidadSolicitada('1');
      setUrgencia('ALTA');
      setDuracionEstimadaHoras('6');
      setJustificacion('');
      setError(null);
    });

    obtenerCatalogoRecursosApoyo()
      .then((items) => {
        if (activo) setCatalogo(items);
      })
      .catch(() => {
        if (activo) setCatalogo([]);
      });
    return () => {
      activo = false;
    };
  }, [isOpen, incidentePreseleccionadoId]);

  const incidentesElegibles = useMemo(
    () =>
      incidentesActivos.filter((inc) =>
        ['DERIVADO_CUADRANTE', 'VERIFICANDO', 'EN_ATENCION'].includes(
          String(inc.estado).toUpperCase()
        )
      ),
    [incidentesActivos]
  );

  const tiposDisponibles = useMemo(() => {
    const entry = catalogo.find((c) => c.clase === claseRecurso);
    return entry?.tipos ?? [];
  }, [catalogo, claseRecurso]);

  const tipoSeleccionadoInfo = useMemo(
    () => tiposDisponibles.find((t) => t.tipoRecurso === tipoRecurso) ?? null,
    [tiposDisponibles, tipoRecurso]
  );

  const esConsumible = Boolean(tipoSeleccionadoInfo?.esConsumible);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (enviando) return;

    if (!incidenteId) {
      setError('Seleccione el incidente asociado a la solicitud.');
      return;
    }
    if (!claseRecurso.trim()) {
      setError('Seleccione la clase de recurso requerida.');
      return;
    }
    if (!tipoRecurso.trim()) {
      setError('Seleccione el tipo específico de recurso requerido.');
      return;
    }
    const cant = Number(cantidadSolicitada);
    if (!Number.isInteger(cant) || cant < 1) {
      setError('La cantidad solicitada debe ser un número entero mayor o igual a 1.');
      return;
    }
    const horas = duracionEstimadaHoras.trim() ? Number(duracionEstimadaHoras) : null;
    if (!esConsumible && horas === null) {
      setError('Debe indicar la duración estimada en horas para equipos retornables.');
      return;
    }
    if (horas !== null && (!Number.isFinite(horas) || horas <= 0)) {
      setError('La duración estimada debe ser mayor a 0 horas.');
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      const solicitud = await crearSolicitudApoyo({
        incidenteId,
        claseRecurso: claseRecurso.trim(),
        tipoRecurso: tipoRecurso.trim(),
        cantidadSolicitada: cant,
        urgencia,
        duracionEstimadaHoras: horas,
        justificacion: justificacion.trim() || null,
      });
      toast?.showSuccess(
        `Solicitud ${solicitud.codigo} enviada a la bandeja centralizada.`,
        'Solicitud de Apoyo Enviada'
      );
      onSuccess?.(solicitud);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar la solicitud.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Solicitar Apoyo de Recursos"
      onClose={() => !enviando && onClose()}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={() => void handleSubmit()}
            loading={enviando}
            icon={<LifeBuoy size={15} />}
          >
            Enviar Solicitud
          </Button>
        </>
      }
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
      >
        <InlineNotice variant="info">
          Esta solicitud ingresará a la bandeja centralizada de gestión de apoyo. No debe
          seleccionar un cuadrante de origen: el responsable con visibilidad global evaluará
          disponibilidad, carga activa y proximidad.
        </InlineNotice>

        <div>
          <label
            htmlFor="apoyo-incidente"
            style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
          >
            Incidente Asociado *
          </label>
          <Select
            id="apoyo-incidente"
            searchable
            searchPlaceholder="Buscar incidente de su cuadrante..."
            value={incidenteId}
            onChange={(e) => setIncidenteId(e.target.value)}
            options={incidentesElegibles.map((inc) => ({
              value: inc.id,
              label: `${inc.codigo} — ${inc.tipoAfectacion}`,
              description: inc.direccion,
            }))}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label
              htmlFor="apoyo-clase"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
            >
              Clase de Recurso *
            </label>
            <Select
              id="apoyo-clase"
              searchable
              searchPlaceholder="Buscar clase..."
              value={claseRecurso}
              onChange={(e) => {
                setClaseRecurso(e.target.value);
                setTipoRecurso('');
              }}
              options={catalogo.map((c) => ({
                value: c.clase,
                label: c.clase,
              }))}
            />
          </div>

          <div>
            <label
              htmlFor="apoyo-tipo"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
            >
              Tipo de Recurso *
            </label>
            <Select
              id="apoyo-tipo"
              searchable
              disabled={!claseRecurso}
              searchPlaceholder={claseRecurso ? 'Buscar tipo...' : 'Elija primero una clase'}
              value={tipoRecurso}
              onChange={(e) => setTipoRecurso(e.target.value)}
              options={tiposDisponibles.map((t) => ({
                value: t.tipoRecurso,
                label: t.tipoRecurso,
                description: t.esConsumible
                  ? 'Insumo consumible (se liquida saldo no usado)'
                  : 'Equipo retornable (vuelve al cuadrante base)',
              }))}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          <div>
            <label
              htmlFor="apoyo-cantidad"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
            >
              Cantidad *
            </label>
            <Input
              id="apoyo-cantidad"
              type="number"
              min={1}
              step={1}
              value={cantidadSolicitada}
              onChange={(e) => setCantidadSolicitada(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="apoyo-urgencia"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
            >
              Urgencia *
            </label>
            <Select
              id="apoyo-urgencia"
              value={urgencia}
              onChange={(e) => setUrgencia(e.target.value as UrgenciaSolicitudApoyo)}
              options={OPCIONES_URGENCIA}
            />
          </div>

          <div>
            <label
              htmlFor="apoyo-duracion"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
            >
              {esConsumible ? 'Plazo uso (hrs)' : 'Duración est. (hrs) *'}
            </label>
            <Input
              id="apoyo-duracion"
              type="number"
              min={0.5}
              step={0.5}
              value={duracionEstimadaHoras}
              onChange={(e) => setDuracionEstimadaHoras(e.target.value)}
              placeholder={esConsumible ? 'Opcional' : 'Ej. 6'}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="apoyo-justificacion"
            style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
          >
            Justificación Operativa (Opcional)
          </label>
          <Textarea
            id="apoyo-justificacion"
            rows={3}
            value={justificacion}
            onChange={(e) => setJustificacion(e.target.value)}
            placeholder="Explique brevemente la necesidad en terreno..."
          />
        </div>

        {error && <InlineNotice variant="error">{error}</InlineNotice>}
      </form>
    </Modal>
  );
};
