import React from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { ModalSectionCard } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import type { TipoIncidenteOpcion } from '@/types/avisos';

interface AvisoDetalleVerificacionFormProps {
  tipoIncidenteId: string;
  onTipoIncidenteChange: (id: string) => void;
  cargandoTipos: boolean;
  tiposDisponibles: TipoIncidenteOpcion[];
  descripcionAjustada: string;
  onDescripcionChange: (desc: string) => void;
  requiereAsistenciaSocial?: boolean;
  onRequiereAsistenciaSocialChange?: (req: boolean) => void;
  procesandoVerificacion: boolean;
  onVerificar: () => void;
  onActivarDescarte: () => void;
}

export default function AvisoDetalleVerificacionForm({
  tipoIncidenteId,
  onTipoIncidenteChange,
  cargandoTipos,
  tiposDisponibles,
  descripcionAjustada,
  onDescripcionChange,
  procesandoVerificacion,
  onVerificar,
  onActivarDescarte,
}: AvisoDetalleVerificacionFormProps) {
  return (
    <ModalSectionCard
      title="Acción: Verificar y Enviar a Operaciones (Encargado)"
      icon={<CheckCircle2 size={16} aria-hidden="true" />}
      accent="teal"
      actions={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onActivarDescarte}
          style={{ color: 'var(--color-danger, #D32F2F)', padding: 0, minHeight: 'auto' }}
        >
          &iquest;Desea descartar este aviso?
        </Button>
      }
    >
      <Select
        id="tipo-incidente-select"
        label="Tipología Oficial del Incidente (Catálogo SENAPRED / Municipal):"
        searchable
        searchPlaceholder="Buscar tipología de incidente..."
        value={tipoIncidenteId}
        onChange={(e) => onTipoIncidenteChange(e.target.value)}
        disabled={cargandoTipos}
        options={
          cargandoTipos
            ? [{ value: '', label: 'Cargando tipos de incidente...' }]
            : tiposDisponibles.map((cat) => ({ value: cat.id, label: cat.nombre }))
        }
      />

      <Textarea
        id="descripcion-ajustada"
        label="Descripción Formal para Centro de Mando:"
        rows={3}
        value={descripcionAjustada}
        onChange={(e) => onDescripcionChange(e.target.value)}
        placeholder="Ajuste o complemente la descripción para el personal de operaciones..."
      />

      <Button
        type="button"
        variant="primary"
        size="lg"
        onClick={onVerificar}
        disabled={procesandoVerificacion}
        style={{ width: '100%', justifyContent: 'center' }}
      >
        {procesandoVerificacion ? (
          'Verificando y Promoviendo a Incidente...'
        ) : (
          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <Check size={18} aria-hidden="true" />
            <span>Verificar y Enviar a Operaciones</span>
          </span>
        )}
      </Button>
    </ModalSectionCard>
  );
}
