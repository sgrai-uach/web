'use client';

import React, { useEffect, useState } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import InlineNotice from '@/components/ui/InlineNotice';
import { Navigation } from 'lucide-react';
import { incidentesService, type IncidenteResumen } from '@/services/incidentesService';
import type { CuadranteOpcion } from '@/types/incidentesKpis';
import { useOptionalToast } from '@/components/ui/Toast';

export interface ModalDerivarCuadranteProps {
  isOpen: boolean;
  onClose: () => void;
  incidente: IncidenteResumen | null;
  cuadrantes: CuadranteOpcion[];
  onSuccess: (incidenteId: string, cuadranteId: string, cuadranteNombre: string) => void;
}

export const ModalDerivarCuadrante: React.FC<ModalDerivarCuadranteProps> = ({
  isOpen,
  onClose,
  incidente,
  cuadrantes,
  onSuccess,
}) => {
  const toast = useOptionalToast();
  const [cuadranteId, setCuadranteId] = useState<string>('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !incidente) return;
    const match = cuadrantes.find(
      (c) =>
        incidente.cuadranteNombre &&
        c.nombre.toLowerCase() === incidente.cuadranteNombre.toLowerCase()
    );
    queueMicrotask(() => {
      setCuadranteId(match?.id ?? '');
      setError(null);
    });
  }, [isOpen, incidente, cuadrantes]);

  const handleConfirmar = async () => {
    if (!incidente || enviando) return;
    if (!cuadranteId) {
      setError('Seleccione el cuadrante territorial de destino.');
      return;
    }

    setEnviando(true);
    setError(null);
    const res = await incidentesService.derivarCuadrante(incidente.id, cuadranteId);
    setEnviando(false);

    if (res.exito) {
      const cuad = cuadrantes.find((c) => c.id === cuadranteId);
      toast?.showSuccess(res.mensaje, 'Incidente derivado a cuadrante');
      onSuccess(incidente.id, cuadranteId, cuad?.nombre ?? 'Cuadrante');
      onClose();
      return;
    }

    setError(res.mensaje || 'No fue posible derivar el incidente.');
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Derivar Incidente a Cuadrante"
      onClose={() => !enviando && onClose()}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={() => void handleConfirmar()}
            loading={enviando}
            disabled={!cuadranteId || enviando}
            icon={<Navigation size={15} />}
          >
            Confirmar Derivación
          </Button>
        </>
      }
    >
      {incidente && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              padding: '10px 12px',
              backgroundColor: 'var(--color-bg-light, #ECEFF3)',
              border: '1px solid #CFD8DC',
              fontSize: '0.85rem',
            }}
          >
            <strong>{incidente.codigo}</strong> — {incidente.tipoAfectacion}
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted, #5F676E)', marginTop: '2px' }}>
              {incidente.direccion}
            </div>
          </div>

          <p style={{ fontSize: '0.85rem', margin: 0, color: 'var(--color-text-dark, #2B2B2B)' }}>
            El incidente pasará a estado <strong>Derivado a Cuadrante</strong> y se notificará
            de inmediato a los responsables asignados al sector seleccionado.
          </p>

          <div>
            <label
              htmlFor="derivar-cuadrante-select"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
            >
              Cuadrante Territorial de Destino
            </label>
            <Select
              id="derivar-cuadrante-select"
              searchable
              searchPlaceholder="Buscar y seleccionar cuadrante..."
              value={cuadranteId}
              onChange={(e) => setCuadranteId(e.target.value)}
              options={cuadrantes.map((c) => ({
                value: c.id,
                label: c.nombre,
              }))}
            />
          </div>

          {error && <InlineNotice variant="error">{error}</InlineNotice>}
        </div>
      )}
    </Modal>
  );
};
