import React from 'react';
import type { RecursoFormState } from '@/types/recurso';
import Modal, { ModalFooterActions, ModalKeyValueGrid, ModalSummaryBox } from '@/components/common/modal';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';

interface RecursoConfirmModalProps {
  isOpen: boolean;
  formData: RecursoFormState;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function RecursoConfirmModal({
  isOpen,
  formData,
  isSubmitting,
  onClose,
  onConfirm,
}: RecursoConfirmModalProps) {
  const footerActions = (
    <ModalFooterActions>
      <Button
        type="button"
        variant="secondary"
        onClick={onClose}
        disabled={isSubmitting}
      >
        Modificar datos
      </Button>

      <Button
        type="button"
        variant="primary"
        onClick={onConfirm}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Ingresando Recurso...' : 'Confirmar y Guardar'}
      </Button>
    </ModalFooterActions>
  );

  return (
    <Modal
      isOpen={isOpen}
      title="Confirmar Registro de Recurso"
      subtitle={formData.nombre}
      headerBadges={
        <Chip variant="info" size="sm">
          {formData.esIndividual ? 'Vehículo o Maquinaria' : 'Material o Insumo'}
        </Chip>
      }
      onClose={onClose}
      footerActions={footerActions}
      size="md"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-charcoal)' }}>
          Revisa el resumen antes de ingresar definitivamente el recurso al inventario logístico municipal.
        </p>

        <ModalSummaryBox title="Resumen del Recurso">
          <ModalKeyValueGrid
            columns="auto"
            items={[
              { label: 'Nombre del Recurso', value: formData.nombre },
              ...(formData.descripcion
                ? [{ label: 'Descripción', value: formData.descripcion, fullWidth: true }]
                : []),
              {
                label: 'Tipo de Recurso',
                value: formData.esIndividual ? 'Vehículo o Maquinaria' : 'Material o Insumo',
              },
              {
                label: 'Cantidad',
                value: formData.esIndividual ? '1 unidad' : `${formData.cantidadInventario} unidades`,
              },
              ...(!formData.esIndividual
                ? [
                    {
                      label: 'Umbral de Alerta',
                      value:
                        Number(formData.cantidadMinima) > 0
                          ? `${formData.cantidadMinima} unidades`
                          : 'Alerta desactivada (0)',
                    },
                  ]
                : []),
            ]}
          />

          {formData.esIndividual && (
            <div style={{ borderTop: '1px solid #D5DCE4', paddingTop: '8px', marginTop: '4px' }}>
              <strong style={{ color: 'var(--color-primary-teal-dark)' }}>
                Especificaciones ({formData.subtipoDetalle}):
              </strong>
              <ul style={{ margin: '4px 0 0 18px', fontSize: '13px', padding: 0 }}>
                {formData.detalles.patente && <li>Patente: {formData.detalles.patente}</li>}
                {formData.detalles.numeroSerie && <li>Nº Serie: {formData.detalles.numeroSerie}</li>}
                {formData.detalles.marca && <li>Marca: {formData.detalles.marca}</li>}
                {formData.detalles.modelo && <li>Modelo: {formData.detalles.modelo}</li>}
                {formData.detalles.anio && <li>Año: {formData.detalles.anio}</li>}
                {formData.detalles.kilometraje && <li>Kilometraje: {formData.detalles.kilometraje} km</li>}
                {formData.detalles.tipoCombustible && <li>Combustible: {formData.detalles.tipoCombustible}</li>}
                {formData.detalles.capacidadPasajeros && <li>Pasajeros: {formData.detalles.capacidadPasajeros}</li>}
                {formData.detalles.numeroChasis && <li>Chasis/VIN: {formData.detalles.numeroChasis}</li>}
                {formData.detalles.capacidadCargaKg && <li>Carga: {formData.detalles.capacidadCargaKg} kg</li>}
                {formData.detalles.alcanceMaximoMetros && <li>Alcance: {formData.detalles.alcanceMaximoMetros} m</li>}
                {formData.detalles.tipoGrua && <li>Tipo Grúa: {formData.detalles.tipoGrua}</li>}
                {formData.detalles.horometro && <li>Horómetro: {formData.detalles.horometro} hrs</li>}
                {formData.detalles.caudalMaximoLpm && <li>Caudal: {formData.detalles.caudalMaximoLpm} L/min</li>}
                {formData.detalles.diametroPulgadas && <li>Diámetro: {formData.detalles.diametroPulgadas}&quot;</li>}
                {formData.detalles.potenciaHp && <li>Potencia: {formData.detalles.potenciaHp} HP</li>}
              </ul>
            </div>
          )}

          <div style={{ borderTop: '1px solid #D5DCE4', paddingTop: '8px' }}>
            <strong style={{ color: 'var(--color-primary-teal-dark)' }}>Ubicación Geográfica:</strong>{' '}
            Latitud: {Number(formData.latitud).toFixed(6)}, Longitud: {Number(formData.longitud).toFixed(6)}
          </div>
        </ModalSummaryBox>
      </div>
    </Modal>
  );
}
