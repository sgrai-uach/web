import React from 'react';
import { Trash2 } from 'lucide-react';
import { ModalAlertBox, ModalFooterActions, ModalSectionCard } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';

interface AvisoDetalleDescarteFormProps {
  motivoDescarte: string;
  onMotivoChange: (val: string) => void;
  procesandoDescarte: boolean;
  onDescartar: () => void;
  onCancelarDescarte: () => void;
}

export default function AvisoDetalleDescarteForm({
  motivoDescarte,
  onMotivoChange,
  procesandoDescarte,
  onDescartar,
  onCancelarDescarte,
}: AvisoDetalleDescarteFormProps) {
  const esValido = motivoDescarte.trim().length >= 5;

  return (
    <ModalSectionCard
      title="Descartar Aviso Preliminar"
      icon={<Trash2 size={16} aria-hidden="true" />}
      accent="danger"
      actions={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancelarDescarte}
          style={{ padding: 0, minHeight: 'auto', textDecoration: 'underline' }}
        >
          Volver al flujo de verificación
        </Button>
      }
    >
      <ModalAlertBox variant="warning">
        Indique la razón fundada por la cual se descarta el aviso (ej. reporte falso comprobado, duplicado de aviso anterior o llamada de broma). Mínimo 5 caracteres.
      </ModalAlertBox>

      <Textarea
        rows={3}
        value={motivoDescarte}
        onChange={(e) => onMotivoChange(e.target.value)}
        placeholder="Escriba el motivo justificado del descarte (mínimo 5 caracteres)..."
        helperText={`${motivoDescarte.trim().length} / 5 caracteres mínimos requeridos`}
      />

      <ModalFooterActions>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancelarDescarte}
        >
          Cancelar
        </Button>

        <Button
          type="button"
          variant="destructive"
          onClick={onDescartar}
          disabled={procesandoDescarte || !esValido}
        >
          {procesandoDescarte ? 'Descartando...' : 'Confirmar Descarte de Aviso'}
        </Button>
      </ModalFooterActions>
    </ModalSectionCard>
  );
}
