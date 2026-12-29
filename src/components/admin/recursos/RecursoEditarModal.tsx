'use client';

import React from 'react';
import { Truck, Package, Wrench, AlertTriangle } from 'lucide-react';
import type { RecursoItem } from '@/types/recurso';
import Modal, { ModalAlertBox, ModalFooterActions, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import { useRecursoEditForm } from '@/hooks/useRecursoEditForm';
import RecursoEspecificacionesSection from './RecursoEspecificacionesSection';
import RecursoUbicacionSection from './RecursoUbicacionSection';

interface RecursoEditarModalProps {
  isOpen: boolean;
  recurso: RecursoItem | null;
  usuarioActivoId: string;
  onCerrar: () => void;
  onGuardadoExitoso: (recursoActualizado: RecursoItem) => void;
}

export default function RecursoEditarModal({
  isOpen,
  recurso,
  usuarioActivoId,
  onCerrar,
  onGuardadoExitoso,
}: RecursoEditarModalProps) {
  const {
    formData,
    cargandoDetalle,
    touched,
    serverError,
    serverFieldErrors,
    isSubmitting,
    clientErrors,
    handleBlur,
    handleFieldChange,
    handleDetalleChange,
    handleCoordsChange,
    handleCenterValdivia,
    handleIntegerKeyDown,
    handleSubmit,
  } = useRecursoEditForm({
    recursoInicial: recurso,
    usuarioActivoId,
    onGuardadoExitoso,
    onCerrar,
  });

  if (!isOpen || !recurso) return null;

  const footerActions = (
    <ModalFooterActions>
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onCerrar}
        disabled={isSubmitting}
      >
        Cancelar
      </Button>
      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={handleSubmit}
        disabled={isSubmitting || cargandoDetalle}
      >
        {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
      </Button>
    </ModalFooterActions>
  );

  return (
    <Modal
      isOpen={isOpen}
      eyebrow={recurso.tipo}
      title="Editar Recurso"
      subtitle={recurso.nombre}
      bodySurface="light"
      onClose={onCerrar}
      onSubmit={handleSubmit}
      formNoValidate
      loading={cargandoDetalle}
      loadingText="Cargando especificaciones del recurso..."
      busy={isSubmitting}
      footerActions={footerActions}
      size="lg"
    >
      {formData ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {/* Mensajes de Error del Servidor */}
          {serverError && (
            <ModalAlertBox variant="danger" role="alert" title="Error al actualizar el recurso">
              <div>{serverError}</div>
              {serverFieldErrors && serverFieldErrors.length > 0 && (
                <ul style={{ margin: '6px 0 0 0', paddingLeft: '18px' }}>
                  {serverFieldErrors.map((err, index) => (
                    <li key={index}>
                      {err.campo ? <strong>{err.campo}: </strong> : null}
                      {err.mensaje}
                    </li>
                  ))}
                </ul>
              )}
            </ModalAlertBox>
          )}

          {/* SECCIÓN 1: Información Básica y Naturaleza Inmutable */}
          <ModalSectionCard title="1. Información General" accent="teal">

            {/* Badge de Inmutabilidad del Tipo de Recurso */}
            <ModalSummaryBox
              title={`Clasificación: ${formData.tipo}`}
              icon={formData.esIndividual ? <Truck size={16} /> : <Package size={16} />}
              badges={
                <Chip variant="neutral" size="sm">
                  Solo Lectura
                </Chip>
              }
            >
              <div style={{ fontSize: '12px', color: 'var(--color-charcoal)' }}>
                La naturaleza del activo ({formData.esIndividual ? 'Activo Físico Individual' : 'Material Fungible / Granel'}) es inmutable.
              </div>
            </ModalSummaryBox>

            {/* Nombre del Recurso */}
            <Input
              id="edit-nombre"
              label="Nombre del Recurso"
              requiredIndicator
              type="text"
              required
              autoComplete="off"
              value={formData.nombre}
              onChange={(e) => handleFieldChange('nombre', e.target.value)}
              onBlur={() => handleBlur('nombre')}
              placeholder="Ej. Sacos de arena, Motobomba 3 HP, Camioneta Rescate 4x4"
              error={touched.nombre ? clientErrors.nombre : undefined}
            />

            {/* Descripción */}
            <Textarea
              id="edit-descripcion"
              label="Descripción u Observaciones (Opcional)"
              rows={3}
              value={formData.descripcion}
              onChange={(e) => handleFieldChange('descripcion', e.target.value)}
              placeholder="Especificaciones adicionales, condiciones operativas..."
            />
          </ModalSectionCard>

          {/* SECCIÓN 2: Inventario, Stock y Mantenimiento */}
          <ModalSectionCard title="2. Inventario, Stock y Mantenimiento">

            {formData.esIndividual ? (
              <div
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'var(--color-bg-light)',
                  borderLeft: '4px solid var(--color-accent-mint)',
                  fontSize: '14px',
                  color: 'var(--color-primary-teal-dark)',
                }}
              >
                <div>
                  <strong>Activo Físico Individual:</strong> Este recurso cuenta con{' '}
                  <strong>{formData.cantidadInventario}</strong> unidad{Number(formData.cantidadInventario) !== 1 ? 'es' : ''} registrada{Number(formData.cantidadInventario) !== 1 ? 's' : ''} en inventario.
                  {formData.cantidadEnUso > 0 && (
                    <div style={{ fontSize: '12px', color: '#D97706', marginTop: '4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertTriangle size={14} />
                      <span>{formData.cantidadEnUso} unidad{formData.cantidadEnUso !== 1 ? 'es' : ''} desplegada{formData.cantidadEnUso !== 1 ? 's' : ''} actualmente en terreno.</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '16px',
                }}
              >
                {/* Cantidad Total */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <label
                      htmlFor="edit-cantidadInventario"
                      style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-dark)' }}
                    >
                      Cantidad en Inventario <span style={{ color: '#C81E1E' }}>*</span>
                    </label>
                    {formData.cantidadEnUso > 0 && (
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#D97706' }}>
                        {formData.cantidadEnUso} en terreno
                      </span>
                    )}
                  </div>
                  <Input
                    id="edit-cantidadInventario"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    autoComplete="off"
                    value={formData.cantidadInventario}
                    onKeyDown={handleIntegerKeyDown}
                    onChange={(e) => {
                      const digitsOnly = e.target.value.replace(/\D/g, '');
                      handleFieldChange(
                        'cantidadInventario',
                        digitsOnly === '' ? '' : parseInt(digitsOnly, 10)
                      );
                    }}
                    onBlur={() => handleBlur('cantidadInventario')}
                    placeholder="Ej. 100"
                    error={touched.cantidadInventario ? clientErrors.cantidadInventario : undefined}
                    helperText={
                      formData.cantidadEnUso > 0
                        ? `El stock no puede ser inferior a las ${formData.cantidadEnUso} unidades actualmente en uso.`
                        : undefined
                    }
                  />
                </div>

                {/* Cantidad Mínima */}
                <Input
                  id="edit-cantidadMinima"
                  label="Cantidad Mínima (Umbral Bajo Stock)"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={formData.cantidadMinima}
                  onKeyDown={handleIntegerKeyDown}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, '');
                    handleFieldChange(
                      'cantidadMinima',
                      digitsOnly === '' ? '' : parseInt(digitsOnly, 10)
                    );
                  }}
                  onBlur={() => handleBlur('cantidadMinima')}
                  placeholder="Ej. 10 (0 para desactivar)"
                  helperText="Al descender a esta cantidad, el recurso pasa automáticamente a alerta Bajo stock."
                />
              </div>
            )}

            {/* Control Interactivo de Mantenimiento Preventivo / Correctivo */}
            <div
              style={{
                marginTop: '8px',
                padding: '16px',
                backgroundColor: formData.enMantencion ? '#FFF3E0' : 'var(--color-bg-light)',
                border: formData.enMantencion ? '1px solid #FFB74D' : '1px solid var(--border-color-neutral)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                transition: 'all 0.2s ease',
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  id="enMantencion"
                  checked={formData.enMantencion}
                  onChange={(e) => handleFieldChange('enMantencion', e.target.checked)}
                  style={{
                    width: '18px',
                    height: '18px',
                    accentColor: '#E65100',
                    cursor: 'pointer',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Wrench size={16} color={formData.enMantencion ? '#E65100' : 'var(--color-charcoal)'} />
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      color: formData.enMantencion ? '#E65100' : 'var(--color-text-dark)',
                    }}
                  >
                    {formData.enMantencion
                      ? 'Desmarcar recurso de mantenimiento técnico (Reintegrar al servicio)'
                      : 'Marcar recurso en mantenimiento técnico (Fuera de servicio)'}
                  </span>
                </div>
              </label>

              {formData.enMantencion ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '12px',
                    color: '#B45309',
                    paddingLeft: '30px',
                  }}
                >
                  <AlertTriangle size={14} />
                  <span>
                    El recurso se encuentra fuera de servicio. Al desmarcar esta casilla, volverá a estar operativo y disponible para asignaciones de emergencia en el Centro de Mando.
                  </span>
                </div>
              ) : (
                <div style={{ fontSize: '12px', color: 'var(--color-charcoal)', paddingLeft: '30px' }}>
                  Al marcar esta casilla, el recurso quedará fuera de servicio temporalmente y no estará disponible para asignaciones de emergencia en el Centro de Mando hasta desmarcarla.
                </div>
              )}
            </div>
          </ModalSectionCard>

          {/* SECCIÓN 3: Especificaciones Técnicas (Solo si es individual) */}
          {formData.esIndividual && (
            <ModalSectionCard>
              <RecursoEspecificacionesSection
                subtipoDetalle={formData.subtipoDetalle}
                detalles={formData.detalles}
                onChangeSubtipo={(val) => handleFieldChange('subtipoDetalle', val)}
                onChangeDetalle={handleDetalleChange}
              />
            </ModalSectionCard>
          )}

          {/* SECCIÓN 4: Ubicación Geográfica */}
          <ModalSectionCard>
            <RecursoUbicacionSection
              sectionNumber={formData.esIndividual ? '4.' : '3.'}
              latitud={formData.latitud}
              longitud={formData.longitud}
              errorLatitud={touched.latitud ? clientErrors.latitud : undefined}
              errorLongitud={touched.longitud ? clientErrors.longitud : undefined}
              onChangeCoords={handleCoordsChange}
              onChangeLatitud={(val) => handleFieldChange('latitud', val)}
              onChangeLongitud={(val) => handleFieldChange('longitud', val)}
              onCenterValdivia={handleCenterValdivia}
              onBlur={handleBlur}
            />
          </ModalSectionCard>
        </div>
      ) : null}
    </Modal>
  );
}
